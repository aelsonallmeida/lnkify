<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Contato deixado por um visitante no cartão ("troca de contato"). */
class CardLead extends Model
{
    use BelongsToOrganization;

    protected $fillable = ['name', 'phone', 'email', 'message', 'read'];

    protected function casts(): array
    {
        return ['read' => 'boolean'];
    }

    public function card(): BelongsTo
    {
        return $this->belongsTo(BusinessCard::class, 'business_card_id');
    }
}
