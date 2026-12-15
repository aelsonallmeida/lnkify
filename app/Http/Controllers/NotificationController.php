<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('notificacoes', [
            'notificacoes' => $request->user()->notifications()->latest()->paginate(20)->through(fn ($n) => [
                'id' => $n->id, 'dados' => $n->data, 'lida' => $n->read_at !== null, 'quando' => $n->created_at,
            ]),
        ]);
    }

    /** Marca como lida e segue para o link da notificação, se houver. */
    public function read(Request $request, string $id): RedirectResponse
    {
        $n = $request->user()->notifications()->whereKey($id)->firstOrFail();
        $n->markAsRead();
        $link = $n->data['link'] ?? null;

        return $link && str_starts_with($link, config('app.url')) ? redirect($link) : back();
    }

    public function readAll(Request $request): RedirectResponse
    {
        $request->user()->unreadNotifications->markAsRead();

        return back()->with('sucesso', 'Todas as notificações foram marcadas como lidas.');
    }
}
