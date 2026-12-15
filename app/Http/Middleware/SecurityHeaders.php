<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/** Cabeçalhos de segurança. Em produção, CSP com nonce (scripts só do próprio site). */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $producao = app()->isProduction();
        if ($producao) {
            Vite::useCspNonce();
        }

        $response = $next($request);
        $h = $response->headers;
        $h->set('X-Content-Type-Options', 'nosniff');
        $h->set('X-Frame-Options', 'DENY');
        $h->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $h->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
        if ($producao) {
            $nonce = Vite::cspNonce();
            $h->set('Content-Security-Policy', implode('; ', [
                "default-src 'self'", "script-src 'self' 'nonce-{$nonce}'", "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self'",
                "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
            ]));
            if ($request->isSecure()) {
                $h->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
            }
        }

        return $response;
    }
}
