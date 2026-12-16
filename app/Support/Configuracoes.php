<?php

namespace App\Support;

use App\Models\SystemSetting;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;

/**
 * Configurações da plataforma editadas no painel master (e-mail, Mercado Pago).
 * Campos sensíveis (senhas e tokens) ficam criptografados com a APP_KEY.
 */
class Configuracoes
{
    public const SENSIVEIS = ['password', 'access_token', 'webhook_secret'];

    public static function grupo(string $nome): array
    {
        $dados = (array) SystemSetting::get($nome, []);
        foreach (self::SENSIVEIS as $campo) {
            if (! empty($dados[$campo])) {
                try {
                    $dados[$campo] = Crypt::decryptString($dados[$campo]);
                } catch (DecryptException) {
                    $dados[$campo] = null;
                }
            }
        }

        return $dados;
    }

    /** Salva o grupo. Campo sensível vazio mantém o valor anterior. */
    public static function salvar(string $nome, array $novos): void
    {
        $atual = (array) SystemSetting::get($nome, []);
        foreach ($novos as $campo => $valor) {
            if (in_array($campo, self::SENSIVEIS, true)) {
                if ($valor === null || $valor === '') {
                    continue;
                }
                $valor = Crypt::encryptString((string) $valor);
            }
            $atual[$campo] = $valor;
        }
        SystemSetting::put($nome, $atual);
    }

    /** Versão para a tela: nunca devolve segredos, só se estão preenchidos. */
    public static function paraTela(string $nome): array
    {
        $dados = self::grupo($nome);
        foreach (self::SENSIVEIS as $campo) {
            if (array_key_exists($campo, $dados)) {
                $dados[$campo.'_definido'] = ! empty($dados[$campo]);
                unset($dados[$campo]);
            }
        }

        return $dados;
    }

    /** Aplica o SMTP salvo no painel (se houver) por cima do .env. */
    public static function aplicarEmail(): void
    {
        $e = self::grupo('email');
        if (empty($e['host'])) {
            return;
        }
        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp.host' => $e['host'],
            'mail.mailers.smtp.port' => (int) ($e['port'] ?? 587),
            'mail.mailers.smtp.username' => $e['username'] ?? null,
            'mail.mailers.smtp.password' => $e['password'] ?? null,
            'mail.mailers.smtp.scheme' => ($e['encryption'] ?? '') === 'ssl' ? 'smtps' : null,
            'mail.from.address' => $e['from_address'] ?? config('mail.from.address'),
            'mail.from.name' => $e['from_name'] ?? config('mail.from.name'),
        ]);
    }
}
