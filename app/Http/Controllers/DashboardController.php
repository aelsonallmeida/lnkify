<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\PageLink;
use App\Support\Audit;
use App\Support\Tenancy;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Visão geral. Nesta fase mostra só dados reais: conta, organização, equipe e atividade recente. */
class DashboardController extends Controller
{
    public function __invoke(Request $request, Tenancy $tenancy): Response
    {
        $user = $request->user();
        $org = $tenancy->current();
        $membros = $org->members()->count();
        $convites = $org->invitations()->pending()->count();
        $podeAuditar = $user->hasPermissionIn($org, 'audit.view');

        $atividade = AuditLog::with('user:id,name')
            ->where('organization_id', $org->id)
            ->when(! $podeAuditar, fn ($q) => $q->where('user_id', $user->id))
            ->latest('id')->limit(8)->get()
            ->map(fn ($l) => ['id' => $l->id, 'acao' => Audit::ROTULOS[$l->action] ?? $l->action, 'quem' => $l->user?->name ?? 'Sistema', 'quando' => $l->created_at]);

        return Inertia::render('painel', [
            'resumo' => [
                'membros' => $membros,
                'convitesPendentes' => $convites,
                'papel' => $user->roleIn($org)?->name,
                'organizacoes' => $user->organizations()->count(),
                'criadaEm' => $org->created_at,
            ],
            'passos' => [
                ['id' => 'email', 'feito' => $user->hasVerifiedEmail(), 'titulo' => 'Confirmar seu e-mail', 'link' => route('verification.notice')],
                ['id' => 'pagina', 'feito' => PageLink::where('organization_id', $org->id)->exists(), 'titulo' => 'Adicionar o primeiro botão na sua página', 'link' => route('studio.page')],
                ['id' => 'perfil', 'feito' => AuditLog::where('user_id', $user->id)->where('action', 'account.profile_updated')->exists(), 'titulo' => 'Revisar seu perfil', 'link' => route('profile.edit')],
                ['id' => 'organizacao', 'feito' => ! $org->personal || AuditLog::where('organization_id', $org->id)->where('action', 'organization.updated')->exists(), 'titulo' => 'Dar um nome à sua organização', 'link' => route('organization.edit')],
                ['id' => 'equipe', 'feito' => $membros > 1 || $convites > 0, 'titulo' => 'Convidar alguém para a equipe', 'link' => route('members.index')],
            ],
            'atividade' => $atividade,
        ]);
    }
}
