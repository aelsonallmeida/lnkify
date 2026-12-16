<?php

namespace App\Models;

use App\Support\Planos;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Organization extends Model
{
    use SoftDeletes;

    protected $fillable = ['name', 'slug', 'owner_id', 'personal', 'plan', 'plan_expires_at', 'plan_period', 'plan_reminded_at', 'brand', 'brand_logo_path'];

    protected function casts(): array
    {
        return ['personal' => 'boolean', 'suspended_at' => 'datetime', 'plan_expires_at' => 'datetime', 'plan_reminded_at' => 'datetime', 'brand' => 'array'];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class)->using(Membership::class)->withPivot(['id', 'role_id'])->withTimestamps();
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(Membership::class);
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(Invitation::class);
    }

    /** Gera um identificador único a partir do nome (usado em URLs e, na Fase 4, em subdomínios). */
    public static function slugUnico(string $nome): string
    {
        $base = Str::slug($nome) ?: 'organizacao';
        $base = Str::limit($base, 60, '');
        $slug = $base;
        $i = 2;
        while (static::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    /** Há um plano pago em vigor (considera vencimento e tolerância). */
    public function temPlanoPago(): bool
    {
        return Planos::efetivo($this) !== 'free';
    }

    public function temRecurso(string $recurso): bool
    {
        return Planos::tem($this, $recurso);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function page(): HasOne
    {
        return $this->hasOne(Page::class);
    }

    public function logoUrl(): ?string
    {
        return $this->brand_logo_path ? route('brand.logo', ['organization' => $this->id, 'v' => substr(md5($this->brand_logo_path), 0, 8)]) : null;
    }

    public function isSuspended(): bool
    {
        return $this->suspended_at !== null;
    }
}
