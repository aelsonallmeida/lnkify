<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/** Lnkify Page: a página pública de uma organização. */
class Page extends Model
{
    use BelongsToOrganization;

    public const MODOS = ['auto', 'claro', 'escuro'];

    public const REDES = ['instagram', 'whatsapp', 'canal_whatsapp', 'tiktok', 'youtube', 'telegram', 'kwai', 'threads', 'facebook', 'x', 'linkedin', 'pinterest', 'twitch', 'discord', 'spotify', 'site', 'email'];

    /** Endereços que não podem virar página (rotas do sistema e nomes sensíveis). */
    public const RESERVADOS = [
        'admin', 'api', 'app', 'auditoria', 'ajuda', 'blog', 'conta', 'contato', 'convite', 'criar-conta', 'dashboard',
        'entrar', 'equipe', 'login', 'logout', 'lnkify', 'notificacoes', 'organizacao', 'organizacoes', 'pagina', 'painel',
        'planos', 'precos', 'privacidade', 'recuperar-senha', 'redefinir-senha', 'sair', 'storage', 'studio', 'suporte',
        'temas', 'termos', 'up', 'assinatura', 'figurinhas', 'cartao', 'cartoes', 'c', 'identidade', 'marca', 'webhooks', 'descadastrar', 'campanhas', 'configuracoes', 'verificar-email', 'confirmar-senha', 'build', 'www', 'mail', 'root', 'suporte', 'seguranca',
    ];

    protected $fillable = ['slug', 'title', 'subtitle', 'bio', 'avatar_path', 'cover_path', 'background_path', 'accent', 'custom', 'theme', 'mode', 'socials', 'published'];

    protected function casts(): array
    {
        return ['socials' => 'array', 'published' => 'boolean', 'custom' => 'array'];
    }

    public function links(): HasMany
    {
        return $this->hasMany(PageLink::class)->orderBy('position')->orderBy('id');
    }

    public static function slugValido(string $slug): bool
    {
        return (bool) preg_match('/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/', $slug)
            && ! str_contains($slug, '--')
            && ! in_array($slug, self::RESERVADOS, true);
    }

    public static function slugDisponivel(string $slug, ?int $ignorarId = null): bool
    {
        return self::slugValido($slug)
            && ! static::withoutGlobalScope('organization')->where('slug', $slug)->when($ignorarId, fn ($q) => $q->whereKeyNot($ignorarId))->exists();
    }

    /** Sugere um endereço livre a partir de um texto (nome da pessoa ou da organização). */
    public static function sugerirSlug(string $texto): string
    {
        $base = Str::limit(trim(Str::slug($texto), '-'), 24, '');
        if (strlen($base) < 3 || in_array($base, self::RESERVADOS, true)) {
            $base = 'pagina-'.$base;
        }
        $base = rtrim(Str::limit($base, 24, ''), '-');
        $slug = $base;
        while (! self::slugDisponivel($slug)) {
            $slug = $base.'-'.random_int(10, 9999);
        }

        return $slug;
    }

    /** Página da organização; cria uma com dados iniciais na primeira vez. */
    public static function daOrganizacao(Organization $org, ?string $slugDesejado = null): self
    {
        $page = static::withoutGlobalScope('organization')->where('organization_id', $org->id)->first();
        if ($page) {
            return $page;
        }

        $slug = $slugDesejado && self::slugDisponivel($slugDesejado) ? $slugDesejado : self::sugerirSlug($org->personal ? ($org->owner?->name ?? $org->name) : $org->name);
        $titulo = $org->personal ? ($org->owner?->name ?? $org->name) : $org->name;

        $page = new self([
            'slug' => $slug,
            'title' => Str::limit($titulo, 80, ''),
            'bio' => 'Bem-vindo(a)! Aqui estão os meus links.',
            'theme' => config('temas.padrao'),
            'mode' => 'auto',
            'socials' => [],
        ]);
        $page->organization_id = $org->id;
        $page->save();

        return $page;
    }

    public function urlPublica(): string
    {
        return url($this->slug);
    }

    public function fundoUrl(): ?string
    {
        return $this->background_path ? route('pages.background', ['slug' => $this->slug, 'v' => substr(md5($this->background_path), 0, 8)]) : null;
    }

    public function capaUrl(): ?string
    {
        return $this->cover_path ? route('pages.cover', ['slug' => $this->slug, 'v' => substr(md5($this->cover_path), 0, 8)]) : null;
    }

    public function avatarUrl(): ?string
    {
        return $this->avatar_path ? route('pages.avatar', ['slug' => $this->slug, 'v' => substr(md5($this->avatar_path), 0, 8)]) : null;
    }
}
