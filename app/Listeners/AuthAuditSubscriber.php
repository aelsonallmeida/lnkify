<?php

namespace App\Listeners;

use App\Models\User;
use App\Support\Audit;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Events\Verified;
use Illuminate\Events\Dispatcher;

/** Registra na auditoria os eventos de autenticação. */
class AuthAuditSubscriber
{
    public function onLogin(Login $e): void
    {
        if (session()->has('impersonador_id')) {
            return; // "entrar como cliente" fica registrado como ação do admin, não como login do cliente
        }
        $e->user->forceFill(['last_login_at' => now(), 'last_login_ip' => request()->ip()])->saveQuietly();
        Audit::log('auth.login', $e->user, ['lembrar' => $e->remember], $e->user->current_organization_id, $e->user->id);
    }

    public function onLogout(Logout $e): void
    {
        if (session()->has('impersonador_id')) {
            session()->forget('impersonador_id');
        }
        if ($e->user) {
            Audit::log('auth.logout', $e->user, [], $e->user->current_organization_id, $e->user->id);
        }
    }

    public function onFailed(Failed $e): void
    {
        /* não guarda a senha nem o e-mail completo: só a conta, se existir */
        $u = $e->user instanceof User ? $e->user : null;
        Audit::log('auth.failed', $u, ['email' => mb_substr((string) ($e->credentials['email'] ?? ''), 0, 3).'***'], $u?->current_organization_id, $u?->id);
    }

    public function onLockout(Lockout $e): void
    {
        Audit::log('auth.lockout', null, ['email' => mb_substr((string) $e->request->input('email'), 0, 3).'***'], null, null);
    }

    public function onRegistered(Registered $e): void
    {
        Audit::log('auth.registered', $e->user, [], $e->user->current_organization_id, $e->user->id);
    }

    public function onVerified(Verified $e): void
    {
        Audit::log('auth.verified', $e->user, [], $e->user->current_organization_id, $e->user->id);
    }

    public function onPasswordReset(PasswordReset $e): void
    {
        Audit::log('auth.password_reset', $e->user, [], $e->user->current_organization_id, $e->user->id);
    }

    public function subscribe(Dispatcher $events): array
    {
        return [
            Login::class => 'onLogin', Logout::class => 'onLogout', Failed::class => 'onFailed', Lockout::class => 'onLockout',
            Registered::class => 'onRegistered', Verified::class => 'onVerified', PasswordReset::class => 'onPasswordReset',
        ];
    }
}
