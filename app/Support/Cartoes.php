<?php

namespace App\Support;

use App\Http\Controllers\Studio\PageController;
use App\Models\BusinessCard;
use App\Models\Organization;
use App\Models\PageLink;

/** Modelos do cartão de visitas e formato enviado à tela. */
class Cartoes
{
    public static function modelos(): array
    {
        return config('cartoes.lista');
    }

    public static function liberado(string $modelo, Organization $org): bool
    {
        $m = self::modelos()[$modelo] ?? null;

        return $m !== null && ($m['plano'] === 'gratis' || $org->temRecurso('temas_pro'));
    }

    public static function efetivo(string $modelo, Organization $org): string
    {
        return self::liberado($modelo, $org) ? $modelo : config('cartoes.padrao');
    }

    public static function limite(Organization $org): int
    {
        return $org->temRecurso('cartoes_equipe') ? 10 : 1;
    }

    public static function modelosParaFront(): array
    {
        return collect(self::modelos())->map(fn ($m, $k) => $m + ['chave' => $k, 'efeito' => null])->values()->all();
    }

    /** Links prontos (tel:, wa.me, mailto:, mapas) — montados no servidor e validados. */
    public static function links(BusinessCard $c): array
    {
        $l = [];
        if ($c->phone && ($u = PageLink::montarUrl('telefone', $c->phone))) {
            $l['telefone'] = $u;
        }
        if ($c->whatsapp && ($u = PageLink::montarUrl('whatsapp', $c->whatsapp))) {
            $l['whatsapp'] = $u;
        }
        if ($c->email && ($u = PageLink::montarUrl('email', $c->email))) {
            $l['email'] = $u;
        }
        if ($c->website && ($u = PageLink::montarUrl('link', $c->website))) {
            $l['site'] = $u;
        }
        if ($c->address) {
            $l['endereco'] = 'https://www.google.com/maps/search/?api=1&query='.rawurlencode($c->address);
        }

        return $l;
    }

    public static function redes(BusinessCard $c): array
    {
        $r = [];
        foreach (($c->socials ?? []) as $rede => $valor) {
            if ($u = PageController::urlDaRede($rede, (string) $valor)) {
                $r[] = ['rede' => $rede, 'url' => $u];
            }
        }

        return $r;
    }

    public static function paraFront(BusinessCard $c, Organization $org, bool $publico = false): array
    {
        $base = [
            'id' => $c->id, 'slug' => $c->slug, 'url' => $c->url(),
            'name' => $c->name, 'role' => $c->role, 'company' => $c->company, 'about' => $c->about,
            'foto' => $c->fotoUrl(), 'logo' => $c->logoUrl() ?? (($c->custom['logo'] ?? false) ? $org->logoUrl() : null),
            'custom' => $org->temRecurso('temas_pro') ? $c->custom : null,
            'phone' => $c->phone, 'whatsapp' => $c->whatsapp, 'email' => $c->email, 'website' => $c->website, 'address' => $c->address, 'pix' => $c->pix,
            'template' => $c->template, 'modeloEfetivo' => self::efetivo($c->template, $org), 'mode' => $c->mode,
            'leadForm' => $c->lead_form, 'showOnPage' => $c->show_on_page, 'published' => $c->published,
            'marcaLnkify' => ! $org->temRecurso('sem_marca'), 'verificado' => $org->temRecurso('verificado'),
            'links' => (object) self::links($c), 'redes' => self::redes($c),
        ];
        if (! $publico) {
            $base += ['customSalvo' => $c->custom, 'logoProprio' => $c->logoUrl(), 'socials' => (object) ($c->socials ?? []), 'views' => $c->views, 'installs' => $c->installs, 'saves' => $c->saves, 'shares' => $c->shares];
        }

        return $base;
    }
}
