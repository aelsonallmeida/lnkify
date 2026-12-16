<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Um botão da Lnkify Page. */
class PageLink extends Model
{
    use BelongsToOrganization;

    public const TIPOS = ['link', 'whatsapp', 'email', 'telefone'];

    public const ICONES = ['link', 'site', 'whatsapp', 'instagram', 'youtube', 'tiktok', 'linkedin', 'facebook', 'x', 'email', 'telefone', 'loja', 'agenda', 'musica', 'estrela', 'localizacao', 'github', 'pix', 'telegram', 'kwai', 'threads', 'pinterest', 'twitch', 'discord', 'spotify', 'canal_whatsapp', 'podcast', 'curso', 'cardapio', 'presente'];

    protected $fillable = ['type', 'label', 'value', 'url', 'icon', 'image_path', 'highlight', 'active', 'position'];

    protected function casts(): array
    {
        return ['highlight' => 'boolean', 'active' => 'boolean'];
    }

    public function imagemUrl(): ?string
    {
        return $this->image_path ? route('pages.link_image', ['link' => $this->id, 'v' => substr(md5($this->image_path), 0, 8)]) : null;
    }

    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class);
    }

    /**
     * Monta o destino final a partir do tipo e do valor digitado.
     * Devolve null se o valor não for aceitável (ex.: javascript:, número curto).
     */
    public static function montarUrl(string $tipo, string $valor): ?string
    {
        $valor = trim($valor);

        switch ($tipo) {
            case 'whatsapp':
                $num = preg_replace('/\D+/', '', $valor);
                if (strlen($num) === 10 || strlen($num) === 11) {
                    $num = '55'.$num; // número brasileiro sem DDI
                }

                return strlen($num) >= 12 && strlen($num) <= 15 ? 'https://wa.me/'.$num : null;
            case 'email':
                return filter_var($valor, FILTER_VALIDATE_EMAIL) ? 'mailto:'.$valor : null;
            case 'telefone':
                $num = preg_replace('/[^\d+]/', '', $valor);

                return strlen(ltrim($num, '+')) >= 8 ? 'tel:'.$num : null;
            default:
                if (! preg_match('#^https?://#i', $valor)) {
                    $valor = 'https://'.$valor;
                }
                if (! filter_var($valor, FILTER_VALIDATE_URL)) {
                    return null;
                }
                $host = parse_url($valor, PHP_URL_HOST);

                return in_array(strtolower((string) parse_url($valor, PHP_URL_SCHEME)), ['http', 'https'], true) && $host && str_contains($host, '.') ? $valor : null;
        }
    }

    /** Escolhe um ícone a partir do destino. */
    public static function iconeSugerido(string $tipo, string $url): string
    {
        if ($tipo !== 'link') {
            return $tipo;
        }
        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        $mapa = [
            'instagram.com' => 'instagram', 'youtube.com' => 'youtube', 'youtu.be' => 'youtube', 'tiktok.com' => 'tiktok',
            'linkedin.com' => 'linkedin', 'facebook.com' => 'facebook', 'fb.com' => 'facebook', 'x.com' => 'x', 'twitter.com' => 'x',
            'github.com' => 'github', 'spotify.com' => 'spotify', 'deezer.com' => 'musica', 'wa.me' => 'whatsapp', 'whatsapp.com' => 'whatsapp',
            'calendly.com' => 'agenda', 't.me' => 'telegram', 'telegram.me' => 'telegram', 'kwai.com' => 'kwai', 'threads.net' => 'threads',
            'pinterest.com' => 'pinterest', 'twitch.tv' => 'twitch', 'discord.gg' => 'discord', 'discord.com' => 'discord', 'open.spotify.com' => 'spotify', 'maps.google.com' => 'localizacao', 'goo.gl' => 'localizacao', 'maps.app.goo.gl' => 'localizacao',
        ];
        foreach ($mapa as $dominio => $icone) {
            if ($host === $dominio || str_ends_with($host, '.'.$dominio)) {
                return $icone;
            }
        }

        return 'site';
    }
}
