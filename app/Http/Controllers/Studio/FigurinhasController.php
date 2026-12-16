<?php

namespace App\Http\Controllers\Studio;

use App\Http\Controllers\Controller;
use App\Services\MercadoPago;
use App\Support\Planos;
use App\Support\Tenancy;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Figurinhas: capas para os destaques do Instagram, geradas no navegador. */
class FigurinhasController extends Controller
{
    public function __invoke(Request $request, Tenancy $tenancy, MercadoPago $mp): Response
    {
        $org = $tenancy->current();

        return Inertia::render('studio/figurinhas', [
            'pagamentoDisponivel' => $mp->configurado(),
            'podePagar' => $request->user()->hasPermissionIn($org, 'billing.manage'),
            'liberadoPro' => $org->temRecurso('figurinhas_pro'),
            'planos' => Planos::paraFront(),
            'plano' => Planos::situacao($org),
        ]);
    }
}
