<?php

namespace App\Http\Middleware;

use App\Support\Tenancy;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** Dados disponíveis em todas as telas. Só o necessário: nada de senha, motivo de suspensão ou dados de outras organizações. */
    public function share(Request $request): array
    {
        $user = $request->user();
        $org = app(Tenancy::class)->current();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id, 'name' => $user->name, 'email' => $user->email,
                    'email_verified_at' => $user->email_verified_at, 'is_super_admin' => $user->is_super_admin,
                    'created_at' => $user->created_at, 'updated_at' => $user->updated_at,
                ] : null,
                'impersonando' => $user && $request->session()->has('impersonador_id'),
            ],
            'organizacao' => $user && $org ? [
                'atual' => $org->only('id', 'name', 'slug', 'personal', 'plan'),
                'papel' => $user->roleIn($org)?->only('slug', 'name'),
                'permissoes' => $user->permissionsIn($org)->values(),
                'lista' => fn () => $user->organizations()->orderBy('name')->get(['organizations.id', 'organizations.name', 'organizations.personal'])
                    ->map(fn ($o) => ['id' => $o->id, 'name' => $o->name, 'personal' => (bool) $o->personal]),
            ] : null,
            'notificacoes' => $user ? fn () => [
                'naoLidas' => $user->unreadNotifications()->count(),
                'recentes' => $user->notifications()->latest()->limit(6)->get()->map(fn ($n) => [
                    'id' => $n->id, 'dados' => $n->data, 'lida' => $n->read_at !== null, 'quando' => $n->created_at,
                ]),
            ] : null,
            'flash' => [
                'sucesso' => fn () => $request->session()->get('sucesso') ?? ($request->session()->get('status') === 'verification-link-sent' ? 'Enviamos um novo link de confirmação para o seu e-mail.' : null),
                'erro' => fn () => $request->session()->get('erro'),
            ],
        ];
    }
}
