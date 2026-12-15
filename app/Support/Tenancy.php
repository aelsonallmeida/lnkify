<?php

namespace App\Support;

use App\Models\Organization;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Organização atual (tenant) da requisição.
 * Todo dado de cliente deve ser filtrado por ela (ver Concerns\BelongsToOrganization).
 */
class Tenancy
{
    private ?Organization $atual = null;

    public function set(?Organization $org): void
    {
        $this->atual = $org;
    }

    public function current(): ?Organization
    {
        return $this->atual;
    }

    public function id(): ?int
    {
        return $this->atual?->id;
    }

    /** Garante que o usuário tenha uma organização atual válida; cria a pessoal se não tiver nenhuma. */
    public function resolveFor(User $user): Organization
    {
        $org = $user->current_organization_id ? Organization::find($user->current_organization_id) : null;
        if (! $org || ! $user->belongsToOrganization($org)) {
            $org = $user->organizations()->orderBy('organization_user.created_at')->first() ?? $this->createPersonal($user);
            $user->forceFill(['current_organization_id' => $org->id])->save();
        }
        $this->set($org);

        return $org;
    }

    public function createPersonal(User $user): Organization
    {
        return $this->create($user, 'Espaço de '.strtok(trim($user->name), ' '), true);
    }

    public function create(User $owner, string $name, bool $personal = false): Organization
    {
        return DB::transaction(function () use ($owner, $name, $personal) {
            $org = Organization::create([
                'name' => $name, 'slug' => Organization::slugUnico($name), 'owner_id' => $owner->id, 'personal' => $personal,
            ]);
            $org->members()->attach($owner->id, ['role_id' => Role::porSlug('owner')->id]);

            return $org;
        });
    }
}
