<?php

/*
| Modelos do cartão de visitas. plano: 'gratis' ou 'pro' (pro = recurso temas_pro).
| layout: capa (faixa no topo + foto sobreposta) | centro (tudo centralizado) | lateral (foto ao lado, estilo cartão clássico)
| Valores de CSS fixos daqui — nunca vêm do cliente.
*/

return [
    'padrao' => 'executivo',
    'lista' => [
        'executivo' => [
            'nome' => 'Executivo', 'plano' => 'gratis', 'descricao' => 'Sóbrio, azul-marinho, para qualquer profissão.', 'layout' => 'capa', 'fonte' => 'sans',
            'claro' => ['fundo' => '#f4f6fb', 'capa' => 'linear-gradient(135deg,#0f1f4b,#1e3a8a)', 'cartao' => '#ffffff', 'texto' => '#0f172a', 'suave' => '#64748b', 'destaque' => '#1e3a8a', 'destaque_texto' => '#ffffff', 'borda' => '#e2e8f0', 'icone_fundo' => '#eef2ff'],
            'escuro' => ['fundo' => '#070b18', 'capa' => 'linear-gradient(135deg,#1e3a8a,#0f1f4b)', 'cartao' => '#0f172a', 'texto' => '#f1f5f9', 'suave' => '#94a3b8', 'destaque' => '#60a5fa', 'destaque_texto' => '#06122b', 'borda' => '#1e293b', 'icone_fundo' => '#16213d'],
        ],
        'minimal' => [
            'nome' => 'Minimal', 'plano' => 'gratis', 'descricao' => 'Preto no branco, nada sobrando.', 'layout' => 'centro', 'fonte' => 'sans',
            'claro' => ['fundo' => '#ffffff', 'capa' => '#ffffff', 'cartao' => '#ffffff', 'texto' => '#0a0a0a', 'suave' => '#737373', 'destaque' => '#0a0a0a', 'destaque_texto' => '#ffffff', 'borda' => '#e5e5e5', 'icone_fundo' => '#f5f5f5'],
            'escuro' => ['fundo' => '#0a0a0a', 'capa' => '#0a0a0a', 'cartao' => '#0a0a0a', 'texto' => '#fafafa', 'suave' => '#a3a3a3', 'destaque' => '#fafafa', 'destaque_texto' => '#0a0a0a', 'borda' => '#262626', 'icone_fundo' => '#171717'],
        ],
        'lnkify' => [
            'nome' => 'Lnkify', 'plano' => 'gratis', 'descricao' => 'O gradiente da marca.', 'layout' => 'capa', 'fonte' => 'sans',
            'claro' => ['fundo' => '#f5f3ff', 'capa' => 'linear-gradient(120deg,#22d3ee,#2f7bff 50%,#8b5cf6)', 'cartao' => '#ffffff', 'texto' => '#0f1435', 'suave' => '#5b6285', 'destaque' => '#2f7bff', 'destaque_texto' => '#ffffff', 'borda' => '#e4e2fb', 'icone_fundo' => '#eef2ff'],
            'escuro' => ['fundo' => '#050716', 'capa' => 'linear-gradient(120deg,#0e7490,#1d4ed8 50%,#6d28d9)', 'cartao' => '#0b1030', 'texto' => '#f1f4ff', 'suave' => '#a3abd6', 'destaque' => '#7dd3fc', 'destaque_texto' => '#04121f', 'borda' => '#1c2350', 'icone_fundo' => '#141b45'],
        ],
        'comercio' => [
            'nome' => 'Comércio', 'plano' => 'gratis', 'descricao' => 'Quente e convidativo, para lojas e serviços.', 'layout' => 'lateral', 'fonte' => 'sans',
            'claro' => ['fundo' => '#fff7ed', 'capa' => 'linear-gradient(135deg,#f97316,#ea580c)', 'cartao' => '#ffffff', 'texto' => '#1c1917', 'suave' => '#78716c', 'destaque' => '#ea580c', 'destaque_texto' => '#ffffff', 'borda' => '#fed7aa', 'icone_fundo' => '#ffedd5'],
            'escuro' => ['fundo' => '#140c05', 'capa' => 'linear-gradient(135deg,#c2410c,#7c2d12)', 'cartao' => '#1c1209', 'texto' => '#fff7ed', 'suave' => '#d6b69a', 'destaque' => '#fb923c', 'destaque_texto' => '#1c0d02', 'borda' => '#3b2410', 'icone_fundo' => '#2a190b'],
        ],

        'luxo' => [
            'nome' => 'Luxo', 'plano' => 'pro', 'descricao' => 'Preto e dourado, com serifa.', 'layout' => 'centro', 'fonte' => 'serif', 'efeito' => 'brilho',
            'claro' => ['fundo' => '#faf7f0', 'capa' => '#faf7f0', 'cartao' => '#fffdf8', 'texto' => '#1c1608', 'suave' => '#7a6a45', 'destaque' => '#b8902f', 'destaque_texto' => '#ffffff', 'borda' => '#e8dcc0', 'icone_fundo' => '#f5edda'],
            'escuro' => ['fundo' => '#0a0906', 'capa' => 'radial-gradient(80% 100% at 50% 0%,#2a2210,#0a0906)', 'cartao' => '#110f0a', 'texto' => '#f6ecd2', 'suave' => '#c2ad7c', 'destaque' => '#d4af37', 'destaque_texto' => '#0a0906', 'borda' => '#3a3020', 'icone_fundo' => '#1c1810'],
        ],
        'neon' => [
            'nome' => 'Neon', 'plano' => 'pro', 'descricao' => 'Futurista, com brilho.', 'layout' => 'capa', 'fonte' => 'mono', 'efeito' => 'grade',
            'claro' => ['fundo' => '#fbf7ff', 'capa' => 'linear-gradient(135deg,#e11bd6,#7c3aed)', 'cartao' => '#ffffff', 'texto' => '#2a0a3d', 'suave' => '#7a4a94', 'destaque' => '#c026d3', 'destaque_texto' => '#ffffff', 'borda' => '#f0d4f7', 'icone_fundo' => '#fbe8fd'],
            'escuro' => ['fundo' => '#05010f', 'capa' => 'linear-gradient(135deg,#0e7490,#7c3aed 55%,#db2777)', 'cartao' => '#0a0420', 'texto' => '#e9fbff', 'suave' => '#8fb7c4', 'destaque' => '#22d3ee', 'destaque_texto' => '#00141a', 'borda' => '#22d3ee55', 'icone_fundo' => '#10183a'],
        ],
        'criativo' => [
            'nome' => 'Criativo', 'plano' => 'pro', 'descricao' => 'Cores vivas e formas soltas.', 'layout' => 'capa', 'fonte' => 'sans', 'efeito' => 'aurora',
            'claro' => ['fundo' => '#fdf4ff', 'capa' => 'linear-gradient(120deg,#f472b6,#a855f7 45%,#38bdf8)', 'cartao' => '#ffffff', 'texto' => '#2e1065', 'suave' => '#7e6a9c', 'destaque' => '#a855f7', 'destaque_texto' => '#ffffff', 'borda' => '#f0e1fb', 'icone_fundo' => '#f6ecfe'],
            'escuro' => ['fundo' => '#0d0418', 'capa' => 'linear-gradient(120deg,#be185d,#7e22ce 45%,#0369a1)', 'cartao' => '#170829', 'texto' => '#faf5ff', 'suave' => '#c4b5fd', 'destaque' => '#f0abfc', 'destaque_texto' => '#2e0333', 'borda' => '#2e1550', 'icone_fundo' => '#231040'],
        ],
        'saude' => [
            'nome' => 'Saúde & Beleza', 'plano' => 'pro', 'descricao' => 'Suave e confiável, para clínicas e estética.', 'layout' => 'centro', 'fonte' => 'sans',
            'claro' => ['fundo' => '#f0fdfa', 'capa' => 'linear-gradient(180deg,#ccfbf1,#f0fdfa)', 'cartao' => '#ffffff', 'texto' => '#134e4a', 'suave' => '#5f7f7c', 'destaque' => '#0d9488', 'destaque_texto' => '#ffffff', 'borda' => '#ccfbf1', 'icone_fundo' => '#e6fbf7'],
            'escuro' => ['fundo' => '#03201d', 'capa' => 'linear-gradient(180deg,#0f3d38,#03201d)', 'cartao' => '#06302b', 'texto' => '#e6fffb', 'suave' => '#93c5bd', 'destaque' => '#5eead4', 'destaque_texto' => '#032420', 'borda' => '#0f4a43', 'icone_fundo' => '#0a3a34'],
        ],
        'corporativo' => [
            'nome' => 'Corporativo', 'plano' => 'pro', 'descricao' => 'Com logo da empresa — ideal para equipes.', 'layout' => 'lateral', 'fonte' => 'sans',
            'claro' => ['fundo' => '#f8fafc', 'capa' => 'linear-gradient(135deg,#0f172a,#334155)', 'cartao' => '#ffffff', 'texto' => '#0f172a', 'suave' => '#64748b', 'destaque' => '#0f172a', 'destaque_texto' => '#ffffff', 'borda' => '#e2e8f0', 'icone_fundo' => '#f1f5f9'],
            'escuro' => ['fundo' => '#020617', 'capa' => 'linear-gradient(135deg,#1e293b,#0f172a)', 'cartao' => '#0f172a', 'texto' => '#f8fafc', 'suave' => '#94a3b8', 'destaque' => '#e2e8f0', 'destaque_texto' => '#0f172a', 'borda' => '#1e293b', 'icone_fundo' => '#1e293b'],
        ],
        'vidro' => [
            'nome' => 'Cristal', 'plano' => 'pro', 'descricao' => 'Vidro fosco sobre cores.', 'layout' => 'centro', 'fonte' => 'sans', 'efeito' => 'vidro',
            'claro' => ['fundo' => 'radial-gradient(60% 50% at 15% 10%,#a5f3fc,transparent 60%),radial-gradient(60% 50% at 90% 40%,#f0abfc,transparent 60%),radial-gradient(70% 60% at 40% 100%,#c4b5fd,transparent 60%),#f8fafc', 'capa' => 'transparent', 'cartao' => 'rgba(255,255,255,.6)', 'texto' => '#0f172a', 'suave' => '#475569', 'destaque' => '#0f172a', 'destaque_texto' => '#ffffff', 'borda' => 'rgba(255,255,255,.9)', 'icone_fundo' => 'rgba(255,255,255,.7)'],
            'escuro' => ['fundo' => 'radial-gradient(60% 50% at 15% 10%,#0e7490,transparent 60%),radial-gradient(60% 50% at 90% 40%,#86198f,transparent 60%),radial-gradient(70% 60% at 40% 100%,#4338ca,transparent 60%),#020617', 'capa' => 'transparent', 'cartao' => 'rgba(255,255,255,.08)', 'texto' => '#f8fafc', 'suave' => '#cbd5e1', 'destaque' => '#f8fafc', 'destaque_texto' => '#020617', 'borda' => 'rgba(255,255,255,.18)', 'icone_fundo' => 'rgba(255,255,255,.1)'],
        ],
    ],
];
