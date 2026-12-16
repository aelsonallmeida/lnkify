<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Enquanto o admin está "vendo como cliente", ações sensíveis da conta do cliente ficam bloqueadas. */
class BloquearNaImpersonacao
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->session()->has('impersonador_id')) {
            return back()->with('erro', 'Ação bloqueada enquanto você está vendo como cliente. Volte ao painel master para sair.');
        }

        return $next($request);
    }
}
