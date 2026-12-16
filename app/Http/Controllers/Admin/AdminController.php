<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Organizacao\AuditController;
use App\Models\AuditLog;
use App\Models\Organization;
use App\Models\User;
use App\Notifications\AvisoSistema;
use App\Support\Audit;
use App\Support\Planos;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Administração master da plataforma (somente super administradores). */
class AdminController extends Controller
{
    public function dashboard(): Response
    {
        $hoje = now()->startOfDay();

        return Inertia::render('admin/painel', [
            'indicadores' => [
                'usuarios' => User::count(),
                'novos7d' => User::where('created_at', '>=', now()->subDays(7))->count(),
                'ativos30d' => User::where('last_login_at', '>=', now()->subDays(30))->count(),
                'suspensos' => User::whereNotNull('suspended_at')->count(),
                'organizacoes' => Organization::count(),
                'naoVerificados' => User::whereNull('email_verified_at')->count(),
                'loginsHoje' => AuditLog::where('action', 'auth.login')->where('created_at', '>=', $hoje)->count(),
                'falhasHoje' => AuditLog::whereIn('action', ['auth.failed', 'auth.lockout'])->where('created_at', '>=', $hoje)->count(),
            ],
            'cadastrosPorDia' => User::selectRaw('DATE(created_at) as dia, COUNT(*) as total')
                ->where('created_at', '>=', now()->subDays(13)->startOfDay())->groupBy('dia')->orderBy('dia')->pluck('total', 'dia'),
        ]);
    }

    public function users(Request $request): Response
    {
        $busca = trim((string) $request->query('busca', ''));
        $situacao = (string) $request->query('situacao', '');
        $users = User::query()
            ->withCount('organizations')
            ->when($busca !== '', fn ($q) => $q->where(fn ($w) => $w->where('name', 'like', "%{$busca}%")->orWhere('email', 'like', "%{$busca}%")))
            ->when($situacao === 'suspensos', fn ($q) => $q->whereNotNull('suspended_at'))
            ->when($situacao === 'nao_verificados', fn ($q) => $q->whereNull('email_verified_at'))
            ->latest('id')->paginate(20)->withQueryString()
            ->through(fn ($u) => [
                'id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'verificado' => $u->email_verified_at !== null,
                'superAdmin' => $u->is_super_admin, 'suspenso' => $u->suspended_at, 'motivo' => $u->suspended_reason,
                'ultimoLogin' => $u->last_login_at, 'criadoEm' => $u->created_at, 'organizacoes' => $u->organizations_count,
            ]);

        return Inertia::render('admin/usuarios', ['usuarios' => $users, 'filtros' => compact('busca', 'situacao')]);
    }

    public function suspend(Request $request, User $user): RedirectResponse
    {
        $dados = $request->validate(['motivo' => ['required', 'string', 'min:10', 'max:500']], [], ['motivo' => 'justificativa']);
        if ($user->id === $request->user()->id) {
            return back()->with('erro', 'Você não pode suspender a si mesmo.');
        }
        if ($user->is_super_admin) {
            return back()->with('erro', 'Super administradores não podem ser suspensos por aqui.');
        }
        $user->forceFill(['suspended_at' => now(), 'suspended_reason' => $dados['motivo']])->save();
        DB::table('sessions')->where('user_id', $user->id)->delete();         // desconecta em todos os aparelhos
        Audit::log('admin.user_suspended', $user, ['motivo' => $dados['motivo'], 'email' => $user->email], null);

        return back()->with('sucesso', "{$user->name} foi suspenso e desconectado.");
    }

    public function reactivate(Request $request, User $user): RedirectResponse
    {
        $dados = $request->validate(['motivo' => ['required', 'string', 'min:10', 'max:500']], [], ['motivo' => 'justificativa']);
        $user->forceFill(['suspended_at' => null, 'suspended_reason' => null])->save();
        Audit::log('admin.user_reactivated', $user, ['motivo' => $dados['motivo'], 'email' => $user->email], null);
        $user->notify(new AvisoSistema('Sua conta foi reativada', 'Você já pode usar a plataforma normalmente.', null, 'circle-check'));

        return back()->with('sucesso', "{$user->name} foi reativado.");
    }

    public function audit(Request $request): Response
    {
        $acao = (string) $request->query('acao', '');
        $logs = AuditLog::with('user:id,name,email', 'organization:id,name')
            ->when($acao !== '', fn ($q) => $q->where('action', 'like', $acao.'%'))
            ->latest('id')->paginate(30)->withQueryString()
            ->through(fn ($l) => AuditController::linha($l) + ['organizacao' => $l->organization?->name]);

        return Inertia::render('admin/auditoria', ['logs' => $logs, 'filtros' => ['acao' => $acao]]);
    }

    public function organizations(Request $request): Response
    {
        $busca = trim((string) $request->query('busca', ''));
        $orgs = Organization::query()
            ->with(['owner:id,name,email', 'page:id,organization_id,slug,views,published'])
            ->withCount('memberships')
            ->when($busca !== '', fn ($q) => $q->where(fn ($w) => $w->where('name', 'like', "%{$busca}%")->orWhereHas('owner', fn ($o) => $o->where('email', 'like', "%{$busca}%"))))
            ->latest('id')->paginate(20)->withQueryString()
            ->through(fn (Organization $o) => [
                'id' => $o->id, 'nome' => $o->name, 'plano' => $o->plan, 'pessoal' => $o->personal,
                'dono' => $o->owner?->only('name', 'email'), 'membros' => $o->memberships_count,
                'pagina' => $o->page ? ['slug' => $o->page->slug, 'url' => url($o->page->slug), 'visitas' => $o->page->views, 'publicada' => $o->page->published] : null,
                'criadaEm' => $o->created_at,
                'venceEm' => $o->plan_expires_at, 'efetivo' => Planos::efetivo($o),
            ]);

        $planos = collect(Planos::todos())->map(fn ($p) => $p['nome'])->all();

        return Inertia::render('admin/organizacoes', ['organizacoes' => $orgs, 'planos' => $planos, 'filtros' => compact('busca')]);
    }

    public function changePlan(Request $request, Organization $organization): RedirectResponse
    {
        $dados = $request->validate([
            'plano' => ['required', 'in:'.implode(',', array_keys(config('planos.lista')))],
            'vence_em' => ['nullable', 'date', 'after:today'],
        ], [], ['vence_em' => 'vencimento']);
        $antes = $organization->plan;
        $organization->update([
            'plan' => $dados['plano'],
            'plan_expires_at' => $dados['plano'] === 'free' ? null : (! empty($dados['vence_em']) ? Carbon::parse($dados['vence_em'])->endOfDay() : null),
            'plan_period' => null,
            'plan_reminded_at' => null,
        ]);
        Audit::log('admin.plan_changed', $organization, ['plano' => [$antes, $dados['plano']], 'vence_em' => $dados['vence_em'] ?? 'sem vencimento'], null);

        return back()->with('sucesso', "Plano de {$organization->name} alterado para ".Planos::nome($dados['plano']).'.');
    }

    /** Confirma o e-mail de um usuário manualmente (ex.: testes no XAMPP ou cliente sem acesso ao e-mail). */
    public function verifyEmail(User $user): RedirectResponse
    {
        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
            Audit::log('admin.email_verified', $user, ['email' => $user->email], null);
        }

        return back()->with('sucesso', "E-mail de {$user->name} confirmado.");
    }
}
