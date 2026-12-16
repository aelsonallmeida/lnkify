<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

/** Cartão de visitas virtual (instalável na tela do celular). */
class BusinessCard extends Model
{
    use BelongsToOrganization;

    protected $fillable = ['slug', 'name', 'role', 'company', 'about', 'photo_path', 'logo_path', 'phone', 'whatsapp', 'email', 'website', 'address', 'pix', 'socials', 'template', 'mode', 'custom', 'lead_form', 'show_on_page', 'published'];

    protected function casts(): array
    {
        return ['socials' => 'array', 'custom' => 'array', 'lead_form' => 'boolean', 'show_on_page' => 'boolean', 'published' => 'boolean'];
    }

    public function leads(): HasMany
    {
        return $this->hasMany(CardLead::class);
    }

    public static function slugDisponivel(string $slug, ?int $ignorar = null): bool
    {
        return Page::slugValido($slug)
            && ! static::withoutGlobalScope('organization')->where('slug', $slug)->when($ignorar, fn ($q) => $q->whereKeyNot($ignorar))->exists();
    }

    public static function sugerirSlug(string $texto): string
    {
        $base = rtrim(Str::limit(trim(Str::slug($texto), '-'), 24, ''), '-');
        if (strlen($base) < 3) {
            $base = 'cartao-'.$base;
        }
        $slug = $base;
        while (! self::slugDisponivel($slug)) {
            $slug = $base.'-'.random_int(10, 9999);
        }

        return $slug;
    }

    /** Primeiro cartão da organização, criado com os dados da página na primeira vez. */
    public static function principal(Organization $org): self
    {
        $card = static::withoutGlobalScope('organization')->where('organization_id', $org->id)->orderBy('id')->first();
        if ($card) {
            return $card;
        }
        $page = Page::daOrganizacao($org);
        $socials = collect($page->socials ?? [])->only(Page::REDES)->all();
        $card = new self([
            'slug' => self::slugDisponivel($page->slug) ? $page->slug : self::sugerirSlug($page->title),
            'name' => $page->title,
            'role' => $page->subtitle,
            'about' => $page->bio,
            'email' => $org->owner?->email,
            'whatsapp' => $socials['whatsapp'] ?? null,
            'socials' => collect($socials)->except(['whatsapp', 'email'])->all(),
            'template' => config('cartoes.padrao'),
            'mode' => 'auto',
        ]);
        $card->organization_id = $org->id;
        $card->save();

        return $card;
    }

    public function url(): string
    {
        return url('c/'.$this->slug);
    }

    public function fotoUrl(): ?string
    {
        return $this->photo_path ? route('cards.photo', ['slug' => $this->slug, 'v' => substr(md5($this->photo_path), 0, 8)]) : null;
    }

    public function logoUrl(): ?string
    {
        return $this->logo_path ? route('cards.logo', ['slug' => $this->slug, 'v' => substr(md5($this->logo_path), 0, 8)]) : null;
    }
}
