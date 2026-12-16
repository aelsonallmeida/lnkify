<?php

namespace App\Http\Controllers;

use App\Services\Assinaturas;
use App\Services\MercadoPago;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

/** Notificações do Mercado Pago. O pagamento é sempre reconsultado na API antes de liberar o plano. */
class WebhookController extends Controller
{
    public function mercadoPago(Request $request, MercadoPago $mp, Assinaturas $assinaturas)
    {
        if (! $mp->configurado()) {
            return response()->noContent();
        }
        if (! $mp->assinaturaValida($request)) {
            Log::warning('Webhook Mercado Pago com assinatura inválida', ['ip' => $request->ip()]);

            return response('assinatura inválida', 401);
        }

        $tipo = $request->input('type') ?? $request->query('type') ?? $request->query('topic');
        $id = $request->input('data.id') ?? $request->query('data_id') ?? $request->query('id');
        if ($tipo !== 'payment' || ! $id || ! ctype_digit((string) $id)) {
            return response()->noContent();
        }

        try {
            if ($pagamento = $mp->buscarPagamento((string) $id)) {
                $assinaturas->processar($pagamento);
            }
        } catch (Throwable $e) {
            report($e);

            return response('erro', 500); // o Mercado Pago tenta de novo mais tarde
        }

        return response()->noContent();
    }
}
