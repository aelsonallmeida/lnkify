<?php

namespace Tests\Feature\Fase1;

use App\Models\AuditLog;
use App\Notifications\AvisoSistema;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SegurancaEAdminTest extends TestCase
{
    use Cenario, RefreshDatabase;

    public function test_area_master_e_restrita(): void
    {
        $u = $this->usuario();
        $this->actingAs($u)->get('/admin')->assertForbidden();
        $this->actingAs($u)->get('/admin/usuarios')->assertForbidden();
        $master = $this->usuario(['is_super_admin' => true]);
        $this->actingAs($master)->get('/admin')->assertOk()->assertInertia(fn ($p) => $p->component('admin/painel')->where('indicadores.usuarios', 2));
        $this->actingAs($master)->get('/admin/usuarios?busca='.urlencode($u->email))->assertInertia(fn ($p) => $p->has('usuarios.data', 1));
    }

    public function test_suspender_exige_justificativa_desconecta_e_bloqueia_login(): void
    {
        $master = $this->usuario(['is_super_admin' => true]);
        $alvo = $this->usuario(['email' => 'alvo@exemplo.com']);

        $this->actingAs($master)->post("/admin/usuarios/{$alvo->id}/suspender", ['motivo' => 'curto'])->assertSessionHasErrors('motivo');
        $this->actingAs($master)->post("/admin/usuarios/{$alvo->id}/suspender", ['motivo' => 'Uso indevido reportado no chamado 123'])->assertSessionHas('sucesso');
        $this->assertNotNull($alvo->fresh()->suspended_at);
        $this->assertDatabaseHas('audit_logs', ['action' => 'admin.user_suspended', 'subject_id' => $alvo->id, 'user_id' => $master->id]);

        /* já logado: é desconectado na próxima requisição */
        $this->actingAs($alvo->fresh())->get('/painel')->assertRedirect(route('login'));
        $this->assertGuest();

        /* login com a senha certa: recebe o aviso de conta suspensa */
        $this->post('/entrar', ['email' => 'alvo@exemplo.com', 'password' => 'password'])->assertSessionHasErrors(['email' => 'Sua conta está suspensa. Entre em contato com o suporte.']);
        $this->assertGuest();

        $this->actingAs($master)->post("/admin/usuarios/{$alvo->id}/reativar", ['motivo' => 'Situação esclarecida com o cliente'])->assertSessionHas('sucesso');
        $this->post('/sair');
        $this->post('/entrar', ['email' => 'alvo@exemplo.com', 'password' => 'password'])->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_master_nao_suspende_a_si_mesmo(): void
    {
        $master = $this->usuario(['is_super_admin' => true]);
        $this->actingAs($master)->post("/admin/usuarios/{$master->id}/suspender", ['motivo' => 'Teste de auto suspensão'])->assertSessionHas('erro');
        $this->assertNull($master->fresh()->suspended_at);
    }

    public function test_bloqueio_apos_tentativas_erradas_e_registro_na_auditoria(): void
    {
        $u = $this->usuario(['email' => 'alvo@exemplo.com']);
        for ($i = 0; $i < 5; $i++) {
            $this->post('/entrar', ['email' => 'alvo@exemplo.com', 'password' => 'errada'.$i])->assertSessionHasErrors('email');
        }
        $this->post('/entrar', ['email' => 'alvo@exemplo.com', 'password' => 'password'])
            ->assertSessionHasErrors(['email' => __('auth.throttle', ['seconds' => 0, 'minutes' => 1])]);
        $this->assertGuest();
        $this->assertSame(5, AuditLog::where('action', 'auth.failed')->count());
        $this->assertSame(1, AuditLog::where('action', 'auth.lockout')->count());
        $this->assertStringNotContainsString('alvo@exemplo.com', json_encode(AuditLog::where('action', 'auth.failed')->pluck('meta')));
    }

    public function test_login_registra_ultimo_acesso_e_auditoria(): void
    {
        $u = $this->usuario(['email' => 'ok@exemplo.com']);
        $this->post('/entrar', ['email' => 'ok@exemplo.com', 'password' => 'password'])->assertRedirect(route('dashboard', absolute: false));
        $this->assertNotNull($u->fresh()->last_login_at);
        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.login', 'user_id' => $u->id]);
    }

    public function test_organizacao_suspensa_bloqueia_acesso(): void
    {
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $org->forceFill(['suspended_at' => now(), 'suspended_reason' => 'teste'])->save();
        $this->actingAs($dono)->get('/painel')->assertStatus(423)->assertInertia(fn ($p) => $p->component('organizacao/suspensa'));
    }

    public function test_cabecalhos_de_seguranca(): void
    {
        $this->get('/entrar')->assertHeader('X-Content-Type-Options', 'nosniff')->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_dados_sensiveis_nao_vao_para_o_navegador(): void
    {
        $u = $this->usuario(['suspended_reason' => null]);
        $this->actingAs($u)->get('/painel')->assertInertia(fn ($p) => $p->missing('auth.user.password')->missing('auth.user.remember_token')->missing('auth.user.suspended_reason'));
    }

    public function test_notificacoes_marcar_como_lida(): void
    {
        $u = $this->usuario();
        $u->notify(new AvisoSistema('Oi', 'texto'));
        $n = $u->notifications()->first();
        $this->actingAs($u)->get('/painel')->assertInertia(fn ($p) => $p->where('notificacoes.naoLidas', 1));
        $this->actingAs($u)->post("/notificacoes/{$n->id}/lida");
        $this->assertNotNull($n->fresh()->read_at);
        $outro = $this->usuario();
        $this->actingAs($outro)->post("/notificacoes/{$n->id}/lida")->assertNotFound();
    }

    public function test_sessoes_exigem_senha_para_encerrar_outras(): void
    {
        $u = $this->usuario();
        $this->actingAs($u)->get('/conta/sessoes')->assertOk()->assertInertia(fn ($p) => $p->component('settings/sessoes'));
        $this->actingAs($u)->delete('/conta/sessoes/outras', ['password' => 'errada'])->assertSessionHasErrors('password');
        $this->actingAs($u)->delete('/conta/sessoes/outras', ['password' => 'password'])->assertSessionHas('sucesso');
    }
}
