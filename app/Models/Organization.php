<?php

namespace App\Models;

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

    protected $fillable = ['name', 'slug', 'owner_id', 'personal', 'plan'];

    protected function casts(): array
    {
        return ['personal' => 'boolean', 'suspended_at' => 'datetime'];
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

    /** Planos que liberam recursos pagos (temas Pro etc.). */
    public const PLANOS_PAGOS = ['pro', 'business'];

    public const PLANOS = ['free' => 'Grátis', 'pro' => 'Pro', 'business' => 'Business'];

    public function temPlanoPago(): bool
    {
        return in_array($this->plan, self::PLANOS_PAGOS, true);
    }

    public function page(): HasOne
    {
        return $this->hasOne(Page::class);
    }

    public function isSuspended(): bool
    {
        return $this->suspended_at !== null;
    }
}
