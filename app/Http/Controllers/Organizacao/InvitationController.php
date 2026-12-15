<?php

namespace App\Http\Controllers\Organizacao;

use App\Http\Controllers\Controller;
use App\Models\Invitation;
use App\Models\Membership;
use App\Models\Role;
use App\Models\User;
use App\Notifications\AvisoSistema;
use App\Notifications\ConviteOrganizacao;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InvitationController extends Controller
{
    public function store(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $user = $request->user();
        if (! $user->hasVerifiedEmail()) {
            return back()->with('erro', 'Confirme o seu e-mail antes de convidar pessoas.');
        }
        if ($org->personal) {
            return back()->with('erro', 'O espaço pessoal é só seu. Crie uma organização para trabalhar em equipe.');
        }
        $dados = $request->validate([
            'email' => ['required', 'email:rfc', 'max:255'],
            'role' => ['required', Rule::exists('roles', 'slug')->whereNot('slug', 'owner')],
        ], [], ['email' => 'e-mail', 'role' => 'papel']);
        $email = Str::lower($dados['email']);
        $role = Role::porSlug($dados['role']);
        if ($role->level >= $user->roleIn($org)->level) {
            return back()->with('erro', 'Você só pode convidar com papel abaixo do seu.');
        }
        if ($org->members()->where('email', $email)->exists()) {
            return back()->with('erro', 'Esta pessoa já faz parte da organização.');
        }

        $token = Str::random(48);
        $convite = DB::transaction(function () use ($email, $role, $token, $user) {
            Invitation::where('email', $email)->pending()->update(['expires_at' => now()]);   // um convite ativo por e-mail

            return Invitation::create([
                'email' => $email, 'role_id' => $role->id, 'token_hash' => Invitation::hashToken($token),
                'invited_by' => $user->id, 'expires_at' => now()->addDays(7),
            ]);
        });
        Notification::route('mail', $email)->notify(new ConviteOrganizacao($convite, $token, $user->name));
        if ($existente = User::where('email', $email)->first()) {
            $existente->notify(new AvisoSistema("Convite para {$org->name}", "{$user->name} convidou você como {$role->name}. Veja o link no seu e-mail.", null, 'user-plus'));
        }
        Audit::log('member.invited', $convite, ['email' => $email, 'papel' => $role->name]);

        return back()->with('sucesso', "Convite enviado para {$email}.");
    }

    public function destroy(Invitation $invitation, Tenancy $tenancy): RedirectResponse
    {
        abort_unless($invitation->organization_id === $tenancy->id(), 404);   // defesa extra além do escopo global
        /* o escopo da organização já garante que só convites da organização atual são encontrados */
        $invitation->update(['expires_at' => now()]);
        Audit::log('member.invitation_revoked', $invitation, ['email' => $invitation->email]);

        return back()->with('sucesso', 'Convite cancelado.');
    }

    /** Link do e-mail: mostra o convite (público). */
    public function show(Request $request, string $token): Response
    {
        $convite = $this->buscar($token);

        return Inertia::render('convite', [
            'token' => $token,
            'convite' => $convite ? [
                'organizacao' => $convite->organization()->withoutGlobalScopes()->value('name'),
                'papel' => $convite->role->name, 'email' => $convite->email,
                'por' => $convite->inviter?->name, 'expira' => $convite->expires_at,
            ] : null,
            'emailConfere' => $convite && $request->user() ? Str::lower($request->user()->email) === $convite->email : null,
            'existeConta' => $convite ? User::where('email', $convite->email)->exists() : false,
        ]);
    }

    public function accept(Request $request, string $token, Tenancy $tenancy): RedirectResponse
    {
        $user = $request->user();
        $convite = $this->buscar($token);
        if (! $convite) {
            return to_route('dashboard')->with('erro', 'Este convite não é mais válido.');
        }
        if (Str::lower($user->email) !== $convite->email) {
            return back()->with('erro', "Este convite é para {$convite->email}. Entre com essa conta para aceitar.");
        }
        $org = $convite->organization()->withoutGlobalScopes()->firstOrFail();
        DB::transaction(function () use ($convite, $user, $org) {
            Membership::firstOrCreate(['organization_id' => $org->id, 'user_id' => $user->id], ['role_id' => $convite->role_id]);
            $convite->forceFill(['accepted_at' => now()])->save();
            if (! $user->hasVerifiedEmail()) {
                $user->markEmailAsVerified();
            }   // o convite chegou neste e-mail: ele está confirmado
        });
        $user->switchOrganization($org);
        $tenancy->set($org);
        Audit::log('member.joined', $user, ['papel' => $convite->role->name], $org->id);
        $convite->inviter?->notify(new AvisoSistema('Convite aceito', "{$user->name} entrou em {$org->name}.", route('members.index'), 'user-plus'));

        return to_route('dashboard')->with('sucesso', "Bem-vindo a {$org->name}!");
    }

    private function buscar(string $token): ?Invitation
    {
        if (strlen($token) !== 48) {
            return null;
        }

        return Invitation::withoutGlobalScope('organization')->with('role', 'inviter:id,name')
            ->where('token_hash', Invitation::hashToken($token))->pending()->first();
    }
}
