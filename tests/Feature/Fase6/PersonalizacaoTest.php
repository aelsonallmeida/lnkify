<?php

namespace Tests\Feature\Fase6;

use App\Models\BusinessCard;
use App\Models\Page;
use App\Support\Personalizacao;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Fase1\Cenario;
use Tests\TestCase;

/** Identidade da marca e personalização completa (página e cartão). */
class PersonalizacaoTest extends TestCase
{
    use Cenario, RefreshDatabase;

    public function test_sanitizador_so_aceita_valores_seguros(): void
    {
        $r = Personalizacao::pagina([
            'layout' => 'hero', 'fonte' => 'elegante', 'texto' => '#ABCDEF', 'botao_fundo' => 'red; background:url(x)',
            'fundo_angulo' => 999, 'escurecer' => -5, 'efeito' => '<script>', 'logo' => '1', 'extra' => 'x',
        ]);
        $this->assertSame(['layout' => 'hero', 'fonte' => 'elegante', 'texto' => '#abcdef', 'fundo_angulo' => 360, 'escurecer' => 0, 'logo' => true], $r);
        $this->assertNull(Personalizacao::pagina([]));
        $this->assertEquals(['nome' => 'Loja', 'primaria' => '#112233'], Personalizacao::marca(['nome' => '<b>Loja</b>', 'primaria' => '#112233', 'fundo' => 'azul']));
    }

    public function test_personalizar_pagina_exige_plano_e_e_ignorada_se_vencer(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);
        $base = ['title' => 'Loja', 'slug' => $page->slug, 'theme' => 'lnkify', 'mode' => 'auto'];
        $custom = ['layout' => 'capa', 'fundo_tipo' => 'cor', 'fundo_cor1' => '#112233', 'botao_fundo' => '#ff0000'];

        $this->actingAs($dono)->patch('/pagina', $base + ['custom' => $custom])->assertSessionHasErrors('custom');
        $org->update(['plan' => 'start', 'plan_expires_at' => now()->addMonth()]);
        $this->actingAs($dono)->patch('/pagina', $base + ['custom' => $custom])->assertSessionHasNoErrors();
        $this->assertSame('#ff0000', $page->fresh()->custom['botao_fundo']);
        $this->get('/'.$page->slug)->assertInertia(fn ($p) => $p->where('pagina.custom.botao_fundo', '#ff0000'));

        $org->update(['plan_expires_at' => now()->subDays(10)]);
        $this->get('/'.$page->slug)->assertInertia(fn ($p) => $p->where('pagina.custom', null));
    }

    public function test_identidade_da_marca_e_imagem_de_fundo(): void
    {
        Storage::fake('local');
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);

        $this->actingAs($dono)->get('/identidade')->assertOk();
        $this->actingAs($dono)->patch('/identidade', ['marca' => ['nome' => 'Doce Mel', 'primaria' => '#be185d', 'fonte_titulo' => 'elegante']])->assertSessionHasNoErrors();
        $this->assertSame('#be185d', $org->fresh()->brand['primaria']);
        $this->actingAs($dono)->post('/identidade/logo', ['logo' => UploadedFile::fake()->image('logo.png', 300, 100)])->assertSessionHasNoErrors();
        $this->get('/marca/'.$org->id.'/logo')->assertOk();

        $this->actingAs($dono)->post('/pagina/fundo', ['fundo' => UploadedFile::fake()->image('f.jpg', 800, 1200)])->assertSessionHas('erro');
        $org->update(['plan' => 'pro', 'plan_expires_at' => null]);
        $this->actingAs($dono)->post('/pagina/fundo', ['fundo' => UploadedFile::fake()->image('f.jpg', 800, 1200)])->assertSessionHasNoErrors();
        $this->get('/'.$page->slug.'/fundo')->assertOk();
    }

    public function test_personalizar_cartao(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $c = BusinessCard::principal($org);
        $dados = ['slug' => $c->slug, 'name' => 'Loja', 'template' => 'executivo', 'mode' => 'auto', 'custom' => ['capa1' => '#be185d', 'layout' => 'centro', 'logo' => true]];

        $this->actingAs($dono)->patch('/cartao/'.$c->id, $dados)->assertSessionHasErrors('custom');
        $org->update(['plan' => 'start', 'plan_expires_at' => now()->addMonth()]);
        $this->actingAs($dono)->patch('/cartao/'.$c->id, $dados)->assertSessionHasNoErrors();
        $this->assertSame('centro', $c->fresh()->custom['layout']);
        $this->get('/c/'.$c->slug)->assertInertia(fn ($p) => $p->where('cartao.custom.capa1', '#be185d'));
    }
}
