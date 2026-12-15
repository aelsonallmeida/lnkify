<?php

namespace Tests\Feature\Fase1;

use App\Models\AuditLog;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class CadastroEOrganizacaoTest extends TestCase
{
    use Cenario, RefreshDatabase;

    public function test_cadastro_cria_espaco_pessoal_como_proprietario_e_envia_confirmacao(): void
    {
        Notification::fake();
        $this->post('/criar-conta', ['name' => 'Mariana Silva', 'email' => 'mariana@exemplo.com', 'password' => 'SenhaForte123', 'password_confirmation' => 'SenhaForte123'])
            ->assertRedirect(route('dashboard', absolute: false));

        $u = User::where('email', 'mariana@exemplo.com')->firstOrFail();
        $org = $u->currentOrganization;
        $this->assertTrue($org->personal);
        $this->assertSame('Espaço de Mariana', $org->name);
        $this->assertSame('owner', $u->roleIn($org)->slug);
        Notification::assertSentTo($u, VerifyEmail::class);
        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.registered', 'user_id' => $u->id, 'organization_id' => $org->id]);
    }

    public function test_senha_fraca_e_recusada(): void
    {
        $this->post('/criar-conta', ['name' => 'X', 'email' => 'x@exemplo.com', 'password' => 'abcdefgh', 'password_confirmation' => 'abcdefgh'])
            ->assertSessionHasErrors('password');
        $this->assertGuest();
    }

    public function test_email_nao_confirmado_nao_acessa_o_painel(): void
    {
        $u = $this->usuario(['email_verified_at' => null]);
        $this->actingAs($u)->get('/painel')->assertRedirect(route('verification.notice'));
    }

    public function test_painel_mostra_dados_reais_da_organizacao(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $this->membro($org, 'editor');
        $this->actingAs($dono)->get('/painel')->assertOk()
            ->assertInertia(fn ($p) => $p->component('painel')->where('resumo.membros', 2)->where('resumo.papel', 'Proprietário')->has('passos', 5));
    }

    public function test_criar_e_trocar_de_organizacao(): void
    {
        $u = $this->usuario();
        $this->actingAs($u)->post('/organizacoes', ['name' => 'Barbearia Central'])->assertRedirect(route('dashboard'));
        $nova = Organization::where('name', 'Barbearia Central')->firstOrFail();
        $this->assertSame($nova->id, $u->fresh()->current_organization_id);
        $this->assertSame('barbearia-central', $nova->slug);

        $pessoal = $u->organizations()->where('personal', true)->firstOrFail();
        $this->actingAs($u)->post("/organizacoes/{$pessoal->id}/entrar")->assertRedirect(route('dashboard'));
        $this->assertSame($pessoal->id, $u->fresh()->current_organization_id);
        $this->assertTrue(AuditLog::where('action', 'organization.switched')->exists());
    }

    public function test_limite_de_organizacoes_proprias(): void
    {
        $u = $this->usuario();
        $this->actingAs($u)->get('/painel');                  // cria o espaço pessoal (1)
        $this->actingAs($u)->post('/organizacoes', ['name' => 'Dois']);
        $this->actingAs($u)->post('/organizacoes', ['name' => 'Três']);
        $this->actingAs($u)->post('/organizacoes', ['name' => 'Quatro'])->assertSessionHas('erro');
        $this->assertDatabaseMissing('organizations', ['name' => 'Quatro']);
    }

    public function test_excluir_conta_apaga_espacos_proprios_e_registra_auditoria(): void
    {
        $u = $this->usuario();
        $org = $this->organizacao($u, 'Só minha');
        $this->actingAs($u)->delete('/conta/perfil', ['password' => 'password'])->assertRedirect('/');
        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['id' => $u->id]);
        $this->assertDatabaseMissing('organizations', ['id' => $org->id]);
        $this->assertDatabaseHas('audit_logs', ['action' => 'account.deleted', 'organization_id' => null]);
    }

    public function test_nao_exclui_conta_de_dono_com_equipe(): void
    {
        $u = $this->usuario();
        $org = $this->organizacao($u);
        $this->membro($org, 'editor');
        $this->actingAs($u)->delete('/conta/perfil', ['password' => 'password'])->assertSessionHas('erro');
        $this->assertDatabaseHas('users', ['id' => $u->id]);
    }
}
