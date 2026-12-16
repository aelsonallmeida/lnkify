<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * "Entrar como este cliente": o admin master vê o painel exatamente como o cliente vê, para suporte.
 * Tudo fica na auditoria; senha, sessões, exclusão de conta e pagamentos ficam bloqueados nesse modo.
 */
class ImpersonacaoController extends Controller
{
    public function entrar(Request $request, User $user): RedirectResponse
    {
        $admin = $request->user();
        if ($user->id === $admin->id || $user->is_super_admin) {
            return back()->with('erro', 'Não é possível entrar como outro administrador master.');
        }
        if ($user->isSuspended()) {
            return back()->with('erro', 'Reative o usuário antes de entrar como ele.');
        }

        Audit::log('admin.impersonate_start', $user, ['cliente' => $user->email], null, $admin->id);
        $request->session()->put('impersonador_id', $admin->id);
        Auth::login($user);
        $request->session()->regenerate();

        return to_route('dashboard')->with('sucesso', "Você está vendo o painel como {$user->name}.");
    }

    public function sair(Request $request): RedirectResponse
    {
        $adminId = $request->session()->get('impersonador_id');
        $admin = $adminId ? User::find($adminId) : null;
        abort_unless($admin && $admin->is_super_admin, 403);

        $cliente = $request->user();
        Auth::login($admin);
        $request->session()->forget('impersonador_id');
        $request->session()->regenerate();
        Audit::log('admin.impersonate_stop', $cliente, ['cliente' => $cliente?->email], null, $admin->id);

        return to_route('admin.users')->with('sucesso', 'Você voltou ao painel master.');
    }
}
