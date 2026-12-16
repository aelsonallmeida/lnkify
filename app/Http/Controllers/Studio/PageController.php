<?php

namespace App\Http\Controllers\Studio;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Page;
use App\Models\PageLink;
use App\Services\MercadoPago;
use App\Support\Audit;
use App\Support\Personalizacao;
use App\Support\Planos;
use App\Support\Temas;
use App\Support\Tenancy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/** Lnkify Studio — editor da página pública da organização atual. */
class PageController extends Controller
{
    public function edit(Request $request, Tenancy $tenancy): Response
    {
        $org = $tenancy->current();
        $page = Page::daOrganizacao($org, $request->session()->pull('slug_desejado'));
        $user = $request->user();

        return Inertia::render('studio/pagina', [
            'pagina' => self::paraFront($page, $org),
            'botoes' => $page->links()->get()->map(fn (PageLink $l) => self::botaoParaFront($l))->values(),
            'temas' => Temas::paraFront(),
            'plano' => Planos::situacao($org),
            'planos' => Planos::paraFront(),
            'estatisticas' => $org->temRecurso('estatisticas') ? self::estatisticas($page) : null,
            'redes' => Page::REDES,
            'icones' => PageLink::ICONES,
            'pode' => [
                'editar' => $user->hasPermissionIn($org, 'content.edit'),
                'publicar' => $user->hasPermissionIn($org, 'content.publish'),
                'pagar' => $user->hasPermissionIn($org, 'billing.manage'),
            ],
            'pagamentoDisponivel' => app(MercadoPago::class)->configurado(),
            'abaInicial' => $request->query('aba') === 'aparencia' ? 'aparencia' : 'conteudo',
        ]);
    }

    public function update(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        $page = Page::daOrganizacao($org);

        $dados = $request->validate([
            'title' => ['required', 'string', 'min:2', 'max:80'],
            'subtitle' => ['nullable', 'string', 'max:80'],
            'bio' => ['nullable', 'string', 'max:300'],
            'slug' => ['required', 'string', 'min:3', 'max:30', 'regex:/^[a-z0-9-]+$/'],
            'theme' => ['required', 'string', Rule::in(array_keys(Temas::todos()))],
            'mode' => ['required', Rule::in(Page::MODOS)],
            'accent' => ['nullable', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'custom' => ['nullable', 'array'],
            'socials' => ['nullable', 'array'],
            'socials.*' => ['nullable', 'string', 'max:200'],
            'published' => ['sometimes', 'boolean'],
        ], [
            'slug.regex' => 'Use só letras minúsculas, números e hífen.',
        ], ['title' => 'nome', 'subtitle' => 'profissão', 'slug' => 'endereço', 'theme' => 'tema', 'mode' => 'modo']);

        $slug = strtolower($dados['slug']);
        if ($slug !== $page->slug && ! Page::slugDisponivel($slug, $page->id)) {
            throw ValidationException::withMessages(['slug' => Page::slugValido($slug) ? 'Este endereço já está em uso.' : 'Este endereço não pode ser usado.']);
        }

        if (! empty($dados['accent']) && strtolower($dados['accent']) !== strtolower((string) $page->accent) && ! $org->temRecurso('temas_pro')) {
            throw ValidationException::withMessages(['accent' => 'Cor personalizada faz parte dos planos pagos.']);
        }

        $custom = Personalizacao::pagina($dados['custom'] ?? null);
        if ($custom != $page->custom && $custom !== null && ! $org->temRecurso('temas_pro')) {
            throw ValidationException::withMessages(['custom' => 'Personalizar cores, fontes e fundo faz parte dos planos pagos.']);
        }

        if (! Temas::liberado($dados['theme'], $org)) {
            throw ValidationException::withMessages(['theme' => 'Este tema faz parte dos planos pagos. Assine para usar.']);
        }

        $redes = [];
        foreach (($dados['socials'] ?? []) as $rede => $valor) {
            if (! in_array($rede, Page::REDES, true) || trim((string) $valor) === '') {
                continue;
            }
            if (self::urlDaRede($rede, (string) $valor) === null) {
                throw ValidationException::withMessages(["socials.$rede" => 'Endereço inválido.']);
            }
            $redes[$rede] = trim((string) $valor);
        }

        $publicadoAntes = $page->published;
        $page->fill([
            'title' => $dados['title'],
            'subtitle' => $dados['subtitle'] ?? null,
            'bio' => $dados['bio'] ?? null,
            'slug' => $slug,
            'theme' => $dados['theme'],
            'mode' => $dados['mode'],
            'accent' => ! empty($dados['accent']) ? strtolower($dados['accent']) : null,
            'custom' => $custom,
            'socials' => $redes,
        ]);
        if (array_key_exists('published', $dados) && $request->user()->hasPermissionIn($org, 'content.publish')) {
            $page->published = $dados['published'];
        }
        $alteracoes = array_keys($page->getDirty());
        $page->save();

        if ($alteracoes) {
            Audit::log('page.updated', $page, ['campos' => $alteracoes]);
        }
        if ($publicadoAntes !== $page->published) {
            Audit::log($page->published ? 'page.published' : 'page.unpublished', $page);
        }

        return back()->with('sucesso', 'Página salva.');
    }

    public function avatar(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        $request->validate(['avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:min_width=64,min_height=64,max_width=4000,max_height=4000']], [], ['avatar' => 'foto']);

        $antigo = $page->avatar_path;
        $page->update(['avatar_path' => $request->file('avatar')->store('avatares', 'local')]);
        if ($antigo) {
            Storage::disk('local')->delete($antigo);
        }
        Audit::log('page.avatar_changed', $page);

        return back()->with('sucesso', 'Foto atualizada.');
    }

    public function capa(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        $request->validate(['capa' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096', 'dimensions:min_width=400,min_height=200,max_width=6000,max_height=6000']], [], ['capa' => 'foto de capa']);
        $antigo = $page->cover_path;
        $page->update(['cover_path' => $request->file('capa')->store('capas', 'local')]);
        if ($antigo) {
            Storage::disk('local')->delete($antigo);
        }
        Audit::log('page.avatar_changed', $page, ['capa' => true]);

        return back()->with('sucesso', 'Foto de capa atualizada.');
    }

    public function fundo(Request $request, Tenancy $tenancy): RedirectResponse
    {
        $org = $tenancy->current();
        if (! $org->temRecurso('temas_pro')) {
            return back()->with('erro', 'Imagem de fundo faz parte dos planos pagos.');
        }
        $page = Page::daOrganizacao($org);
        $request->validate(['fundo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096', 'dimensions:min_width=300,min_height=300,max_width=6000,max_height=6000']], [], ['fundo' => 'imagem de fundo']);
        $antigo = $page->background_path;
        $page->update(['background_path' => $request->file('fundo')->store('fundos', 'local')]);
        if ($antigo) {
            Storage::disk('local')->delete($antigo);
        }

        return back()->with('sucesso', 'Imagem de fundo atualizada.');
    }

    public function removerFundo(Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        if ($page->background_path) {
            Storage::disk('local')->delete($page->background_path);
            $page->update(['background_path' => null]);
        }

        return back();
    }

    public function removerCapa(Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        if ($page->cover_path) {
            Storage::disk('local')->delete($page->cover_path);
            $page->update(['cover_path' => null]);
        }

        return back();
    }

    public function removerAvatar(Tenancy $tenancy): RedirectResponse
    {
        $page = Page::daOrganizacao($tenancy->current());
        if ($page->avatar_path) {
            Storage::disk('local')->delete($page->avatar_path);
            $page->update(['avatar_path' => null]);
            Audit::log('page.avatar_changed', $page, ['removida' => true]);
        }

        return back()->with('sucesso', 'Foto removida.');
    }

    /** Verifica se um endereço está livre (usado enquanto o cliente digita). */
    public function verificarSlug(Request $request, Tenancy $tenancy)
    {
        $page = Page::daOrganizacao($tenancy->current());
        $slug = strtolower((string) $request->query('slug'));

        return response()->json([
            'disponivel' => $slug === $page->slug || Page::slugDisponivel($slug, $page->id),
            'valido' => Page::slugValido($slug),
        ]);
    }

    /** Visitas e cliques por dia (últimos 90 dias). */
    public static function estatisticas(Page $page): array
    {
        $inicio = now()->subDays(89)->startOfDay();
        $linhas = DB::table('page_daily_stats')->where('page_id', $page->id)->where('day', '>=', $inicio->toDateString())
            ->get(['day', 'views', 'clicks'])->keyBy(fn ($l) => substr((string) $l->day, 0, 10));
        $dias = [];
        for ($d = $inicio->copy(); $d->lte(now()); $d->addDay()) {
            $k = $d->toDateString();
            $dias[] = ['dia' => $k, 'visitas' => (int) ($linhas[$k]->views ?? 0), 'cliques' => (int) ($linhas[$k]->clicks ?? 0)];
        }

        return $dias;
    }

    /* ---------- formato enviado ao React ---------- */

    public static function paraFront(Page $page, Organization $org): array
    {
        return [
            'slug' => $page->slug,
            'title' => $page->title,
            'subtitle' => $page->subtitle,
            'bio' => $page->bio,
            'avatar' => $page->avatarUrl(),
            'capa' => $page->capaUrl(),
            'accent' => $org->temRecurso('temas_pro') ? $page->accent : null,
            'accentSalvo' => $page->accent,
            'imagensBotoes' => $org->temRecurso('temas_pro'),
            'custom' => $org->temRecurso('temas_pro') ? $page->custom : null,
            'customSalvo' => $page->custom,
            'fundoImagem' => $org->temRecurso('temas_pro') ? $page->fundoUrl() : null,
            'fundoImagemSalva' => $page->fundoUrl(),
            'logo' => $org->logoUrl(),
            'marca' => $org->brand,
            'theme' => $page->theme,
            'temaEfetivo' => Temas::efetivo($page->theme, $org),
            'mode' => $page->mode,
            'socials' => (object) ($page->socials ?? []),
            'published' => $page->published,
            'views' => $page->views,
            'url' => $page->urlPublica(),
            'marcaLnkify' => ! $org->temRecurso('sem_marca'),
            'verificado' => $org->temRecurso('verificado'),
        ];
    }

    public static function botaoParaFront(PageLink $l): array
    {
        return $l->only('id', 'type', 'label', 'value', 'icon', 'highlight', 'active', 'position', 'clicks') + ['image' => $l->imagemUrl()];
    }

    /** URL pública de uma rede social a partir do @usuário ou de um link completo. */
    public static function urlDaRede(string $rede, string $valor): ?string
    {
        $valor = trim($valor);
        if ($rede === 'whatsapp') {
            return PageLink::montarUrl('whatsapp', $valor);
        }
        if ($rede === 'email') {
            return PageLink::montarUrl('email', $valor);
        }
        if (preg_match('#^https?://#i', $valor) || in_array($rede, ['kwai', 'discord', 'spotify', 'canal_whatsapp', 'site'], true)) {
            return PageLink::montarUrl('link', $valor); // redes que só funcionam com o link completo
        }
        $usuario = ltrim($valor, '@');
        if (! preg_match('/^[A-Za-z0-9._-]{1,60}$/', $usuario)) {
            return null;
        }

        return match ($rede) {
            'instagram' => 'https://instagram.com/'.$usuario,
            'tiktok' => 'https://www.tiktok.com/@'.$usuario,
            'youtube' => 'https://youtube.com/@'.$usuario,
            'linkedin' => 'https://www.linkedin.com/in/'.$usuario,
            'facebook' => 'https://facebook.com/'.$usuario,
            'x' => 'https://x.com/'.$usuario,
            'telegram' => 'https://t.me/'.$usuario,
            'threads' => 'https://www.threads.net/@'.$usuario,
            'pinterest' => 'https://pinterest.com/'.$usuario,
            'twitch' => 'https://twitch.tv/'.$usuario,
            default => null,
        };
    }
}
