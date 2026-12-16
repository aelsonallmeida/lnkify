<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Collection;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password', 'timezone'];

    protected $hidden = ['password', 'remember_token', 'suspended_reason'];

    /** Cache por requisição das permissões em cada organização. */
    private array $permissoesCache = [];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_super_admin' => 'boolean',
            'suspended_at' => 'datetime',
            'marketing_opt_out_at' => 'datetime',
            'last_login_at' => 'datetime',
        ];
    }

    public function ownedOrganizations(): HasMany
    {
        return $this->hasMany(Organization::class, 'owner_id');
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class)->using(Membership::class)->withPivot(['id', 'role_id'])->withTimestamps();
    }

    public function currentOrganization(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'current_organization_id');
    }

    public function isSuspended(): bool
    {
        return $this->suspended_at !== null;
    }

    public function belongsToOrganization(Organization|int $org): bool
    {
        $id = $org instanceof Organization ? $org->id : $org;

        return $this->organizations()->whereKey($id)->exists();
    }

    public function roleIn(Organization|int $org): ?Role
    {
        $id = $org instanceof Organization ? $org->id : $org;
        $m = Membership::where('organization_id', $id)->where('user_id', $this->id)->first();

        return $m?->role;
    }

    /** Lista de permissões do usuário na organização (slugs). */
    public function permissionsIn(Organization|int $org): Collection
    {
        $id = $org instanceof Organization ? $org->id : $org;
        if (! isset($this->permissoesCache[$id])) {
            $role = $this->roleIn($id);
            $this->permissoesCache[$id] = $role ? $role->permissions()->pluck('slug') : collect();
        }

        return $this->permissoesCache[$id];
    }

    public function hasPermissionIn(Organization|int $org, string $permission): bool
    {
        return $this->permissionsIn($org)->contains($permission);
    }

    public function switchOrganization(Organization $org): bool
    {
        if (! $this->belongsToOrganization($org)) {
            return false;
        }
        $this->forceFill(['current_organization_id' => $org->id])->save();
        $this->setRelation('currentOrganization', $org);

        return true;
    }
}
