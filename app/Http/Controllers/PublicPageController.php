<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Studio\PageController;
use App\Models\BusinessCard;
use App\Models\Page;
use App\Models\PageLink;
use App\Support\Estatisticas;
use App\Support\Temas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Lnkify Page — a página pública (lnkify.app/{endereco}). */
class PublicPageController extends Controller
{
    private const ROBOS = '/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegrambot|preview|curl|wget|python|headless/i';

    public function show(Request $request, string $slug): Response
    {
        $page = $this->encontrar($slug);
        $org = $page->organization;

        if (! preg_match(self::ROBOS, (string) $request->userAgent())) {
            Page::withoutGlobalScope('organization')->whereKey($page->id)->increment('views');
            Estatisticas::registrar($page->id, 'views');
        }

        $dados = PageController::paraFront($page, $org);
        $redes = [];
        foreach (($page->socials ?? []) as $rede => $valor) {
            if ($url = PageController::urlDaRede($rede, (string) $valor)) {
                $redes[] = ['rede' => $rede, 'url' => $url];
            }
        }

        $botoes = PageLink::withoutGlobalScope('organization')
            ->where('page_id', $page->id)->where('active', true)
            ->orderBy('position')->orderBy('id')->get()
            ->map(fn (PageLink $l) => ['id' => $l->id, 'label' => $l->label, 'icon' => $l->icon, 'highlight' => $l->highlight, 'href' => route('pages.click', $l->id)])
            ->values();

        $tema = Temas::todos()[$dados['temaEfetivo']];
        $descricao = Str::limit($page->bio ?: ($page->subtitle ?: 'Todos os meus links em um só lugar.'), 160);

        $cartao = BusinessCard::withoutGlobalScope('organization')->where('organization_id', $org->id)
            ->where('published', true)->where('show_on_page', true)->orderBy('id')->first(['slug', 'name']);

        return Inertia::render('pagina-publica', [
            'pagina' => $dados,
            'cartao' => $cartao ? ['url' => url('c/'.$cartao->slug)] : null,
            'tema' => ['chave' => $dados['temaEfetivo']] + $tema,
            'botoes' => $botoes,
            'redes' => $redes,
        ])->withViewData(['meta' => [
            'title' => $page->title.' | Lnkify',
            'description' => $descricao,
            'image' => $page->avatarUrl() ?: asset('compartilhar.jpg'),
            'url' => $page->urlPublica(),
            'color' => $tema['escuro']['texto'] ?? '#070A1C',
        ]]);
    }

    public function avatar(string $slug): StreamedResponse
    {
        $page = $this->encontrar($slug);
        abort_unless($page->avatar_path && Storage::disk('local')->exists($page->avatar_path), 404);

        return Storage::disk('local')->response($page->avatar_path, null, [
            'Cache-Control' => 'public, max-age=604800',
            'X-Content-Type-Options' => 'nosniff',
            'Content-Disposition' => 'inline',
        ]);
    }

    /** Conta o clique e leva ao destino. */
    public function click(int $link): RedirectResponse
    {
        $botao = PageLink::withoutGlobalScope('organization')->with('page.organization')->where('active', true)->findOrFail($link);
        $page = $botao->page;
        abort_unless($page && $page->published && $page->organization && ! $page->organization->isSuspended(), 404);

        if (! preg_match(self::ROBOS, (string) request()->userAgent())) {
            PageLink::withoutGlobalScope('organization')->whereKey($botao->id)->increment('clicks');
            Estatisticas::registrar($page->id, 'clicks');
        }

        return redirect()->away($botao->url);
    }

    private function encontrar(string $slug): Page
    {
        $page = Page::withoutGlobalScope('organization')->with('organization')->where('slug', strtolower($slug))->first();
        abort_unless($page && $page->published && $page->organization && ! $page->organization->isSuspended(), 404);
        abort_if($page->organization->owner?->isSuspended(), 404);

        return $page;
    }
}
