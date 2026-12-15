<?php

namespace App\Http\Middleware;

use App\Support\Tenancy;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/** Define a organização atual (tenant) do usuário logado em cada requisição. */
class SetCurrentOrganization
{
    public function __construct(private Tenancy $tenancy) {}

    public function handle(Request $request, Closure $next): Response
    {
        if ($user = $request->user()) {
            $org = $this->tenancy->resolveFor($user);
            if ($org->isSuspended() && ! $user->is_super_admin && ! $request->routeIs('organizations.switch', 'organizations.create', 'organizations.store', 'logout', 'profile.*', 'password.*', 'sessions.*')) {
                return Inertia::render('organizacao/suspensa', ['organizacao' => $org->only('id', 'name')])->toResponse($request)->setStatusCode(423);
            }
        }

        return $next($request);
    }
}
