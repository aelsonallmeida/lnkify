<?php

namespace App\Http\Controllers\Studio;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Services\Assinaturas;
use App\Services\MercadoPago;
use App\Support\Audit;
use App\Support\Planos;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;
use Throwable;

/** Lnkify Studio — Assinatura: planos, pagamento pelo Mercado Pago e histórico. */
class AssinaturaController extends Controller
{
    public function index(Request $request, Tenancy $tenancy, MercadoPago $mp): Response
    {
        $org = $tenancy->current();

        return Inertia::render('studio/assinatura', [
            'situacao' => Planos::situacao($org),
            'planos' => Planos::paraFront(),
            'toleranciaDias' => Planos::toleranciaDias(),
            'pagamentoDisponivel' => $mp->configurado(),
            'podePagar' => $request->user()->hasPermissionIn($org, 'billing.manage'),
            'sugerido' => $request->query('plano'),
            'pagamentos' => Payment::where('organization_id', $org->id)->latest('id')->limit(20)->get()
                ->map(fn (Payment $p) => [
                    'uuid' => $p->uuid, 'plano' => Planos::nome($p->plan), 'periodo' => $p->period, 'valor' => (float) $p->amount,
                    'status' => $p->status, 'metodo' => $p->method, 'criadoEm' => $p->created_at, 'pagoEm' => $p->paid_at,
                ]),
        ]);
    }

    public function checkout(Request $request, Tenancy $tenancy, MercadoPago $mp): HttpResponse
    {
        $org = $tenancy->current();
        abort_unless($request->user()->hasPermissionIn($org, 'billing.manage'), 403);
        $dados = $request->validate([
            'plano' => ['required', Rule::in(Planos::pagos())],
            'periodo' => ['required', Rule::in(array_keys(Planos::PERIODOS))],
        ]);

        if (! $mp->configurado()) {
            return back()->with('erro', 'O pagamento ainda não está disponível. Fale com o suporte.');
        }
        $valor = Planos::preco($dados['plano'], $dados['periodo']);
        if ($valor <= 0) {
            return back()->with('erro', 'Este plano está sem preço definido.');
        }

        $p = Payment::create([
            'uuid' => (string) Str::uuid(), 'organization_id' => $org->id, 'user_id' => $request->user()->id,
            'plan' => $dados['plano'], 'period' => $dados['periodo'], 'amount' => $valor, 'status' => 'pendente',
        ]);

        try {
            $pref = $mp->criarPreferencia($p, $request->user());
        } catch (Throwable $e) {
            report($e);
            $p->update(['status' => 'cancelado', 'details' => ['erro' => 'Falha ao criar pagamento']]);

            return back()->with('erro', 'Não foi possível abrir o pagamento agora. Tente de novo em instantes.');
        }

        $p->update(['mp_preference_id' => $pref['id']]);
        Audit::log('billing.checkout_started', $p, ['plano' => $p->plan, 'periodo' => $p->period, 'valor' => (string) $p->amount]);

        return Inertia::location($pref['url']);
    }

    /** Volta do Mercado Pago: confirma na API (nunca confia só nos parâmetros da URL). */
    public function retorno(Request $request, Payment $payment, Tenancy $tenancy, MercadoPago $mp, Assinaturas $assinaturas): RedirectResponse
    {
        abort_unless($payment->organization_id === $tenancy->id(), 404);
        $this->conferir($payment, $mp, $assinaturas, $request->query('payment_id'));

        return to_route('billing.index')->with(...$this->mensagem($payment->fresh()));
    }

    public function verificar(Payment $payment, Tenancy $tenancy, MercadoPago $mp, Assinaturas $assinaturas): RedirectResponse
    {
        abort_unless($payment->organization_id === $tenancy->id(), 404);
        $this->conferir($payment, $mp, $assinaturas, $payment->mp_payment_id);

        return back()->with(...$this->mensagem($payment->fresh()));
    }

    private function conferir(Payment $payment, MercadoPago $mp, Assinaturas $assinaturas, ?string $paymentId): void
    {
        if (! $mp->configurado()) {
            return;
        }
        try {
            $resultados = [];
            if ($paymentId && ctype_digit((string) $paymentId)) {
                $um = $mp->buscarPagamento((string) $paymentId);
                if ($um && ($um['external_reference'] ?? null) === $payment->uuid) {
                    $resultados[] = $um;
                }
            }
            if (! $resultados) {
                $resultados = $mp->buscarPorReferencia($payment->uuid);
            }
            foreach ($resultados as $r) {
                if (($r['external_reference'] ?? null) === $payment->uuid) {
                    $assinaturas->processar($r);
                }
            }
        } catch (Throwable $e) {
            report($e);
        }
    }

    private function mensagem(Payment $p): array
    {
        return match ($p->status) {
            'aprovado' => ['sucesso', 'Pagamento aprovado! Seu plano '.Planos::nome($p->plan).' já está ativo.'],
            'pendente' => ['sucesso', 'Pagamento em análise. Assim que for confirmado, o plano é liberado automaticamente.'],
            default => ['erro', 'O pagamento não foi concluído. Você pode tentar de novo.'],
        };
    }
}
