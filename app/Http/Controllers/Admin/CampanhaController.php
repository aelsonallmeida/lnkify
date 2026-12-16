<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\EnviarCampanha;
use App\Mail\CampanhaEmail;
use App\Models\Campaign;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/** Plataforma → Campanhas: e-mails para os clientes, por plano, com descadastro. */
class CampanhaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/campanhas', [
            'campanhas' => Campaign::latest('id')->limit(50)->get()->map(fn (Campaign $c) => $c->only('id', 'subject', 'body', 'audience', 'status', 'recipients', 'sent', 'sent_at', 'created_at')),
            'publicos' => collect(Campaign::PUBLICOS)->map(fn ($nome, $k) => ['chave' => $k, 'nome' => $nome, 'total' => Campaign::destinatarios($k)->count()])->values(),
            'descadastrados' => User::whereNotNull('marketing_opt_out_at')->count(),
            'filaSincrona' => config('queue.default') === 'sync',
            'emailEmUso' => config('mail.default'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $d = $this->validar($request);
        Campaign::create($d + ['created_by' => $request->user()->id, 'status' => 'rascunho']);

        return back()->with('sucesso', 'Campanha salva como rascunho. Envie um teste antes de disparar.');
    }

    public function teste(Request $request, Campaign $campaign): RedirectResponse
    {
        try {
            Mail::to($request->user()->email)->send(new CampanhaEmail($campaign, $request->user()));
        } catch (Throwable $e) {
            return back()->with('erro', 'Falhou: '.mb_strimwidth($e->getMessage(), 0, 200, '…'));
        }

        return back()->with('sucesso', 'Teste enviado para '.$request->user()->email.'.');
    }

    public function enviar(Request $request, Campaign $campaign): RedirectResponse
    {
        if ($campaign->status !== 'rascunho') {
            return back()->with('erro', 'Esta campanha já foi enviada.');
        }
        $total = Campaign::destinatarios($campaign->audience)->count();
        if ($total === 0) {
            return back()->with('erro', 'Nenhum destinatário neste público.');
        }
        $campaign->update(['status' => 'enviando', 'recipients' => $total]);
        Audit::log('admin.campaign_sent', $campaign, ['assunto' => $campaign->subject, 'publico' => $campaign->audience, 'destinatarios' => $total], null);
        EnviarCampanha::dispatch($campaign->id);

        return back()->with('sucesso', "Envio iniciado para {$total} ".($total === 1 ? 'pessoa' : 'pessoas').'.');
    }

    public function destroy(Campaign $campaign): RedirectResponse
    {
        abort_if($campaign->status === 'enviando', 422);
        $campaign->delete();

        return back()->with('sucesso', 'Campanha removida.');
    }

    /* ---------- descadastro (link no rodapé do e-mail, assinado) ---------- */

    public function descadastrar(User $user): Response
    {
        return Inertia::render('descadastrar', ['email' => $user->email, 'jaSaiu' => $user->marketing_opt_out_at !== null, 'acao' => url()->full()]);
    }

    public function confirmarDescadastro(User $user): RedirectResponse
    {
        $user->forceFill(['marketing_opt_out_at' => now()])->save();
        Audit::log('account.unsubscribed', $user, [], null, $user->id);

        return back()->with('sucesso', 'Pronto! Você não vai mais receber nossas campanhas. Avisos importantes da sua conta continuam chegando.');
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'subject' => ['required', 'string', 'min:3', 'max:150'],
            'body' => ['required', 'string', 'min:10', 'max:20000'],
            'audience' => ['required', Rule::in(array_keys(Campaign::PUBLICOS))],
        ], [], ['subject' => 'assunto', 'body' => 'mensagem', 'audience' => 'público']);
    }
}
