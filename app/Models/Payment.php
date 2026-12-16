<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Pagamento de plano (Mercado Pago). */
class Payment extends Model
{
    protected $fillable = ['uuid', 'organization_id', 'user_id', 'plan', 'period', 'amount', 'status', 'provider', 'mp_preference_id', 'mp_payment_id', 'method', 'paid_at', 'applied_at', 'details'];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2', 'paid_at' => 'datetime', 'applied_at' => 'datetime', 'details' => 'array'];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }
}
