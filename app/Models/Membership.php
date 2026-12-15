<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Pivot;

/** Vínculo entre usuário e organização, com o papel do usuário nela. */
class Membership extends Pivot
{
    protected $table = 'organization_user';

    public $incrementing = true;

    protected $fillable = ['organization_id', 'user_id', 'role_id'];

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
