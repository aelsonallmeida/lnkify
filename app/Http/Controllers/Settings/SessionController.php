<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

/** Aparelhos conectados (sessões guardadas no banco) e encerramento remoto. */
class SessionController extends Controller
{
    public function index(Request $request): Response
    {
        $atual = $request->session()->getId();
        $sessoes = DB::table('sessions')->where('user_id', $request->user()->id)->orderByDesc('last_activity')->get()
            ->map(fn ($s) => [
                'id' => hash('sha256', $s->id),            // o ID real da sessão nunca vai para o navegador
                'ip' => $s->ip_address, 'aparelho' => self::descrever((string) $s->user_agent),
                'ultimaAtividade' => date(DATE_ATOM, $s->last_activity), 'atual' => $s->id === $atual,
            ]);

        return Inertia::render('settings/sessoes', ['sessoes' => $sessoes]);
    }

    public function destroy(Request $request, string $hash): RedirectResponse
    {
        $user = $request->user();
        $alvo = DB::table('sessions')->where('user_id', $user->id)->get()->first(fn ($s) => hash_equals(hash('sha256', $s->id), $hash));
        if (! $alvo) {
            return back()->with('erro', 'Sessão não encontrada.');
        }
        if ($alvo->id === $request->session()->getId()) {
            return back()->with('erro', 'Para encerrar esta sessão, use “Sair”.');
        }
        DB::table('sessions')->where('id', $alvo->id)->delete();
        Audit::log('account.session_revoked', $user, ['aparelho' => self::descrever((string) $alvo->user_agent)['nome']]);

        return back()->with('sucesso', 'Sessão encerrada.');
    }

    public function destroyOthers(Request $request): RedirectResponse
    {
        $request->validate(['password' => ['required', 'current_password']], [], ['password' => 'senha']);
        Auth::logoutOtherDevices($request->input('password'));
        $n = DB::table('sessions')->where('user_id', $request->user()->id)->where('id', '!=', $request->session()->getId())->delete();
        Audit::log('account.sessions_revoked', $request->user(), ['quantidade' => $n]);

        return back()->with('sucesso', $n ? "{$n} sessão(ões) encerrada(s) em outros aparelhos." : 'Não havia outras sessões abertas.');
    }

    public static function descrever(string $ua): array
    {
        $so = match (true) {
            str_contains($ua, 'Windows') => 'Windows', str_contains($ua, 'iPhone') => 'iPhone', str_contains($ua, 'iPad') => 'iPad',
            str_contains($ua, 'Android') => 'Android', str_contains($ua, 'Mac OS') => 'macOS', str_contains($ua, 'Linux') => 'Linux', default => 'Outro sistema',
        };
        $nav = match (true) {
            str_contains($ua, 'Edg/') => 'Edge', str_contains($ua, 'OPR/') => 'Opera', str_contains($ua, 'Chrome/') => 'Chrome',
            str_contains($ua, 'Firefox/') => 'Firefox', str_contains($ua, 'Safari/') => 'Safari', default => 'Navegador',
        };
        $movel = (bool) preg_match('/Mobile|Android|iPhone|iPad/', $ua);

        return ['nome' => "{$nav} no {$so}", 'movel' => $movel];
    }
}
