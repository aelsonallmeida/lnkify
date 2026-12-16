<?php

namespace Tests\Feature\Fase5;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Feature\Fase1\Cenario;
use Tests\TestCase;

/** "Entrar como este cliente" (modo suporte do admin master). */
class ImpersonacaoTest extends TestCase
{
    use Cenario, RefreshDatabase;

    public function test_admin_entra_como_cliente_e_volta(): void
    {
        $admin = $this->usuario(['is_super_admin' => true]);
        $this->organizacao($admin, 'Admin');
        $cliente = $this->usuario();
        $this->organizacao($cliente, 'Cliente');

        $this->actingAs($admin)->post('/admin/usuarios/'.$cliente->id.'/entrar-como')->assertRedirect('/painel');
        $this->assertAuthenticatedAs($cliente);
        $this->get('/painel')->assertOk()->assertInertia(fn ($p) => $p->where('auth.impersonando', true)->where('auth.user.id', $cliente->id));

        /* ações sensíveis bloqueadas no modo suporte */
        $this->put('/conta/senha', ['current_password' => 'password', 'password' => 'NovaSenha123', 'password_confirmation' => 'NovaSenha123'])->assertSessionHas('erro');
        $this->delete('/conta/perfil', ['password' => 'password'])->assertSessionHas('erro');
        $this->assertNotNull($cliente->fresh());
        $this->get('/admin')->assertForbidden();

        $this->post('/voltar-ao-admin')->assertRedirect('/admin/usuarios');
        $this->assertAuthenticatedAs($admin);
        $this->assertTrue(AuditLog::where('action', 'admin.impersonate_start')->exists());
        $this->assertTrue(AuditLog::where('action', 'admin.impersonate_stop')->exists());
        $this->assertFalse(AuditLog::where('action', 'auth.login')->where('user_id', $cliente->id)->exists());
    }

    public function test_regras(): void
    {
        $admin = $this->usuario(['is_super_admin' => true]);
        $this->organizacao($admin, 'Admin');
        $outroAdmin = $this->usuario(['is_super_admin' => true]);
        $cliente = $this->usuario();
        $this->organizacao($cliente, 'Cliente');

        $this->actingAs($admin)->post('/admin/usuarios/'.$outroAdmin->id.'/entrar-como')->assertSessionHas('erro');
        $this->assertAuthenticatedAs($admin);
        $this->actingAs($cliente)->post('/admin/usuarios/'.$admin->id.'/entrar-como')->assertForbidden();
        $this->actingAs($cliente)->post('/voltar-ao-admin')->assertForbidden();
    }

    public function test_admin_confirma_email(): void
    {
        $admin = $this->usuario(['is_super_admin' => true]);
        $this->organizacao($admin, 'Admin');
        $cliente = $this->usuario(['email_verified_at' => null]);
        $this->actingAs($admin)->post('/admin/usuarios/'.$cliente->id.'/confirmar-email')->assertSessionHas('sucesso');
        $this->assertTrue($cliente->fresh()->hasVerifiedEmail());
    }
}
