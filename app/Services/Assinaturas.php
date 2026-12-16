<?php

namespace App\Services;

use App\Models\Organization;
use App\Models\Payment;
use App\Notifications\PlanoAviso;
use App\Support\Audit;
use App\Support\Planos;
use Illuminate\Support\Facades\DB;

/** Aplica o resultado dos pagamentos aos planos das organizações. */
class Assinaturas
{
    private const STATUS = [
        'approved' => 'aprovado', 'authorized' => 'aprovado',
        'pending' => 'pendente', 'in_process' => 'pendente', 'in_mediation' => 'pendente',
        'rejected' => 'recusado', 'cancelled' => 'cancelado',
        'refunded' => 'estornado', 'charged_back' => 'estornado',
    ];

    /** Processa um pagamento vindo da API do Mercado Pago. Idempotente. */
    public function processar(array $mp): ?Payment
    {
        $uuid = (string) ($mp['external_reference'] ?? '');
        if ($uuid === '') {
            return null;
        }

        return DB::transaction(function () use ($mp, $uuid) {
            $p = Payment::where('uuid', $uuid)->lockForUpdate()->first();
            if (! $p) {
                return null;
            }
            $status = self::STATUS[$mp['status'] ?? ''] ?? 'pendente';

            /* confere valor e moeda antes de liberar qualquer coisa */
            $valorOk = abs((float) ($mp['transaction_amount'] ?? 0) - (float) $p->amount) < 0.01 && ($mp['currency_id'] ?? 'BRL') === 'BRL';
            if ($status === 'aprovado' && ! $valorOk) {
                $status = 'recusado';
                Audit::log('billing.amount_mismatch', $p->organization, ['pagamento' => $p->uuid, 'recebido' => $mp['transaction_amount'] ?? null], $p->organization_id, null);
            }

            /* um pagamento já aplicado não volta a pendente/recusado por notificação atrasada */
            if ($p->applied_at && in_array($status, ['pendente', 'recusado', 'cancelado'], true)) {
                return $p;
            }

            $p->fill([
                'status' => $status,
                'mp_payment_id' => (string) ($mp['id'] ?? $p->mp_payment_id),
                'method' => $mp['payment_type_id'] ?? $p->method,
                'paid_at' => $status === 'aprovado' ? ($p->paid_at ?? now()) : $p->paid_at,
                'details' => ['status_detail' => $mp['status_detail'] ?? null, 'metodo' => $mp['payment_method_id'] ?? null],
            ])->save();

            if ($status === 'aprovado' && ! $p->applied_at) {
                $this->liberar($p);
            }
            if ($status === 'estornado' && $p->applied_at) {
                Audit::log('billing.refunded', $p->organization, ['pagamento' => $p->uuid], $p->organization_id, null);
            }

            return $p;
        });
    }

    private function liberar(Payment $p): void
    {
        /** @var Organization $org */
        $org = Organization::lockForUpdate()->find($p->organization_id);
        $vence = Planos::novoVencimento($org, $p->plan, $p->period);
        $org->update(['plan' => $p->plan, 'plan_period' => $p->period, 'plan_expires_at' => $vence, 'plan_reminded_at' => null]);
        $p->update(['applied_at' => now()]);

        Audit::log('billing.plan_activated', $org, ['plano' => $p->plan, 'periodo' => $p->period, 'valor' => (string) $p->amount, 'vence_em' => $vence->toDateString()], $org->id, $p->user_id);
        DB::afterCommit(fn () => self::avisar($org, new PlanoAviso('ativado', $org, $vence)));
    }

    /** Lembretes antes do vencimento e volta ao Grátis depois da tolerância. Roda pelo agendador. */
    public function verificarVencimentos(): array
    {
        $lembrados = 0;
        $rebaixados = 0;
        $dias = (int) config('planos.lembrete_dias', 3);

        Organization::where('plan', '!=', 'free')->whereNotNull('plan_expires_at')->whereNull('plan_reminded_at')
            ->where('plan_expires_at', '<=', now()->addDays($dias))->where('plan_expires_at', '>', now())
            ->each(function (Organization $org) use (&$lembrados) {
                self::avisar($org, new PlanoAviso('vencendo', $org, $org->plan_expires_at));
                $org->update(['plan_reminded_at' => now()]);
                $lembrados++;
            });

        Organization::where('plan', '!=', 'free')->whereNotNull('plan_expires_at')
            ->where('plan_expires_at', '<', now()->subDays(Planos::toleranciaDias()))
            ->each(function (Organization $org) use (&$rebaixados) {
                $antes = $org->plan;
                $org->update(['plan' => 'free', 'plan_expires_at' => null, 'plan_period' => null, 'plan_reminded_at' => null]);
                Audit::log('billing.plan_expired', $org, ['plano' => $antes], $org->id, null);
                self::avisar($org, new PlanoAviso('expirou', $org, null, $antes));
                $rebaixados++;
            });

        return compact('lembrados', 'rebaixados');
    }

    /** Um e-mail que falha (SMTP fora do ar) nunca pode desfazer a liberação do plano. */
    public static function avisar(Organization $org, PlanoAviso $aviso): void
    {
        try {
            $org->owner?->notify($aviso);
        } catch (\Throwable $e) {
            report($e);
        }
    }
}
