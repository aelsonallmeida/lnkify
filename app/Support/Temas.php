<?php

namespace App\Support;

use App\Models\Organization;

/** Catálogo de temas da Lnkify Page e regras de acesso por plano. */
class Temas
{
    public static function todos(): array
    {
        return config('temas.lista');
    }

    public static function existe(string $chave): bool
    {
        return array_key_exists($chave, self::todos());
    }

    public static function exigePro(string $chave): bool
    {
        return (self::todos()[$chave]['plano'] ?? 'gratis') === 'pro';
    }

    public static function liberado(string $chave, Organization $org): bool
    {
        return self::existe($chave) && (! self::exigePro($chave) || $org->temRecurso('temas_pro'));
    }

    /** Tema efetivo: se o plano caiu e o tema é pago, a página volta ao padrão gratuito. */
    public static function efetivo(string $chave, Organization $org): string
    {
        return self::liberado($chave, $org) ? $chave : config('temas.padrao');
    }

    /** Lista para o front: chave + definição. */
    public static function paraFront(): array
    {
        return collect(self::todos())->map(fn ($t, $k) => ['chave' => $k] + $t)->values()->all();
    }
}
