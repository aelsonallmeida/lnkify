<?php

namespace Tests\Feature\Fase3;

use App\Mail\CampanhaEmail;
use App\Models\Campaign;
use App\Models\Organization;
use App\Models\Page;
use App\Models\Payment;
use App\Models\SystemSetting;
use App\Notifications\PlanoAviso;
use App\Support\Configuracoes;
use App\Support\Planos;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Tests\Feature\Fase1\Cenario;
use Tests\TestCase;

/** Planos, Mercado Pago, vencimento, configurações, campanhas e extras da Fase 3. */
class AssinaturaTest extends TestCase
{
    use Cenario, RefreshDatabase;

    private function configurarMp(?string $segredo = null): void
    {
        Configuracoes::salvar('mercadopago', ['access_token' => 'TEST-123', 'webhook_secret' => $segredo]);
    }

    private function iniciarPagamento(Organization $org, $dono, string $plano = 'pro', string $periodo = 'mensal'): Payment
    {
        Http::fake(['api.mercadopago.com/checkout/preferences' => Http::response(['id' => 'pref-1', 'init_point' => 'https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=pref-1'])]);
        $this->actingAs($dono)->post('/assinatura/pagar', ['plano' => $plano, 'periodo' => $periodo])
            ->assertRedirect('https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=pref-1');

        return Payment::where('organization_id', $org->id)->latest('id')->firstOrFail();
    }

    private function mpPagamento(Payment $p, array $extra = []): array
    {
        return array_merge(['id' => 999, 'status' => 'approved', 'external_reference' => $p->uuid, 'transaction_amount' => (float) $p->amount, 'currency_id' => 'BRL', 'payment_type_id' => 'bank_transfer'], $extra);
    }

    public function test_sem_mercado_pago_configurado_avisa(): void
    {
        $dono = $this->usuario();
        $this->organizacao($dono);
        $this->actingAs($dono)->post('/assinatura/pagar', ['plano' => 'pro', 'periodo' => 'mensal'])->assertSessionHas('erro');
        $this->assertSame(0, Payment::count());
    }

    public function test_pagamento_aprovado_libera_o_plano_na_hora_e_e_idempotente(): void
    {
        Notification::fake();
        $this->configurarMp();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);

        $p = $this->iniciarPagamento($org, $dono);
        $this->assertSame('pendente', $p->status);
        $this->assertEquals(Planos::preco('pro', 'mensal'), (float) $p->amount);

        Http::fake(['api.mercadopago.com/v1/payments/999' => Http::response($this->mpPagamento($p))]);
        $this->postJson('/webhooks/mercadopago', ['type' => 'payment', 'data' => ['id' => '999']])->assertNoContent();

        $org->refresh();
        $this->assertSame('pro', $org->plan);
        $this->assertTrue($org->plan_expires_at->between(now()->addMonth()->subMinute(), now()->addMonth()->addMinute()));
        $this->assertTrue($org->temRecurso('temas_pro'));
        $vence = $org->plan_expires_at;
        Notification::assertSentTo($dono, PlanoAviso::class);

        /* notificação repetida não soma outro mês */
        $this->postJson('/webhooks/mercadopago', ['type' => 'payment', 'data' => ['id' => '999']])->assertNoContent();
        $this->assertEquals($vence, $org->fresh()->plan_expires_at);
        $this->assertSame('aprovado', $p->fresh()->status);
    }

    public function test_renovar_soma_ao_tempo_que_resta(): void
    {
        $this->configurarMp();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $org->update(['plan' => 'pro', 'plan_expires_at' => now()->addDays(10)]);

        $p = $this->iniciarPagamento($org, $dono, 'pro', 'anual');
        Http::fake(['api.mercadopago.com/v1/payments/999' => Http::response($this->mpPagamento($p))]);
        $this->postJson('/webhooks/mercadopago', ['type' => 'payment', 'data' => ['id' => '999']]);

        $this->assertTrue($org->fresh()->plan_expires_at->isAfter(now()->addMonths(12)->addDays(9)));
    }

    public function test_valor_diferente_nao_libera(): void
    {
        $this->configurarMp();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $p = $this->iniciarPagamento($org, $dono);

        Http::fake(['api.mercadopago.com/v1/payments/999' => Http::response($this->mpPagamento($p, ['transaction_amount' => 0.01]))]);
        $this->postJson('/webhooks/mercadopago', ['type' => 'payment', 'data' => ['id' => '999']]);

        $this->assertSame('free', $org->fresh()->plan);
        $this->assertSame('recusado', $p->fresh()->status);
    }

    public function test_webhook_com_assinatura_invalida_e_recusado(): void
    {
        $this->configurarMp('segredo-forte');
        $this->postJson('/webhooks/mercadopago', ['type' => 'payment', 'data' => ['id' => '1']], ['x-signature' => 'ts=1,v1=errado', 'x-request-id' => 'abc'])
            ->assertStatus(401);

        $ts = '1700000000';
        $assinatura = hash_hmac('sha256', "id:1;request-id:abc;ts:{$ts};", 'segredo-forte');
        Http::fake(['api.mercadopago.com/v1/payments/1' => Http::response(['id' => 1, 'status' => 'approved', 'external_reference' => 'nao-existe'])]);
        $this->postJson('/webhooks/mercadopago?data_id=1', ['type' => 'payment', 'data' => ['id' => '1']], ['x-signature' => "ts={$ts},v1={$assinatura}", 'x-request-id' => 'abc'])
            ->assertNoContent();
    }

    public function test_retorno_do_checkout_confere_na_api(): void
    {
        Notification::fake();
        $this->configurarMp();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $p = $this->iniciarPagamento($org, $dono, 'start');

        Http::fake(['api.mercadopago.com/v1/payments/555' => Http::response($this->mpPagamento($p, ['id' => 555]))]);
        $this->actingAs($dono)->get('/assinatura/retorno/'.$p->uuid.'?payment_id=555&status=approved')
            ->assertRedirect('/assinatura')->assertSessionHas('sucesso');
        $this->assertSame('start', $org->fresh()->plan);

        /* o retorno de uma organização não serve para outra */
        $outro = $this->usuario();
        $this->organizacao($outro, 'Outra');
        $this->actingAs($outro)->get('/assinatura/retorno/'.$p->uuid)->assertNotFound();
    }

    public function test_so_quem_gerencia_cobranca_pode_pagar(): void
    {
        $this->configurarMp();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $editor = $this->membro($org, 'editor');
        $this->actingAs($editor)->post('/assinatura/pagar', ['plano' => 'pro', 'periodo' => 'mensal'])->assertForbidden();
        $this->actingAs($editor)->get('/assinatura')->assertOk();
    }

    public function test_vencimento_tolerancia_lembrete_e_volta_ao_gratis(): void
    {
        Notification::fake();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);

        $org->update(['plan' => 'pro', 'plan_expires_at' => now()->subDays(2)]);
        $this->assertSame('pro', Planos::efetivo($org->fresh()), 'ainda na tolerância de 3 dias');

        $org->update(['plan_expires_at' => now()->subDays(4)]);
        $this->assertSame('free', Planos::efetivo($org->fresh()));
        $page = Page::daOrganizacao($org);
        $this->actingAs($dono)->patch('/pagina', ['title' => 'Teste', 'slug' => $page->slug, 'theme' => 'aurora', 'mode' => 'auto'])->assertSessionHasErrors('theme');

        $this->artisan('lnkify:verificar-planos')->assertSuccessful();
        $this->assertSame('free', $org->fresh()->plan);
        Notification::assertSentTo($dono, PlanoAviso::class, fn ($n) => $n->tipo === 'expirou');

        $outro = $this->usuario();
        $org2 = $this->organizacao($outro, 'Lembrete');
        $org2->update(['plan' => 'start', 'plan_expires_at' => now()->addDays(2)]);
        $this->artisan('lnkify:verificar-planos');
        Notification::assertSentTo($outro, PlanoAviso::class, fn ($n) => $n->tipo === 'vencendo');
        $this->assertNotNull($org2->fresh()->plan_reminded_at);
    }

    public function test_admin_configura_email_com_senha_criptografada_e_edita_precos(): void
    {
        Mail::fake();
        $admin = $this->usuario(['is_super_admin' => true]);
        $this->organizacao($admin, 'Admin');

        $this->actingAs($admin)->post('/admin/configuracoes/email', ['host' => 'smtp.exemplo.com', 'port' => 587, 'username' => 'u', 'password' => 'senha-secreta', 'encryption' => 'tls', 'from_address' => 'oi@lnkify.app', 'from_name' => 'LNKIFY'])
            ->assertSessionHasNoErrors();
        $bruto = json_encode(SystemSetting::find('email')->value);
        $this->assertStringNotContainsString('senha-secreta', $bruto);
        $this->assertSame('senha-secreta', Configuracoes::grupo('email')['password']);
        $this->actingAs($admin)->get('/admin/configuracoes')->assertOk()->assertInertia(fn ($p) => $p->where('email.password_definido', true)->missing('email.password'));

        $planos = collect(Planos::todos())->map(fn ($p) => ['nome' => $p['nome'], 'descricao' => $p['descricao'], 'mensal' => $p['mensal'], 'anual' => $p['anual']])->all();
        $planos['pro']['mensal'] = 24.90;
        $this->actingAs($admin)->post('/admin/configuracoes/planos', ['planos' => $planos])->assertSessionHasNoErrors();
        $this->assertEquals(24.90, Planos::preco('pro', 'mensal'));

        $cliente = $this->usuario();
        $this->organizacao($cliente, 'Cliente');
        $this->actingAs($cliente)->get('/admin/configuracoes')->assertForbidden();
    }

    public function test_campanha_respeita_descadastro(): void
    {
        Mail::fake();
        $admin = $this->usuario(['is_super_admin' => true]);
        $this->organizacao($admin, 'Admin');
        $a = $this->usuario();
        $this->organizacao($a, 'A');
        $b = $this->usuario(['marketing_opt_out_at' => now()]);
        $this->organizacao($b, 'B');

        $this->actingAs($admin)->post('/admin/campanhas', ['subject' => 'Novidades', 'body' => 'Olá, {primeiro_nome}! Temos novidades.', 'audience' => 'todos'])->assertSessionHasNoErrors();
        $c = Campaign::firstOrFail();
        $this->actingAs($admin)->post('/admin/campanhas/'.$c->id.'/enviar')->assertSessionHas('sucesso');

        Mail::assertSent(CampanhaEmail::class, fn ($m) => $m->hasTo($a->email));
        Mail::assertNotSent(CampanhaEmail::class, fn ($m) => $m->hasTo($b->email));
        $this->assertSame('enviada', $c->fresh()->status);

        $this->get('/descadastrar/'.$a->id)->assertForbidden();
        $link = URL::signedRoute('campaigns.unsubscribe', ['user' => $a->id]);
        $this->get($link)->assertOk();
        $this->post($link)->assertRedirect();
        $this->assertNotNull($a->fresh()->marketing_opt_out_at);
    }

    public function test_estatisticas_por_dia_e_figurinhas_e_novas_redes(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);

        $this->withHeader('User-Agent', 'Mozilla/5.0 (iPhone)')->get('/'.$page->slug)->assertOk();
        $this->assertSame(1, (int) DB::table('page_daily_stats')->where('page_id', $page->id)->value('views'));

        $this->actingAs($dono)->get('/pagina')->assertInertia(fn ($p) => $p->where('estatisticas', null));
        $org->update(['plan' => 'pro', 'plan_expires_at' => null]);
        $this->actingAs($dono)->get('/pagina')->assertInertia(fn ($p) => $p->has('estatisticas', 90));

        $this->actingAs($dono)->get('/figurinhas')->assertOk()->assertInertia(fn ($p) => $p->component('studio/figurinhas')->where('liberadoPro', true));

        $base = ['title' => 'Teste', 'slug' => $page->slug, 'theme' => 'lnkify', 'mode' => 'auto'];
        $this->actingAs($dono)->patch('/pagina', $base + ['socials' => ['telegram' => '@meucanal']])->assertSessionHasNoErrors();
        $this->actingAs($dono)->patch('/pagina', $base + ['socials' => ['kwai' => '@semlink']])->assertSessionHasErrors('socials.kwai');
    }
}
