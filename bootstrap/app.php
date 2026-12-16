<?php

use App\Http\Middleware\BloquearNaImpersonacao;
use App\Http\Middleware\EnsureAccountActive;
use App\Http\Middleware\EnsureSuperAdmin;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RequirePermission;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SetCurrentOrganization;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->validateCsrfTokens(except: ['webhooks/*', 'c/*/evento']);
        $middleware->trustProxies(at: '*');
        $middleware->web(append: [
            SecurityHeaders::class,
            EnsureAccountActive::class,
            SetCurrentOrganization::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
        /* conta ativa e organização atual ANTES de buscar registros pela URL:
           assim o escopo de isolamento (BelongsToOrganization) já vale na busca do registro */
        $middleware->prependToPriorityList(SubstituteBindings::class, EnsureAccountActive::class);
        $middleware->prependToPriorityList(SubstituteBindings::class, SetCurrentOrganization::class);
        $middleware->alias([
            'permissao' => RequirePermission::class,
            'nao_impersonando' => BloquearNaImpersonacao::class,
            'superadmin' => EnsureSuperAdmin::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        /* páginas de erro no visual do sistema (fora do modo de desenvolvimento) */
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();
            if (! app()->hasDebugModeEnabled() || in_array($status, [403, 404, 419, 429], true)) {
                if (in_array($status, [403, 404, 419, 429, 500, 503], true) && ! $request->expectsJson()) {
                    return Inertia::render('erro', ['status' => $status, 'mensagem' => $status === 403 ? $e->getMessage() : null])
                        ->toResponse($request)->setStatusCode($status);
                }
            }
            if ($status === 419) {
                return back()->with('erro', 'A página ficou aberta por muito tempo. Tente de novo.');
            }

            return $response;
        });
    })->create();
