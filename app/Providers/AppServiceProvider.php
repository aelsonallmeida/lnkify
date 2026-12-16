<?php

namespace App\Providers;

use App\Listeners\AuthAuditSubscriber;
use App\Support\Configuracoes;
use App\Support\Tenancy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->scoped(Tenancy::class);
    }

    public function boot(): void
    {
        /* SMTP configurado no painel master (se a tabela já existir) */
        try {
            Configuracoes::aplicarEmail();
        } catch (\Throwable) {
            /* banco ainda não migrado */
        }

        if (str_starts_with((string) config('app.url'), 'https://')) {
            URL::forceScheme('https');      // atrás de proxy/HTTPS no VPS, gera todos os links em https
        }

        /* senha forte por padrão: 8+ caracteres, letras e números; em produção, também verifica vazamentos conhecidos */
        Password::defaults(fn () => $this->app->isProduction()
            ? Password::min(8)->letters()->numbers()->uncompromised()
            : Password::min(8)->letters()->numbers());

        Event::subscribe(AuthAuditSubscriber::class);

        RateLimiter::for('cadastro', fn (Request $r) => Limit::perHour(10)->by($r->ip()));
        RateLimiter::for('convites', fn (Request $r) => Limit::perHour(50)->by($r->user()?->id ?: $r->ip()));
    }
}
