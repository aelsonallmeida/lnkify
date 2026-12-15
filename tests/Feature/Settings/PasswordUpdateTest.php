<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PasswordUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_can_be_updated()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from('/conta/senha')
            ->put('/conta/senha', [
                'current_password' => 'password',
                'password' => 'NovaSenha123',
                'password_confirmation' => 'NovaSenha123',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/conta/senha');

        $this->assertTrue(Hash::check('NovaSenha123', $user->refresh()->password));
    }

    public function test_correct_password_must_be_provided_to_update_password()
    {
        $user = User::factory()->create();

        $response = $this
            ->actingAs($user)
            ->from('/conta/senha')
            ->put('/conta/senha', [
                'current_password' => 'wrong-password',
                'password' => 'NovaSenha123',
                'password_confirmation' => 'NovaSenha123',
            ]);

        $response
            ->assertSessionHasErrors('current_password')
            ->assertRedirect('/conta/senha');
    }
}
