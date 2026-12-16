<?php

namespace App\Support;

/**
 * Personalização visual feita pelo cliente (página, cartão e identidade da marca).
 * Tudo passa por aqui: só cores #rrggbb, opções de listas fechadas e números em faixa —
 * nada de CSS livre, para não abrir brecha de injeção.
 */
class Personalizacao
{
    public const FONTES = ['sans', 'serif', 'mono', 'moderna', 'elegante', 'grotesca', 'display'];

    private const PAGINA = [
        'layout' => ['classico', 'capa', 'hero', 'cartao'],
        'fonte' => self::FONTES,
        'titulo' => self::FONTES,
        'forma' => ['pilula', 'arredondado', 'quadrado'],
        'estilo' => ['solido', 'sombra', 'contorno', 'vidro', 'neon', 'brutal', 'gradiente', '3d'],
        'efeito' => ['nenhum', 'aurora', 'grade', 'brilho', 'estrelas', 'pontos', 'holografico', 'synthwave'],
        'fundo_tipo' => ['tema', 'cor', 'gradiente', 'imagem'],
        'avatar' => ['circulo', 'quadrado'],
        'icones' => ['tema', 'coloridos'],
    ];

    private const PAGINA_CORES = ['fundo_cor1', 'fundo_cor2', 'texto', 'suave', 'botao_fundo', 'botao_texto', 'botao_borda', 'destaque', 'destaque_texto', 'cartao'];

    private const CARTAO = [
        'layout' => ['capa', 'centro', 'lateral'],
        'fonte' => self::FONTES,
        'titulo' => self::FONTES,
        'icones' => ['tema', 'coloridos'],
    ];

    private const CARTAO_CORES = ['fundo', 'capa1', 'capa2', 'cartao', 'texto', 'suave', 'destaque', 'destaque_texto', 'borda', 'icone_fundo'];

    private const MARCA_CORES = ['primaria', 'secundaria', 'fundo', 'texto'];

    public static function pagina(?array $dados): ?array
    {
        return self::limpar($dados, self::PAGINA, self::PAGINA_CORES, [
            'fundo_angulo' => [0, 360], 'escurecer' => [0, 85],
        ], ['logo']);
    }

    public static function cartao(?array $dados): ?array
    {
        return self::limpar($dados, self::CARTAO, self::CARTAO_CORES, [], ['logo']);
    }

    public static function marca(?array $dados): ?array
    {
        $r = self::limpar($dados, ['fonte_titulo' => self::FONTES, 'fonte_texto' => self::FONTES], self::MARCA_CORES, [], []) ?? [];
        if (isset($dados['nome']) && is_string($dados['nome'])) {
            $r['nome'] = mb_substr(strip_tags(trim($dados['nome'])), 0, 60);
        }

        return $r ?: null;
    }

    private static function limpar(?array $d, array $opcoes, array $cores, array $numeros, array $booleanos): ?array
    {
        if (! $d) {
            return null;
        }
        $r = [];
        foreach ($opcoes as $campo => $validos) {
            if (isset($d[$campo]) && is_string($d[$campo]) && in_array($d[$campo], $validos, true)) {
                $r[$campo] = $d[$campo];
            }
        }
        foreach ($cores as $campo) {
            if (isset($d[$campo]) && is_string($d[$campo]) && preg_match('/^#[0-9a-fA-F]{6}$/', $d[$campo])) {
                $r[$campo] = strtolower($d[$campo]);
            }
        }
        foreach ($numeros as $campo => [$min, $max]) {
            if (isset($d[$campo]) && is_numeric($d[$campo])) {
                $r[$campo] = max($min, min($max, (int) $d[$campo]));
            }
        }
        foreach ($booleanos as $campo) {
            if (array_key_exists($campo, $d)) {
                $r[$campo] = filter_var($d[$campo], FILTER_VALIDATE_BOOLEAN);
            }
        }

        return $r ?: null;
    }
}
