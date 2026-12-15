<?php

namespace Tests\Feature\Fase1;

use App\Models\Invitation;
use App\Notifications\ConviteOrganizacao;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ConviteTest extends TestCase
{
    use Cenario, RefreshDatabase;

    private function convidar(string $email = 'carla@exemplo.com', string $papel = 'editor'): array
    {
        Notification::fake();
        $dono = $this->usuario(['name' => 'Dono']);
        $org = $this->organizacao($dono, 'Loja Fashion');
        $this->actingAs($dono)->post('/equipe/convites', ['email' => $email, 'role' => $papel])->assertSessionHas('sucesso');
        $token = null;
        Notification::assertSentTo(new AnonymousNotifiable, ConviteOrganizacao::class, function ($n, $canais, $notificavel) use (&$token, $email) {
            $token = $n->token;

            return $notificavel->routes['mail'] === $email;
        });

        return [$dono, $org, $token];
    }

    public function test_token_fica_guardado_so_como_hash(): void
    {
        [, , $token] = $this->convidar();
        $this->assertDatabaseMissing('invitations', ['token_hash' => $token]);
        $this->assertDatabaseHas('invitations', ['token_hash' => Invitation::hashToken($token)]);
    }

    public function test_aceitar_com_o_email_convidado(): void
    {
        [, $org, $token] = $this->convidar();
        $this->get("/convite/{$token}")->assertOk()->assertInertia(fn ($p) => $p->component('convite')->where('convite.organizacao', 'Loja Fashion')->where('existeConta', false));

        $carla = $this->usuario(['email' => 'carla@exemplo.com', 'email_verified_at' => null]);
        $this->actingAs($carla)->post("/convite/{$token}")->assertRedirect(route('dashboard'));
        $this->assertSame('editor', $carla->roleIn($org)->slug);
        $this->assertSame($org->id, $carla->fresh()->current_organization_id);
        $this->assertNotNull($carla->fresh()->email_verified_at, 'o convite chegou no e-mail: ele fica confirmado');
        $this->actingAs($carla)->post("/convite/{$token}")->assertSessionHas('erro');   // não reutiliza
    }

    public function test_recusa_quem_esta_logado_com_outro_email(): void
    {
        [, $org, $token] = $this->convidar();
        $outro = $this->usuario(['email' => 'intruso@exemplo.com']);
        $this->actingAs($outro)->post("/convite/{$token}")->assertSessionHas('erro');
        $this->assertFalse($outro->belongsToOrganization($org));
    }

    public function test_convite_expirado_ou_cancelado_nao_funciona(): void
    {
        [$dono, , $token] = $this->convidar();
        $c = Invitation::withoutGlobalScope('organization')->firstOrFail();
        $this->actingAs($dono)->delete("/equipe/convites/{$c->id}")->assertSessionHas('sucesso');
        $this->get("/convite/{$token}")->assertInertia(fn ($p) => $p->where('convite', null));
        $this->get('/convite/token-qualquer-que-nao-existe-'.str_repeat('x', 20))->assertInertia(fn ($p) => $p->where('convite', null));
    }

    public function test_nao_convida_quem_ja_e_membro_nem_acima_do_proprio_papel(): void
    {
        Notification::fake();
        $dono = $this->usuario();
        $org = $this->organizacao($dono);
        $admin = $this->membro($org, 'admin', ['email' => 'adm@exemplo.com']);
        $this->actingAs($dono)->post('/equipe/convites', ['email' => 'adm@exemplo.com', 'role' => 'editor'])->assertSessionHas('erro');
        $this->actingAs($admin)->post('/equipe/convites', ['email' => 'novo@exemplo.com', 'role' => 'admin'])->assertSessionHas('erro');
        $this->actingAs($admin)->post('/equipe/convites', ['email' => 'novo@exemplo.com', 'role' => 'editor'])->assertSessionHas('sucesso');
    }

    public function test_exige_email_confirmado_para_convidar(): void
    {
        $dono = $this->usuario();
        $this->organizacao($dono);
        $dono->forceFill(['email_verified_at' => null])->save();
        $this->actingAs($dono)->post('/equipe/convites', ['email' => 'a@exemplo.com', 'role' => 'editor'])->assertRedirect(route('verification.notice'));
    }
}
