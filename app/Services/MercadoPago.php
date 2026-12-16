<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\User;
use App\Support\Configuracoes;
use App\Support\Planos;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/** Integração com o Checkout Pro do Mercado Pago (pagamento dos planos). */
class MercadoPago
{
    public const API = 'https://api.mercadopago.com';

    public function configurado(): bool
    {
        return ! empty(Configuracoes::grupo('mercadopago')['access_token']);
    }

    private function token(): string
    {
        $t = Configuracoes::grupo('mercadopago')['access_token'] ?? null;
        if (! $t) {
            throw new RuntimeException('Mercado Pago não configurado.');
        }

        return $t;
    }

    private function http()
    {
        return Http::baseUrl(self::API)->withToken($this->token())->acceptJson()->timeout(20)->retry(2, 300, throw: false);
    }

    /** Cria a preferência de pagamento e devolve ['id' => ..., 'url' => ...]. */
    public function criarPreferencia(Payment $p, User $u): array
    {
        $https = str_starts_with((string) config('app.url'), 'https://');
        $retorno = route('assinatura.retorno', $p->uuid);
        $corpo = [
            'items' => [[
                'id' => $p->plan.'-'.$p->period,
                'title' => 'LNKIFY '.Planos::nome($p->plan).' — '.($p->period === 'anual' ? '12 meses' : '1 mês'),
                'quantity' => 1,
                'currency_id' => 'BRL',
                'unit_price' => (float) $p->amount,
            ]],
            'payer' => ['email' => $u->email, 'name' => $u->name],
            'external_reference' => $p->uuid,
            'back_urls' => ['success' => $retorno, 'pending' => $retorno, 'failure' => $retorno],
            'statement_descriptor' => 'LNKIFY',
            'metadata' => ['organization_id' => $p->organization_id, 'plano' => $p->plan, 'periodo' => $p->period],
        ];
        if ($https) {
            $corpo['auto_return'] = 'approved';
            $corpo['notification_url'] = route('webhooks.mercadopago');
        }

        $r = $this->http()->withHeaders(['X-Idempotency-Key' => $p->uuid])->post('/checkout/preferences', $corpo);
        if (! $r->successful() || ! $r->json('init_point')) {
            throw new RuntimeException('Mercado Pago recusou a criação do pagamento: '.($r->json('message') ?? $r->status()));
        }

        return ['id' => $r->json('id'), 'url' => $r->json('init_point')];
    }

    public function buscarPagamento(string $id): ?array
    {
        $r = $this->http()->get('/v1/payments/'.rawurlencode($id));

        return $r->successful() ? $r->json() : null;
    }

    /** Pagamentos ligados a um pedido nosso (para conferir sem depender do webhook). */
    public function buscarPorReferencia(string $uuid): array
    {
        $r = $this->http()->get('/v1/payments/search', ['external_reference' => $uuid, 'sort' => 'date_created', 'criteria' => 'desc']);

        return $r->successful() ? (array) $r->json('results', []) : [];
    }

    /**
     * Confere a assinatura do webhook (cabeçalho x-signature) com a chave secreta configurada.
     * Sem chave configurada, aceita — mas o pagamento é sempre reconsultado na API antes de liberar.
     */
    public function assinaturaValida(Request $request): bool
    {
        $segredo = Configuracoes::grupo('mercadopago')['webhook_secret'] ?? null;
        if (! $segredo) {
            return true;
        }
        $partes = [];
        foreach (explode(',', (string) $request->header('x-signature')) as $par) {
            [$k, $v] = array_pad(explode('=', trim($par), 2), 2, null);
            if ($k) {
                $partes[$k] = $v;
            }
        }
        if (empty($partes['ts']) || empty($partes['v1'])) {
            return false;
        }
        $id = strtolower((string) ($request->query('data_id') ?? $request->input('data.id')));
        $manifesto = "id:{$id};request-id:".$request->header('x-request-id').";ts:{$partes['ts']};";

        return hash_equals(hash_hmac('sha256', $manifesto, $segredo), $partes['v1']);
    }
}
