<!DOCTYPE html>
<html lang="pt-BR" @class(['dark' => ($appearance ?? 'system') === 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="color-scheme" content="light dark">
@php
    $meta = array_merge([
        'title' => config('app.name').' — Sua presença digital em um só link',
        'description' => 'Sua presença digital em um só link. Página de links, mini site, cartão digital, estatísticas e QR Code — com a sua marca.',
        'image' => rtrim(config('app.url'), '/').'/compartilhar.jpg',
        'url' => rtrim(config('app.url'), '/'),
        'color' => '#070A1C',
    ], $meta ?? []);
@endphp
        <meta name="theme-color" content="{{ $meta['color'] }}">
        <meta name="description" content="{{ $meta['description'] }}">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon.ico" sizes="48x48">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <link rel="manifest" href="/site.webmanifest">
        <meta property="og:site_name" content="Lnkify">
        <meta property="og:title" content="{{ $meta['title'] }}">
        <meta property="og:description" content="{{ $meta['description'] }}">
        <meta property="og:image" content="{{ $meta['image'] }}">
        <meta property="og:url" content="{{ $meta['url'] }}">
        <meta property="og:type" content="website">
        <meta name="twitter:card" content="summary_large_image">

        <title inertia>{{ $meta['title'] }}</title>

        <script nonce="{{ Vite::cspNonce() }}">(function(){try{var a=localStorage.getItem('appearance')||'system';var d=a==='dark'||(a==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();</script>
        @routes(nonce: Vite::cspNonce())
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
