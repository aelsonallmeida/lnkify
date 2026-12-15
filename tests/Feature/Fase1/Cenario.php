<?php

namespace Tests\Feature\Fase1;

use App\Models\Membership;
use App\Models\Organization;
use App\Models\Role;
use App\Models\User;
use App\Support\Tenancy;

/** Atalhos para montar cenários de teste com organizações e papéis. */
trait Cenario
{
    protected function usuario(array $attrs = []): User
    {
        return User::factory()->create($attrs);
    }

    protected function organizacao(User $dono, string $nome = 'Studio Aurora'): Organization
    {
        $org = app(Tenancy::class)->create($dono, $nome);
        $dono->forceFill(['current_organization_id' => $org->id])->save();

        return $org;
    }

    protected function membro(Organization $org, string $papel, array $attrs = []): User
    {
        $u = $this->usuario($attrs);
        Membership::create(['organization_id' => $org->id, 'user_id' => $u->id, 'role_id' => Role::porSlug($papel)->id]);
        $u->forceFill(['current_organization_id' => $org->id])->save();

        return $u;
    }

    protected function vinculo(Organization $org, User $u): Membership
    {
        return Membership::where('organization_id', $org->id)->where('user_id', $u->id)->firstOrFail();
    }
}
