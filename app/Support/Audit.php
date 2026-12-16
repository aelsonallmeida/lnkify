<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

/** Registro de auditoria: quem fez o quê, onde e quando. */
class Audit
{
    /**
     * @param  int|false|null  $organizationId  false = organização atual; null = nenhuma (evento fora de organização)
     * @param  int|false|null  $userId  false = usuário logado; null = nenhum
     */
    public static function log(string $action, ?Model $subject = null, array $meta = [], int|false|null $organizationId = false, int|false|null $userId = false): AuditLog
    {
        $req = request();

        return AuditLog::create([
            'organization_id' => $organizationId === false ? app(Tenancy::class)->id() : $organizationId,
            'user_id' => $userId === false ? auth()->id() : $userId,
            'action' => $action,
            'subject_type' => $subject ? class_basename($subject) : null,
            'subject_id' => $subject?->getKey(),
            'meta' => $meta ?: null,
            'ip' => $req?->ip(),
            'user_agent' => $req ? mb_substr((string) $req->userAgent(), 0, 255) : null,
        ]);
    }

    /** Texto legível de cada ação, usado nas telas de auditoria. */
    public const ROTULOS = [
        'auth.login' => 'Entrou no sistema',
        'auth.logout' => 'Saiu do sistema',
        'auth.failed' => 'Tentativa de login recusada',
        'auth.lockout' => 'Login bloqueado por excesso de tentativas',
        'auth.registered' => 'Criou a conta',
        'auth.verified' => 'Confirmou o e-mail',
        'auth.password_reset' => 'Redefiniu a senha pelo e-mail',
        'account.password_changed' => 'Alterou a senha',
        'account.profile_updated' => 'Atualizou o perfil',
        'account.sessions_revoked' => 'Encerrou sessões em outros aparelhos',
        'account.session_revoked' => 'Encerrou uma sessão',
        'account.deleted' => 'Excluiu a conta',
        'organization.created' => 'Criou a organização',
        'organization.updated' => 'Atualizou a organização',
        'organization.switched' => 'Trocou de organização',
        'member.invited' => 'Convidou um membro',
        'member.invitation_revoked' => 'Cancelou um convite',
        'member.joined' => 'Entrou na organização',
        'member.role_changed' => 'Alterou o papel de um membro',
        'member.removed' => 'Removeu um membro',
        'member.left' => 'Saiu da organização',
        'admin.user_suspended' => 'Suspendeu um usuário',
        'admin.user_reactivated' => 'Reativou um usuário',
        'admin.email_verified' => 'Confirmou o e-mail de um usuário',
        'admin.impersonate_start' => 'Entrou como cliente (suporte)',
        'admin.impersonate_stop' => 'Saiu do modo cliente',
        'admin.plan_changed' => 'Alterou o plano de uma organização',
        'page.updated' => 'Atualizou a página',
        'page.published' => 'Publicou a página',
        'page.unpublished' => 'Tirou a página do ar',
        'page.avatar_changed' => 'Trocou a foto da página',
        'page.link_created' => 'Adicionou um botão',
        'page.link_updated' => 'Editou um botão',
        'page.link_deleted' => 'Removeu um botão',
        'page.links_reordered' => 'Reordenou os botões',
        'billing.checkout_started' => 'Iniciou um pagamento',
        'billing.plan_activated' => 'Plano ativado após pagamento',
        'billing.plan_expired' => 'Plano venceu e voltou ao Grátis',
        'billing.refunded' => 'Pagamento estornado',
        'billing.amount_mismatch' => 'Pagamento com valor diferente (bloqueado)',
        'admin.settings_updated' => 'Alterou configurações da plataforma',
        'admin.campaign_sent' => 'Enviou uma campanha de e-mail',
        'account.unsubscribed' => 'Saiu da lista de campanhas',
        'card.created' => 'Criou um cartão de visitas',
        'card.updated' => 'Atualizou o cartão de visitas',
        'card.deleted' => 'Removeu um cartão de visitas',
    ];
}
