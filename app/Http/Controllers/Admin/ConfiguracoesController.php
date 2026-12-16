<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use App\Services\MercadoPago;
use App\Support\Audit;
use App\Support\Configuracoes;
use App\Support\Planos;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/** Plataforma → Configurações: e-mail (SMTP), Mercado Pago e preços dos planos. */
class ConfiguracoesController extends Controller
{
    public function index(MercadoPago $mp): Response
    {
        return Inertia::render('admin/configuracoes', [
            'email' => Configuracoes::paraTela('email') + ['emUso' => config('mail.default')],
            'mercadopago' => Configuracoes::paraTela('mercadopago') + ['configurado' => $mp->configurado()],
            'webhookUrl' => route('webhooks.mercadopago'),
            'planos' => Planos::paraFront(),
            'filaSincrona' => config('queue.default') === 'sync',
        ]);
    }

    public function email(Request $request): RedirectResponse
    {
        $d = $request->validate([
            'host' => ['nullable', 'string', 'max:190'],
            'port' => ['nullable', 'integer', 'between:1,65535'],
            'username' => ['nullable', 'string', 'max:190'],
            'password' => ['nullable', 'string', 'max:500'],
            'encryption' => ['nullable', 'in:tls,ssl,'],
            'from_address' => ['required_with:host', 'nullable', 'email', 'max:190'],
            'from_name' => ['nullable', 'string', 'max:100'],
        ], [], ['host' => 'servidor', 'port' => 'porta', 'from_address' => 'e-mail de envio']);
        Configuracoes::salvar('email', $d);
        Audit::log('admin.settings_updated', null, ['grupo' => 'email'], null);

        return back()->with('sucesso', 'Configuração de e-mail salva.');
    }

    public function testarEmail(Request $request): RedirectResponse
    {
        $para = $request->validate(['para' => ['required', 'email']])['para'];
        Configuracoes::aplicarEmail();
        try {
            Mail::raw("Funcionou! Este é um e-mail de teste do LNKIFY.\n\nSe você recebeu, a recuperação de senha, as confirmações e as campanhas vão chegar normalmente.", function ($m) use ($para) {
                $m->to($para)->subject('Teste de e-mail — LNKIFY');
            });
        } catch (Throwable $e) {
            return back()->with('erro', 'Falhou: '.mb_strimwidth($e->getMessage(), 0, 220, '…'));
        }

        return back()->with('sucesso', config('mail.default') === 'log'
            ? 'Enviado para o arquivo de log (nenhum servidor SMTP configurado ainda).'
            : "E-mail de teste enviado para {$para}. Confira a caixa de entrada e o spam.");
    }

    public function mercadoPago(Request $request): RedirectResponse
    {
        $d = $request->validate([
            'public_key' => ['nullable', 'string', 'max:200'],
            'access_token' => ['nullable', 'string', 'max:300', 'regex:/^(APP_USR|TEST)-/'],
            'webhook_secret' => ['nullable', 'string', 'max:300'],
        ], ['access_token.regex' => 'O Access Token começa com APP_USR- (produção) ou TEST- (teste).']);
        Configuracoes::salvar('mercadopago', $d);
        Audit::log('admin.settings_updated', null, ['grupo' => 'mercadopago'], null);

        return back()->with('sucesso', 'Mercado Pago salvo.');
    }

    public function planos(Request $request): RedirectResponse
    {
        $regras = [];
        foreach (array_keys(config('planos.lista')) as $k) {
            $regras["planos.$k.nome"] = ['required', 'string', 'max:30'];
            $regras["planos.$k.descricao"] = ['nullable', 'string', 'max:120'];
            if ($k !== 'free') {
                $regras["planos.$k.mensal"] = ['required', 'numeric', 'between:1,9999'];
                $regras["planos.$k.anual"] = ['required', 'numeric', 'between:1,99999'];
            }
        }
        $d = $request->validate($regras, [], ['planos.*.mensal' => 'preço mensal', 'planos.*.anual' => 'preço anual']);
        SystemSetting::put('planos.ajustes', $d['planos']);
        Audit::log('admin.settings_updated', null, ['grupo' => 'planos', 'valores' => $d['planos']], null);

        return back()->with('sucesso', 'Planos atualizados. Os novos preços valem para os próximos pagamentos.');
    }
}
