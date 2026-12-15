<?php

namespace Tests\Feature\Fase1;

use App\Models\Invitation;
use App\Support\Tenancy;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

/** Um cliente nunca enxerga nem altera dados de outro. */
class IsolamentoEPermissoesTest extends TestCase
{
    use Cenario, RefreshDatabase;

    public function test_nao_acessa_vinculos_de_outra_organizacao_trocando_o_id(): void
    {
        $donoA = $this->usuario();
        $orgA = $this->organizacao($donoA, 'A');
        $donoB = $this->usuario();
        $orgB = $this->organizacao($donoB, 'B');
        $editorB = $this->membro($orgB, 'editor');

        $this->actingAs($donoA)->patch('/equipe/'.$this->vinculo($orgB, $editorB)->id, ['role' => 'viewer'])->assertNotFound();
        $this->actingAs($donoA)->delete('/equipe/'.$this->vinculo($orgB, $editorB)->id)->assertNotFound();
        $this->assertSame('editor', $editorB->roleIn($orgB)->slug);
        $this->assertTrue($editorB->belongsToOrganization($orgB));
    }

    public function test_nao_troca_para_organizacao_da_qual_nao_participa(): void
    {
        $a = $this->usuario();
        $this->organizacao($a, 'A');
        $b = $this->usuario();
        $orgB = $this->organizacao($b, 'B');
        $this->actingAs($a)->post("/organizacoes/{$orgB->id}/entrar")->assertForbidden();
        $this->assertNotSame($orgB->id, $a->fresh()->current_organization_id);
    }

    public function test_convites_ficam_isolados_por_organizacao(): void
    {
        Notification::fake();
        $a = $this->usuario();
        $orgA = $this->organizacao($a, 'A');
        $b = $this->usuario();
        $orgB = $this->organizacao($b, 'B');
        $this->actingAs($b)->post('/equipe/convites', ['email' => 'novo@exemplo.com', 'role' => 'editor'])->assertSessionHas('sucesso');
        $conviteB = Invitation::withoutGlobalScope('organization')->where('organization_id', $orgB->id)->firstOrFail();

        $this->actingAs($a)->delete("/equipe/convites/{$conviteB->id}")->assertNotFound();
        $this->assertTrue($conviteB->fresh()->isPending());

        app(Tenancy::class)->set($orgA);
        $this->assertSame(0, Invitation::count(), 'o escopo global deve esconder convites de outra organização');
        app(Tenancy::class)->set($orgB);
        $this->assertSame(1, Invitation::count());
    }

    public function test_auditoria_mostra_so_a_propria_organizacao(): void
    {
        $a = $this->usuario(['name' => 'Ana']);
        $this->organizacao($a, 'A');
        $b = $this->usuario(['name' => 'Bruno']);
        $orgB = $this->organizacao($b, 'B');
        $this->actingAs($b)->patch('/organizacao', ['name' => 'B renomeada']);
        $this->actingAs($a)->get('/auditoria')->assertOk()
            ->assertInertia(fn ($p) => $p->where('logs.data', fn ($logs) => collect($logs)->every(fn ($l) => ($l['quem']['name'] ?? null) !== 'Bruno')));
    }

    public function test_papeis_limitam_as_acoes(): void
    {
        Notification::fake();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $leitor = $this->membro($org, 'viewer');
        $editor = $this->membro($org, 'editor');
        $admin = $this->membro($org, 'admin');

        $this->actingAs($leitor)->get('/equipe')->assertOk();
        $this->actingAs($leitor)->post('/equipe/convites', ['email' => 'z@exemplo.com', 'role' => 'viewer'])->assertForbidden();
        $this->actingAs($editor)->get('/auditoria')->assertForbidden();
        $this->actingAs($editor)->patch('/organizacao', ['name' => 'Hackeada'])->assertForbidden();
        $this->actingAs($admin)->get('/auditoria')->assertOk();

        /* admin não mexe no dono nem promove alguém ao próprio nível */
        $this->actingAs($admin)->delete('/equipe/'.$this->vinculo($org, $dono)->id)->assertSessionHas('erro');
        $this->actingAs($admin)->patch('/equipe/'.$this->vinculo($org, $editor)->id, ['role' => 'admin'])->assertSessionHas('erro');
        $this->actingAs($admin)->patch('/equipe/'.$this->vinculo($org, $editor)->id, ['role' => 'viewer'])->assertSessionHas('sucesso');
        $this->assertSame('viewer', $editor->roleIn($org)->slug);
        $this->actingAs($admin)->patch('/equipe/'.$this->vinculo($org, $editor)->id, ['role' => 'owner'])->assertSessionHasErrors('role');
        $this->assertTrue($dono->belongsToOrganization($org));
    }

    public function test_remocao_de_membro_corta_acesso_e_notifica(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $editor = $this->membro($org, 'editor');
        $this->actingAs($dono)->delete('/equipe/'.$this->vinculo($org, $editor)->id)->assertSessionHas('sucesso');
        $this->assertFalse($editor->belongsToOrganization($org));
        $this->assertSame(1, $editor->notifications()->count());
        $this->actingAs($editor->fresh())->get('/painel')->assertOk();   // cai no próprio espaço, nunca na organização removida
        $this->assertNotSame($org->id, $editor->fresh()->current_organization_id);
    }

    public function test_dono_nao_pode_sair_e_membro_pode(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $editor = $this->membro($org, 'editor');
        $this->actingAs($dono)->post('/organizacao/sair')->assertSessionHas('erro');
        $this->actingAs($editor)->post('/organizacao/sair')->assertRedirect(route('dashboard'));
        $this->assertFalse($editor->belongsToOrganization($org));
    }

    public function test_espaco_pessoal_nao_aceita_convites(): void
    {
        $u = $this->usuario();
        $this->actingAs($u)->get('/painel');
        $this->actingAs($u)->post('/equipe/convites', ['email' => 'a@exemplo.com', 'role' => 'editor'])->assertSessionHas('erro');
    }
}
