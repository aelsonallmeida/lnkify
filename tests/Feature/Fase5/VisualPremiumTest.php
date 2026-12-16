<?php

namespace Tests\Feature\Fase5;

use App\Models\Page;
use App\Models\PageLink;
use App\Support\Planos;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Feature\Fase1\Cenario;
use Tests\TestCase;

/** Visual premium: capa, cor própria, imagem nos botões e liberação total para o admin master. */
class VisualPremiumTest extends TestCase
{
    use Cenario, RefreshDatabase;

    private function base(Page $p, array $extra = []): array
    {
        return array_merge(['title' => 'Teste', 'slug' => $p->slug, 'theme' => 'lnkify', 'mode' => 'auto'], $extra);
    }

    public function test_cor_propria_e_imagem_no_botao_sao_pagas(): void
    {
        Storage::fake('local');
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $page = Page::daOrganizacao($org);
        $this->actingAs($dono)->post('/pagina/botoes', ['type' => 'link', 'label' => 'Site', 'value' => 'site.com.br']);
        $link = PageLink::withoutGlobalScopes()->firstOrFail();

        $this->actingAs($dono)->patch('/pagina', $this->base($page, ['accent' => '#e11d48']))->assertSessionHasErrors('accent');
        $this->actingAs($dono)->post('/pagina/botoes/'.$link->id.'/imagem', ['imagem' => UploadedFile::fake()->image('a.jpg', 400, 300)])->assertSessionHas('erro');

        $org->update(['plan' => 'start', 'plan_expires_at' => now()->addMonth()]);
        $this->actingAs($dono)->patch('/pagina', $this->base($page, ['accent' => '#E11D48', 'theme' => 'brutal']))->assertSessionHasNoErrors();
        $this->assertSame('#e11d48', $page->fresh()->accent);
        $this->actingAs($dono)->post('/pagina/botoes/'.$link->id.'/imagem', ['imagem' => UploadedFile::fake()->image('a.jpg', 400, 300)])->assertSessionHasNoErrors();
        $this->assertNotNull($link->fresh()->image_path);
        $this->get('/l/'.$link->id.'/imagem')->assertOk();

        $this->actingAs($dono)->patch('/pagina', $this->base($page, ['accent' => 'red']))->assertSessionHasErrors('accent');
    }

    public function test_foto_de_capa(): void
    {
        Storage::fake('local');
        $dono = $this->usuario();
        $page = Page::daOrganizacao($this->organizacao($dono));
        $this->actingAs($dono)->post('/pagina/capa', ['capa' => UploadedFile::fake()->image('c.jpg', 1200, 500)])->assertSessionHasNoErrors();
        $this->get('/'.$page->slug.'/capa')->assertOk();
        $this->get('/'.$page->slug)->assertInertia(fn ($p) => $p->whereNot('pagina.capa', null));
    }

    public function test_admin_master_tem_tudo_liberado(): void
    {
        $admin = $this->usuario(['is_super_admin' => true]);
        $org = $this->organizacao($admin, 'Admin');
        $this->assertSame('loja', Planos::efetivo($org));
        $this->assertTrue($org->temRecurso('temas_pro'));
    }
}
