<?php

namespace App\Http\Middleware;

use App\Support\Tenancy;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Uso nas rotas: ->middleware('permissao:members.invite') */
class RequirePermission
{
    public function __construct(private Tenancy $tenancy) {}

    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $org = $this->tenancy->current();
        abort_unless($org && $request->user()?->hasPermissionIn($org, $permission), 403, 'Você não tem permissão para esta ação nesta organização.');

        return $next($request);
    }
}
