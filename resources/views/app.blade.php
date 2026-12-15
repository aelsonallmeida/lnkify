<!DOCTYPE html>
<html lang="pt-BR" @class(['dark' => ($appearance ?? 'system') === 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="color-scheme" content="light dark">
        <meta name="theme-color" content="#070A1C">
        <meta name="description" content="Sua identidade digital em um só lugar. Links inteligentes, páginas profissionais, cartão digital, estatísticas e QR Code.">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon.ico" sizes="48x48">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <link rel="manifest" href="/site.webmanifest">
        <meta property="og:site_name" content="{{ config('app.name') }}">
        <meta property="og:title" content="{{ config('app.name') }} — Sua identidade digital em um só lugar">
        <meta property="og:description" content="Links inteligentes, páginas profissionais, cartão digital, estatísticas em tempo real e QR Code personalizado.">
        <meta property="og:image" content="{{ rtrim(config('app.url'), '/') }}/compartilhar.jpg">
        <meta property="og:type" content="website">
        <meta name="twitter:card" content="summary_large_image">

        <title inertia>{{ config('app.name') }}</title>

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
