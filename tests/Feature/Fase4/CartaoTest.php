<?php

namespace Tests\Feature\Fase4;

use App\Models\BusinessCard;
use App\Models\CardLead;
use App\Models\Page;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Fase1\Cenario;
use Tests\TestCase;

/** Cartão de visitas virtual: editor, app instalável, vCard, troca de contato e planos. */
class CartaoTest extends TestCase
{
    use Cenario, RefreshDatabase;

    private function dados(BusinessCard $c, array $extra = []): array
    {
        return array_merge([
            'slug' => $c->slug, 'name' => 'Marina Costa', 'role' => 'Fotógrafa', 'company' => 'Estúdio M', 'about' => 'Oi!',
            'phone' => '(11) 3333-4444', 'whatsapp' => '(11) 91234-5678', 'email' => 'marina@ex.com', 'website' => 'marina.com.br',
            'address' => 'Av. Paulista, 1000, São Paulo', 'pix' => 'marina@ex.com', 'socials' => ['instagram' => '@marina'],
            'template' => 'executivo', 'mode' => 'auto', 'lead_form' => true, 'show_on_page' => true, 'published' => true,
        ], $extra);
    }

    public function test_cartao_nasce_com_os_dados_da_pagina_e_e_editado(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);
        $page->update(['title' => 'Marina Costa', 'subtitle' => 'Fotógrafa']);

        $this->actingAs($dono)->get('/cartao')->assertOk()->assertInertia(fn ($p) => $p->component('studio/cartao')->where('cartao.name', 'Marina Costa')->where('cartao.role', 'Fotógrafa'));
        $c = BusinessCard::withoutGlobalScopes()->firstOrFail();

        $this->actingAs($dono)->patch('/cartao/'.$c->id, $this->dados($c))->assertSessionHasNoErrors();
        $this->assertSame('Estúdio M', $c->fresh()->company);

        $this->actingAs($dono)->patch('/cartao/'.$c->id, $this->dados($c, ['whatsapp' => '123']))->assertSessionHasErrors('whatsapp');
        $this->actingAs($dono)->patch('/cartao/'.$c->id, $this->dados($c, ['website' => 'javascript:alert(1)']))->assertSessionHasErrors('website');
    }

    public function test_modelo_pro_exige_plano_e_cai_para_gratis_se_vencer(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $c = BusinessCard::principal($org);

        $this->actingAs($dono)->patch('/cartao/'.$c->id, $this->dados($c, ['template' => 'luxo']))->assertSessionHasErrors('template');
        $org->update(['plan' => 'start', 'plan_expires_at' => now()->addMonth()]);
        $this->actingAs($dono)->patch('/cartao/'.$c->id, $this->dados($c, ['template' => 'luxo']))->assertSessionHasNoErrors();

        $org->update(['plan_expires_at' => now()->subDays(10)]);
        $this->get('/c/'.$c->slug)->assertOk()->assertInertia(fn ($p) => $p->component('cartao-publico')->where('modelo.chave', 'executivo'));
    }

    public function test_cartao_publico_e_instalavel(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $c = BusinessCard::principal($org);

        $this->withHeader('User-Agent', 'Mozilla/5.0 (iPhone)')->get('/c/'.$c->slug)->assertOk()
            ->assertSee('/c/'.$c->slug.'/manifest.webmanifest', false)
            ->assertSee('apple-mobile-web-app-capable', false);
        $this->assertSame(1, $c->fresh()->views);

        $m = $this->get('/c/'.$c->slug.'/manifest.webmanifest')->assertOk()->json();
        $this->assertSame('standalone', $m['display']);
        $this->assertSame('/c/'.$c->slug, $m['scope']);
        $this->assertCount(3, $m['icons']);

        $this->get('/c/'.$c->slug.'/sw.js')->assertOk()->assertHeader('Service-Worker-Allowed', '/c/'.$c->slug);
        $this->get('/c/'.$c->slug.'/icone-192.png')->assertOk();
        $this->postJson('/c/'.$c->slug.'/evento', ['tipo' => 'install'])->assertNoContent();
        $this->assertSame(1, $c->fresh()->installs);
    }

    public function test_salvar_contato_gera_vcard(): void
    {
        Storage::fake('local');
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $c = BusinessCard::principal($org);
        $this->actingAs($dono)->patch('/cartao/'.$c->id, $this->dados($c));
        $this->actingAs($dono)->post('/cartao/'.$c->id.'/imagem/foto', ['arquivo' => UploadedFile::fake()->image('eu.jpg', 400, 400)])->assertSessionHasNoErrors();

        $r = $this->withHeader('User-Agent', 'Mozilla/5.0 (Android)')->get('/c/'.$c->slug.'/contato.vcf')->assertOk();
        $this->assertStringContainsString('text/vcard', $r->headers->get('Content-Type'));
        $vcf = $r->getContent();
        $this->assertStringContainsString('BEGIN:VCARD', $vcf);
        $this->assertStringContainsString('FN:Marina Costa', $vcf);
        $this->assertStringContainsString('TEL;TYPE=CELL:+5511912345678', $vcf);
        $this->assertStringContainsString('ORG:Estúdio M', $vcf);
        $this->assertStringContainsString('PHOTO;ENCODING=b;TYPE=JPEG:', $vcf);
        $this->assertSame(1, $c->fresh()->saves);
    }

    public function test_troca_de_contato_com_consentimento(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $c = BusinessCard::principal($org);

        $this->post('/c/'.$c->slug.'/contato', ['name' => 'João', 'phone' => '11988887777'])->assertSessionHasErrors('consent');
        $this->post('/c/'.$c->slug.'/contato', ['name' => 'João', 'consent' => '1'])->assertSessionHasErrors('phone');
        $this->post('/c/'.$c->slug.'/contato', ['name' => 'João', 'phone' => '11988887777', 'consent' => '1'])->assertSessionHasNoErrors();
        $this->post('/c/'.$c->slug.'/contato', ['name' => 'Robô', 'phone' => '11988887777', 'consent' => '1', 'site' => 'spam']);
        $this->assertSame(1, CardLead::withoutGlobalScopes()->count());
        $this->assertCount(1, $dono->fresh()->notifications);

        $csv = $this->actingAs($dono)->get('/cartao/'.$c->id.'/contatos.csv')->assertOk()->streamedContent();
        $this->assertStringContainsString('João', $csv);
    }

    public function test_isolamento_e_limite_de_cartoes(): void
    {
        $a = $this->usuario();
        $orgA = $this->organizacao($a, 'Alfa');
        $b = $this->usuario();
        $orgB = $this->organizacao($b, 'Beta');
        $cb = BusinessCard::principal($orgB);
        BusinessCard::principal($orgA);

        $this->actingAs($a)->patch('/cartao/'.$cb->id, $this->dados($cb))->assertNotFound();
        $this->actingAs($a)->get('/cartao/'.$cb->id.'/contatos.csv')->assertNotFound();

        $this->actingAs($a)->post('/cartao', ['name' => 'Vendedor'])->assertSessionHas('erro');
        $orgA->update(['plan' => 'loja', 'plan_expires_at' => null]);
        $this->actingAs($a)->post('/cartao', ['name' => 'Vendedor'])->assertRedirect();
        $this->assertSame(2, BusinessCard::withoutGlobalScopes()->where('organization_id', $orgA->id)->count());
    }

    public function test_cartao_fora_do_ar_some_e_aparece_na_pagina_de_links(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);
        $c = BusinessCard::principal($org);

        $this->get('/'.$page->slug)->assertInertia(fn ($p) => $p->where('cartao.url', url('c/'.$c->slug)));
        $c->update(['published' => false]);
        $this->get('/c/'.$c->slug)->assertNotFound();
        $this->get('/'.$page->slug)->assertInertia(fn ($p) => $p->where('cartao', null));
    }
}
