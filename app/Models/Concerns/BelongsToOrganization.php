<?php

namespace App\Models\Concerns;

use App\Models\Organization;
use App\Support\Tenancy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Isolamento multi-tenant: todo modelo com este trait só enxerga registros da organização atual
 * e recebe o organization_id automaticamente ao ser criado.
 * Para consultas administrativas use withoutGlobalScope('organization').
 */
trait BelongsToOrganization
{
    public static function bootBelongsToOrganization(): void
    {
        static::addGlobalScope('organization', function (Builder $q) {
            $tenant = app(Tenancy::class)->id();
            if ($tenant !== null) {
                $q->where($q->getModel()->getTable().'.organization_id', $tenant);
            }
        });
        static::creating(function ($model) {
            if (empty($model->organization_id)) {
                $model->organization_id = app(Tenancy::class)->id();
            }
            if (empty($model->organization_id)) {
                throw new \LogicException('Registro sem organização: '.static::class);
            }
        });
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
