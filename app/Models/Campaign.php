<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Campanha de e-mail para os clientes da plataforma. */
class Campaign extends Model
{
    public const PUBLICOS = ['todos' => 'Todos os clientes', 'gratis' => 'Só plano Grátis', 'pagantes' => 'Só planos pagos', 'start' => 'Plano Start', 'pro' => 'Plano Pro', 'loja' => 'Plano Loja'];

    protected $fillable = ['created_by', 'subject', 'body', 'audience', 'status', 'recipients', 'sent', 'sent_at'];

    protected function casts(): array
    {
        return ['sent_at' => 'datetime'];
    }

    public function autor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /** Quem recebe: e-mail confirmado, não suspenso, não descadastrado, e dono de organização do público escolhido. */
    public static function destinatarios(string $publico): Builder
    {
        return User::query()
            ->whereNotNull('email_verified_at')->whereNull('suspended_at')->whereNull('marketing_opt_out_at')
            ->when($publico !== 'todos', function ($q) use ($publico) {
                $q->whereHas('ownedOrganizations', function ($o) use ($publico) {
                    match ($publico) {
                        'gratis' => $o->where(fn ($w) => $w->where('plan', 'free')->orWhere('plan_expires_at', '<', now()->subDays((int) config('planos.tolerancia_dias', 3)))),
                        'pagantes' => $o->where('plan', '!=', 'free')->where(fn ($w) => $w->whereNull('plan_expires_at')->orWhere('plan_expires_at', '>=', now()->subDays((int) config('planos.tolerancia_dias', 3)))),
                        default => $o->where('plan', $publico),
                    };
                });
            });
    }
}
