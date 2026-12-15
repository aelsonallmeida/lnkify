<?php

namespace App\Http\Controllers\Organizacao;

use App\Http\Controllers\Controller;
use App\Models\Membership;
use App\Models\Role;
use App\Notifications\AvisoSistema;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MemberController extends Controller
{
    public function index(Request $request, Tenancy $tenancy): Response
    {
        $org = $tenancy->current();
        $user = $request->user();
        $membros = Membership::with(['user:id,name,email,last_login_at', 'role:id,slug,name,level'])
            ->where('organization_id', $org->id)->get()
            ->sortByDesc(fn ($m) => $m->role->level)->values()
            ->map(fn ($m) => [
                'id' => $m->id, 'usuario' => $m->user->only('id', 'name', 'email', 'last_login_at'),
                'papel' => $m->role->only('slug', 'name'), 'desde' => $m->created_at, 'voce' => $m->user_id === $user->id,
            ]);
        $pode = fn ($p) => $user->hasPermissionIn($org, $p);

        return Inertia::render('organizacao/membros', [
            'membros' => $membros,
            'convites' => $pode('members.invite') ? $org->invitations()->pending()->with('role:id,name', 'inviter:id,name')->latest()->get()
                ->map(fn ($c) => ['id' => $c->id, 'email' => $c->email, 'papel' => $c->role->name, 'por' => $c->inviter?->name, 'expira' => $c->expires_at]) : [],
            'papeis' => Role::atribuiveis()->map->only('slug', 'name', 'description'),
            'permissoes' => ['convidar' => $pode('members.invite'), 'alterar' => $pode('members.update'), 'remover' => $pode('members.remove')],
            'meuNivel' => $user->roleIn($org)->level,
            'organizacaoPessoal' => $org->personal,
        ]);
    }

    public function updateRole(Request $request, Membership $membership, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $this->garantirMesmaOrganizacao($membership, $org->id);
        $user = $request->user();
        $dados = $request->validate(['role' => ['required', Rule::exists('roles', 'slug')->whereNot('slug', 'owner')]]);
        $novo = Role::porSlug($dados['role']);
        $meu = $user->roleIn($org)->level;
        if ($membership->user_id === $user->id) {
            return back()->with('erro', 'Você não pode alterar o seu próprio papel.');
        }
        if ($membership->role->slug === 'owner') {
            return back()->with('erro', 'O papel do proprietário não pode ser alterado.');
        }
        if ($membership->role->level >= $meu || $novo->level >= $meu) {
            return back()->with('erro', 'Você só pode gerenciar papéis abaixo do seu.');
        }
        $antes = $membership->role->name;
        $membership->update(['role_id' => $novo->id]);
        Audit::log('member.role_changed', $membership->user, ['de' => $antes, 'para' => $novo->name]);
        $membership->user->notify(new AvisoSistema('Seu papel mudou', "Em {$org->name}, agora você é {$novo->name}.", route('members.index'), 'shield'));

        return back()->with('sucesso', "{$membership->user->name} agora é {$novo->name}.");
    }

    public function destroy(Request $request, Membership $membership, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $this->garantirMesmaOrganizacao($membership, $org->id);
        $user = $request->user();
        if ($membership->user_id === $user->id) {
            return back()->with('erro', 'Para sair, use “Sair da organização”.');
        }
        if ($membership->role->slug === 'owner') {
            return back()->with('erro', 'O proprietário não pode ser removido.');
        }
        if ($membership->role->level >= $user->roleIn($org)->level) {
            return back()->with('erro', 'Você só pode remover membros com papel abaixo do seu.');
        }
        $removido = $membership->user;
        $membership->delete();
        if ($removido->current_organization_id === $org->id) {
            $removido->forceFill(['current_organization_id' => null])->save();
        }
        Audit::log('member.removed', $removido, ['nome' => $removido->name]);
        $removido->notify(new AvisoSistema('Você foi removido de uma organização', "Seu acesso a {$org->name} foi encerrado.", null, 'ban'));

        return back()->with('sucesso', "{$removido->name} foi removido da organização.");
    }

    public function leave(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $user = $request->user();
        if ($org->owner_id === $user->id) {
            return back()->with('erro', 'O proprietário não pode sair da própria organização.');
        }
        Membership::where('organization_id', $org->id)->where('user_id', $user->id)->delete();
        Audit::log('member.left', $user, [], $org->id);
        $user->forceFill(['current_organization_id' => null])->save();

        return to_route('dashboard')->with('sucesso', "Você saiu de “{$org->name}”.");
    }

    /** Impede acessar vínculos de outra organização trocando o ID na URL (isolamento entre clientes). */
    private function garantirMesmaOrganizacao(Membership $m, int $orgId): void
    {
        abort_unless($m->organization_id === $orgId, 404);
    }
}
