<?php

namespace App\Support;

use App\Models\Organization;
use App\Models\SystemSetting;
use Illuminate\Support\Carbon;

/** Catálogo de planos, recursos liberados e regras de vencimento. */
class Planos
{
    public const PERIODOS = ['mensal' => 1, 'anual' => 12]; // meses

    /** Planos com nomes e preços (o admin pode sobrepor nome/preços). */
    public static function todos(): array
    {
        $base = config('planos.lista');
        $ajustes = (array) SystemSetting::get('planos.ajustes', []);
        foreach ($base as $chave => &$p) {
            foreach (['nome', 'mensal', 'anual', 'descricao'] as $campo) {
                if (isset($ajustes[$chave][$campo]) && $ajustes[$chave][$campo] !== '') {
                    $p[$campo] = in_array($campo, ['mensal', 'anual'], true) ? round((float) $ajustes[$chave][$campo], 2) : (string) $ajustes[$chave][$campo];
                }
            }
        }

        return $base;
    }

    public static function existe(string $plano): bool
    {
        return array_key_exists($plano, config('planos.lista'));
    }

    public static function pagos(): array
    {
        return array_values(array_filter(array_keys(config('planos.lista')), fn ($k) => $k !== 'free'));
    }

    public static function nome(string $plano): string
    {
        return self::todos()[$plano]['nome'] ?? $plano;
    }

    public static function preco(string $plano, string $periodo): float
    {
        return (float) (self::todos()[$plano][$periodo] ?? 0);
    }

    public static function toleranciaDias(): int
    {
        return (int) config('planos.tolerancia_dias', 3);
    }

    /** Plano em vigor: se venceu e passou a tolerância, vale o Grátis. */
    public static function efetivo(Organization $org): string
    {
        /* o administrador master usa tudo, para montar demonstrações e testar */
        if ($org->owner?->is_super_admin) {
            return array_key_last(config('planos.lista'));
        }
        if ($org->plan === 'free' || ! self::existe($org->plan)) {
            return 'free';
        }
        if ($org->plan_expires_at && $org->plan_expires_at->copy()->addDays(self::toleranciaDias())->isPast()) {
            return 'free';
        }

        return $org->plan;
    }

    public static function emTolerancia(Organization $org): bool
    {
        return $org->plan !== 'free' && $org->plan_expires_at && $org->plan_expires_at->isPast() && self::efetivo($org) !== 'free';
    }

    public static function tem(Organization $org, string $recurso): bool
    {
        return in_array($recurso, self::todos()[self::efetivo($org)]['recursos'] ?? [], true);
    }

    /** Plano mais barato que libera um recurso (para a sugestão de pagamento). */
    public static function minimoPara(string $recurso): ?string
    {
        foreach (self::todos() as $chave => $p) {
            if (in_array($recurso, $p['recursos'], true)) {
                return $chave;
            }
        }

        return null;
    }

    /** Nova data de vencimento: soma ao que ainda resta se for o mesmo plano; senão começa hoje. */
    public static function novoVencimento(Organization $org, string $plano, string $periodo): Carbon
    {
        $base = now();
        if ($org->plan === $plano && $org->plan_expires_at && $org->plan_expires_at->isFuture()) {
            $base = $org->plan_expires_at->copy();
        }

        return $base->addMonthsNoOverflow(self::PERIODOS[$periodo]);
    }

    public static function paraFront(): array
    {
        return collect(self::todos())->map(fn ($p, $k) => [
            'chave' => $k, 'nome' => $p['nome'], 'descricao' => $p['descricao'], 'mensal' => (float) $p['mensal'], 'anual' => (float) $p['anual'],
            'destaque' => (bool) $p['destaque'], 'lista' => $p['lista'], 'recursos' => $p['recursos'],
        ])->values()->all();
    }

    public static function situacao(Organization $org): array
    {
        $efetivo = self::efetivo($org);

        return [
            'chave' => $efetivo,
            'nome' => self::nome($efetivo),
            'contratado' => $org->plan,
            'pago' => $efetivo !== 'free',
            'venceEm' => $org->plan_expires_at,
            'periodo' => $org->plan_period,
            'emTolerancia' => self::emTolerancia($org),
            'recursos' => self::todos()[$efetivo]['recursos'] ?? [],
        ];
    }
}
