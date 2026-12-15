<?php

namespace Tests\Feature\Fase2;

use App\Models\Page;
use App\Models\PageLink;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Fase1\Cenario;
use Tests\TestCase;

/** Lnkify Page: editor, temas por plano, página pública e isolamento entre clientes. */
class PaginaTest extends TestCase
{
    use Cenario, RefreshDatabase;

    private function dados(Page $p, array $extra = []): array
    {
        return array_merge([
            'title' => $p->title, 'subtitle' => null, 'bio' => 'Oi', 'slug' => $p->slug,
            'theme' => 'lnkify', 'mode' => 'auto', 'socials' => [],
        ], $extra);
    }

    private function botao(array $extra = []): array
    {
        return array_merge(['type' => 'link', 'label' => 'Meu site', 'value' => 'meusite.com.br', 'highlight' => false, 'active' => true], $extra);
    }

    public function test_cadastro_cria_a_pagina_com_o_endereco_reservado(): void
    {
        $this->get('/criar-conta?endereco=joana-doces')->assertOk();
        $this->post('/criar-conta', ['name' => 'Joana Silva', 'email' => 'joana@ex.com', 'password' => 'SenhaForte123', 'password_confirmation' => 'SenhaForte123']);

        $page = Page::withoutGlobalScopes()->where('slug', 'joana-doces')->first();
        $this->assertNotNull($page);
        $this->assertSame('Joana Silva', $page->title);
    }

    public function test_editor_abre_e_salva_a_pagina(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $this->actingAs($dono)->get('/pagina')->assertOk()->assertInertia(fn ($p) => $p->component('studio/pagina')->has('temas', count(config('temas.lista'))));

        $page = Page::withoutGlobalScopes()->where('organization_id', $org->id)->firstOrFail();
        $this->actingAs($dono)->patch('/pagina', $this->dados($page, ['title' => 'Aurora Studio', 'slug' => 'aurora-studio', 'mode' => 'escuro', 'socials' => ['instagram' => '@aurora']]))
            ->assertSessionHasNoErrors();

        $page->refresh();
        $this->assertSame(['aurora-studio', 'escuro', ['instagram' => '@aurora']], [$page->slug, $page->mode, $page->socials]);
    }

    public function test_tema_pro_exige_plano_pago(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);

        $this->actingAs($dono)->patch('/pagina', $this->dados($page, ['theme' => 'aurora']))->assertSessionHasErrors('theme');
        $this->assertSame('lnkify', $page->fresh()->theme);

        $org->update(['plan' => 'pro']);
        $this->actingAs($dono)->patch('/pagina', $this->dados($page, ['theme' => 'aurora']))->assertSessionHasNoErrors();
        $this->assertSame('aurora', $page->fresh()->theme);

        /* se o plano cair, a página pública volta para um tema gratuito */
        $org->update(['plan' => 'free']);
        $this->get('/'.$page->slug)->assertOk()->assertInertia(fn ($p) => $p->where('tema.chave', 'lnkify'));
    }

    public function test_enderecos_reservados_ou_ocupados_sao_recusados(): void
    {
        $a = $this->usuario();
        $pa = Page::daOrganizacao($this->organizacao($a, 'Alfa'));
        $b = $this->usuario();
        $pb = Page::daOrganizacao($this->organizacao($b, 'Beta'));

        $this->actingAs($a)->patch('/pagina', $this->dados($pa, ['slug' => 'painel']))->assertSessionHasErrors('slug');
        $this->actingAs($a)->patch('/pagina', $this->dados($pa, ['slug' => $pb->slug]))->assertSessionHasErrors('slug');
        $this->actingAs($a)->patch('/pagina', $this->dados($pa, ['slug' => 'Maiúscula!']))->assertSessionHasErrors('slug');
    }

    public function test_botoes_validam_destino_e_montam_url(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        Page::daOrganizacao($org);

        $this->actingAs($dono)->post('/pagina/botoes', $this->botao(['value' => 'javascript:alert(1)']))->assertSessionHasErrors('value');
        $this->actingAs($dono)->post('/pagina/botoes', $this->botao(['type' => 'whatsapp', 'label' => 'Zap', 'value' => '(11) 91234-5678']))->assertSessionHasNoErrors();
        $this->actingAs($dono)->post('/pagina/botoes', $this->botao(['value' => 'instagram.com/aurora']))->assertSessionHasNoErrors();

        $links = PageLink::withoutGlobalScopes()->orderBy('position')->get();
        $this->assertSame('https://wa.me/5511912345678', $links[0]->url);
        $this->assertSame('whatsapp', $links[0]->icon);
        $this->assertSame('https://instagram.com/aurora', $links[1]->url);
        $this->assertSame('instagram', $links[1]->icon);
    }

    public function test_nao_mexe_em_botoes_de_outra_organizacao(): void
    {
        $a = $this->usuario();
        $this->organizacao($a, 'A');
        $b = $this->usuario();
        $orgB = $this->organizacao($b, 'B');
        $pb = Page::daOrganizacao($orgB);
        $link = new PageLink(['type' => 'link', 'label' => 'B', 'value' => 'b.com', 'url' => 'https://b.com', 'icon' => 'site']);
        $link->organization_id = $orgB->id;
        $link->page_id = $pb->id;
        $link->save();

        $this->actingAs($a)->patch('/pagina/botoes/'.$link->id, $this->botao())->assertNotFound();
        $this->actingAs($a)->delete('/pagina/botoes/'.$link->id)->assertNotFound();
        $this->actingAs($a)->post('/pagina/botoes/ordem', ['ordem' => [$link->id]])->assertForbidden();
        $this->assertSame('B', $link->fresh()->label);
    }

    public function test_leitor_ve_mas_nao_edita(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);
        $leitor = $this->membro($org, 'viewer');

        $this->actingAs($leitor)->get('/pagina')->assertOk();
        $this->actingAs($leitor)->patch('/pagina', $this->dados($page, ['title' => 'Hack']))->assertForbidden();
        $this->actingAs($leitor)->post('/pagina/botoes', $this->botao())->assertForbidden();
    }

    public function test_pagina_publica_conta_visitas_e_cliques(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);
        $this->actingAs($dono)->post('/pagina/botoes', $this->botao());
        $this->actingAs($dono)->post('/pagina/botoes', $this->botao(['label' => 'Oculto', 'active' => false]));
        auth()->logout();

        $this->withHeader('User-Agent', 'Mozilla/5.0 (iPhone)')->get('/'.$page->slug)
            ->assertOk()
            ->assertSee('og:title', false)
            ->assertInertia(fn ($p) => $p->component('pagina-publica')->has('botoes', 1));
        $this->assertSame(1, $page->fresh()->views);

        $link = PageLink::withoutGlobalScopes()->where('label', 'Meu site')->first();
        $this->withHeader('User-Agent', 'Mozilla/5.0 (iPhone)')->get('/l/'.$link->id)->assertRedirect('https://meusite.com.br');
        $this->assertSame(1, $link->fresh()->clicks);

        $oculto = PageLink::withoutGlobalScopes()->where('label', 'Oculto')->first();
        $this->get('/l/'.$oculto->id)->assertNotFound();
    }

    public function test_pagina_fora_do_ar_ou_organizacao_suspensa_some(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);

        $page->update(['published' => false]);
        $this->get('/'.$page->slug)->assertNotFound();

        $page->update(['published' => true]);
        $org->forceFill(['suspended_at' => now()])->save();
        $this->get('/'.$page->slug)->assertNotFound();
        $this->get('/nao-existe-mesmo')->assertNotFound();
    }

    public function test_foto_da_pagina(): void
    {
        Storage::fake('local');
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);

        $this->actingAs($dono)->post('/pagina/foto', ['avatar' => UploadedFile::fake()->create('virus.php', 10, 'application/x-php')])->assertSessionHasErrors('avatar');
        $this->actingAs($dono)->post('/pagina/foto', ['avatar' => UploadedFile::fake()->image('eu.jpg', 400, 400)])->assertSessionHasNoErrors();

        $page->refresh();
        Storage::disk('local')->assertExists($page->avatar_path);
        $this->get('/'.$page->slug.'/foto')->assertOk();
    }

    public function test_admin_muda_o_plano(): void
    {
        $admin = $this->usuario(['is_super_admin' => true]);
        $this->organizacao($admin, 'Admin');
        $cliente = $this->usuario();
        $org = $this->organizacao($cliente, 'Cliente');

        $this->actingAs($cliente)->post('/admin/organizacoes/'.$org->id.'/plano', ['plano' => 'pro'])->assertForbidden();
        $this->actingAs($admin)->get('/admin/organizacoes')->assertOk();
        $this->actingAs($admin)->post('/admin/organizacoes/'.$org->id.'/plano', ['plano' => 'pro'])->assertSessionHasNoErrors();
        $this->assertSame('pro', $org->fresh()->plan);
    }
}
