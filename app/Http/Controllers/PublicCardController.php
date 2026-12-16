<?php

namespace App\Http\Controllers;

use App\Models\BusinessCard;
use App\Models\CardLead;
use App\Notifications\AvisoSistema;
use App\Support\Cartoes;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Throwable;

/** Cartão de visitas público: /c/{endereco} — instalável (PWA), com contato para a agenda. */
class PublicCardController extends Controller
{
    private const ROBOS = '/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegrambot|preview|curl|wget|python|headless/i';

    public function show(Request $request, string $slug): Response
    {
        $c = $this->encontrar($slug);
        $org = $c->organization;
        if (! preg_match(self::ROBOS, (string) $request->userAgent()) && ! $request->boolean('app')) {
            BusinessCard::withoutGlobalScope('organization')->whereKey($c->id)->increment('views');
        }
        $modelo = Cartoes::efetivo($c->template, $org);
        $def = Cartoes::modelos()[$modelo];
        $cor = $def['escuro']['fundo'];

        return Inertia::render('cartao-publico', [
            'cartao' => Cartoes::paraFront($c, $org, true),
            'modelo' => $def + ['chave' => $modelo, 'efeito' => null],
        ])->withViewData(['meta' => [
            'title' => $c->name.($c->role ? ' · '.$c->role : '').' | Cartão de visitas',
            'description' => Str::limit($c->about ?: trim(($c->role ?? '').' '.($c->company ? 'em '.$c->company : '')) ?: 'Meu cartão de visitas digital.', 160),
            'image' => $c->fotoUrl() ?: asset('compartilhar.jpg'),
            'url' => $c->url(),
            'color' => str_starts_with($cor, '#') ? $cor : '#070A1C',
            'manifest' => route('cards.manifest', $c->slug),
            'apple_icon' => route('cards.icon', ['slug' => $c->slug, 'tamanho' => 180]),
            'app_title' => Str::limit(strtok($c->name, ' ') ?: $c->name, 14, ''),
        ]]);
    }

    public function manifest(string $slug)
    {
        $c = $this->encontrar($slug);
        $def = Cartoes::modelos()[Cartoes::efetivo($c->template, $c->organization)];
        $fundo = str_starts_with($def['escuro']['fundo'], '#') ? $def['escuro']['fundo'] : '#070A1C';
        $base = '/c/'.$c->slug;

        return response()->json([
            'id' => $base,
            'name' => $c->name.' — Cartão de visitas',
            'short_name' => Str::limit(strtok($c->name, ' ') ?: $c->name, 12, ''),
            'description' => $c->role ? $c->role.($c->company ? ' · '.$c->company : '') : 'Cartão de visitas digital',
            'start_url' => $base.'?app=1',
            'scope' => $base,
            'display' => 'standalone',
            'orientation' => 'portrait',
            'background_color' => $fundo,
            'theme_color' => $fundo,
            'icons' => [
                ['src' => route('cards.icon', ['slug' => $c->slug, 'tamanho' => 192], false), 'sizes' => '192x192', 'type' => 'image/png', 'purpose' => 'any'],
                ['src' => route('cards.icon', ['slug' => $c->slug, 'tamanho' => 512], false), 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'any'],
                ['src' => route('cards.icon', ['slug' => $c->slug, 'tamanho' => 512, 'm' => 1], false), 'sizes' => '512x512', 'type' => 'image/png', 'purpose' => 'maskable'],
            ],
        ], 200, ['Content-Type' => 'application/manifest+json', 'Cache-Control' => 'public, max-age=3600']);
    }

    /** Service worker do cartão: abre sem internet e atualiza sozinho quando há conexão. */
    public function serviceWorker(string $slug): HttpResponse
    {
        $c = $this->encontrar($slug);
        $base = '/c/'.$c->slug;
        $cache = 'lk-cartao-'.$c->slug;
        $js = <<<JS
const CACHE = '{$cache}-v1';
const BASE = '{$base}';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([BASE])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('{$cache}') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' && url.pathname === BASE) {
    e.respondWith(fetch(req).then((r) => { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(BASE, copia)); return r; }).catch(() => caches.match(BASE)));
    return;
  }
  if (url.pathname.startsWith('/build/') || url.pathname.startsWith(BASE + '/') || url.pathname === '/favicon.svg') {
    e.respondWith(caches.match(req).then((cached) => {
      const rede = fetch(req).then((r) => { if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); } return r; }).catch(() => cached);
      return cached || rede;
    }));
  }
});
JS;

        return response($js, 200, ['Content-Type' => 'application/javascript; charset=utf-8', 'Service-Worker-Allowed' => $base, 'Cache-Control' => 'no-cache']);
    }

    /** Ícone do app na tela do celular: a foto (ou o logo) recortada em quadrado. */
    public function icon(Request $request, string $slug, int $tamanho): SymfonyResponse
    {
        abort_unless(in_array($tamanho, [180, 192, 512], true), 404);
        $c = $this->encontrar($slug);
        $arquivo = $c->photo_path ?: $c->logo_path;
        $png = null;
        if ($arquivo && function_exists('imagecreatefromstring') && Storage::disk('local')->exists($arquivo)) {
            $png = $this->recortar(Storage::disk('local')->get($arquivo), $tamanho, $request->boolean('m'));
        }
        if ($png === null) {
            return response()->file(public_path($tamanho <= 192 ? 'apple-touch-icon.png' : 'icone-512.png'), ['Cache-Control' => 'public, max-age=86400']);
        }

        return response($png, 200, ['Content-Type' => 'image/png', 'Cache-Control' => 'public, max-age=86400']);
    }

    public function photo(string $slug): SymfonyResponse
    {
        return $this->arquivo($this->encontrar($slug)->photo_path);
    }

    public function logo(string $slug): SymfonyResponse
    {
        return $this->arquivo($this->encontrar($slug)->logo_path);
    }

    /** Contato para a agenda do celular (vCard 3.0, aceito por iPhone e Android). */
    public function vcard(Request $request, string $slug): SymfonyResponse
    {
        $c = $this->encontrar($slug);
        if (! preg_match(self::ROBOS, (string) $request->userAgent())) {
            BusinessCard::withoutGlobalScope('organization')->whereKey($c->id)->increment('saves');
        }
        $e = fn (?string $v) => str_replace(['\\', "\n", "\r", ',', ';'], ['\\\\', '\\n', '', '\\,', '\;'], (string) $v);
        $partes = preg_split('/\s+/', trim($c->name));
        $sobrenome = count($partes) > 1 ? array_pop($partes) : '';
        $linhas = ['BEGIN:VCARD', 'VERSION:3.0', 'N:'.$e($sobrenome).';'.$e(implode(' ', $partes)).';;;', 'FN:'.$e($c->name)];
        if ($c->company) {
            $linhas[] = 'ORG:'.$e($c->company);
        }
        if ($c->role) {
            $linhas[] = 'TITLE:'.$e($c->role);
        }
        $links = Cartoes::links($c);
        if (isset($links['telefone'])) {
            $linhas[] = 'TEL;TYPE=WORK,VOICE:'.$e(substr($links['telefone'], 4));
        }
        if (isset($links['whatsapp'])) {
            $linhas[] = 'TEL;TYPE=CELL:+'.$e(substr($links['whatsapp'], strlen('https://wa.me/')));
        }
        if ($c->email) {
            $linhas[] = 'EMAIL;TYPE=INTERNET,WORK:'.$e($c->email);
        }
        if (isset($links['site'])) {
            $linhas[] = 'URL;TYPE=WORK:'.$e($links['site']);
        }
        $linhas[] = 'URL:'.$e($c->url());
        if ($c->address) {
            $linhas[] = 'ADR;TYPE=WORK:;;'.$e($c->address).';;;;';
        }
        foreach (Cartoes::redes($c) as $r) {
            $linhas[] = 'X-SOCIALPROFILE;TYPE='.$r['rede'].':'.$e($r['url']);
        }
        if ($c->about) {
            $linhas[] = 'NOTE:'.$e($c->about);
        }
        if ($c->photo_path && function_exists('imagecreatefromstring') && Storage::disk('local')->exists($c->photo_path)) {
            $foto = $this->recortar(Storage::disk('local')->get($c->photo_path), 256, false, 'jpeg');
            if ($foto) {
                $linhas[] = 'PHOTO;ENCODING=b;TYPE=JPEG:'.base64_encode($foto);
            }
        }
        $linhas[] = 'END:VCARD';
        $nome = Str::slug($c->name) ?: 'contato';

        return response(implode("\r\n", $linhas)."\r\n", 200, [
            'Content-Type' => 'text/vcard; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="'.$nome.'.vcf"',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    /** Eventos do app: instalou ou compartilhou (só contadores, sem dados pessoais). */
    public function evento(Request $request, string $slug): HttpResponse
    {
        $c = $this->encontrar($slug);
        $tipo = $request->input('tipo');
        if (in_array($tipo, ['install', 'share'], true)) {
            BusinessCard::withoutGlobalScope('organization')->whereKey($c->id)->increment($tipo === 'install' ? 'installs' : 'shares');
        }

        return response()->noContent();
    }

    /** "Deixe seu contato": o visitante envia os dados para o dono do cartão. */
    public function lead(Request $request, string $slug)
    {
        $c = $this->encontrar($slug);
        abort_unless($c->lead_form, 404);
        if (filled($request->input('site'))) {           // campo-isca contra robôs
            return back()->with('sucesso', 'Contato enviado!');
        }
        $d = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'phone' => ['nullable', 'required_without:email', 'string', 'max:30', 'regex:/^[\d\s()+\-.]{8,30}$/'],
            'email' => ['nullable', 'required_without:phone', 'email', 'max:150'],
            'message' => ['nullable', 'string', 'max:500'],
            'consent' => ['accepted'],
        ], ['consent.accepted' => 'É preciso autorizar o envio dos seus dados.', 'phone.required_without' => 'Informe telefone ou e-mail.', 'email.required_without' => 'Informe telefone ou e-mail.'],
            ['name' => 'nome', 'phone' => 'telefone']);

        $lead = new CardLead(collect($d)->only(['name', 'phone', 'email', 'message'])->all());
        $lead->organization_id = $c->organization_id;
        $lead->business_card_id = $c->id;
        $lead->save();

        try {
            $c->organization->owner?->notify(new AvisoSistema('Novo contato pelo cartão', $lead->name.' deixou o contato em “'.$c->name.'”.', route('studio.cards', ['cartao' => $c->id, 'aba' => 'contatos']), 'user-plus'));
        } catch (Throwable $e) {
            report($e);
        }

        return back()->with('sucesso', 'Contato enviado! '.strtok($c->name, ' ').' vai falar com você.');
    }

    /* ---------- auxiliares ---------- */

    private function encontrar(string $slug): BusinessCard
    {
        $c = BusinessCard::withoutGlobalScope('organization')->with('organization.owner')->where('slug', strtolower($slug))->first();
        abort_unless($c && $c->published && $c->organization && ! $c->organization->isSuspended() && ! $c->organization->owner?->isSuspended(), 404);

        return $c;
    }

    private function arquivo(?string $caminho): SymfonyResponse
    {
        abort_unless($caminho && Storage::disk('local')->exists($caminho), 404);

        return Storage::disk('local')->response($caminho, null, ['Cache-Control' => 'public, max-age=604800', 'X-Content-Type-Options' => 'nosniff', 'Content-Disposition' => 'inline']);
    }

    /** Recorta a imagem no centro, em quadrado. Com $margem, deixa espaço para o recorte redondo do Android. */
    private function recortar(string $bytes, int $tamanho, bool $margem, string $formato = 'png'): ?string
    {
        try {
            $img = @imagecreatefromstring($bytes);
            if (! $img) {
                return null;
            }
            $w = imagesx($img);
            $h = imagesy($img);
            $lado = min($w, $h);
            $dst = imagecreatetruecolor($tamanho, $tamanho);
            $branco = imagecolorallocate($dst, 255, 255, 255);
            imagefill($dst, 0, 0, $branco);
            $m = $margem ? (int) round($tamanho * 0.1) : 0;
            imagecopyresampled($dst, $img, $m, $m, (int) (($w - $lado) / 2), (int) (($h - $lado) / 2), $tamanho - 2 * $m, $tamanho - 2 * $m, $lado, $lado);
            ob_start();
            $formato === 'jpeg' ? imagejpeg($dst, null, 82) : imagepng($dst);
            $out = ob_get_clean();
            imagedestroy($img);
            imagedestroy($dst);

            return $out ?: null;
        } catch (Throwable) {
            return null;
        }
    }
}
