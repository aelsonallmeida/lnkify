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

        /* ---------- Fase 6: modelos por segmento ---------- */
        'contorno' => [
            'nome' => 'Contorno', 'plano' => 'gratis', 'descricao' => 'Linhas finas e muito espaço em branco.', 'layout' => 'centro', 'fonte' => 'grotesca',
            'claro' => ['fundo' => '#ffffff', 'capa' => '#ffffff', 'cartao' => '#ffffff', 'texto' => '#111827', 'suave' => '#6b7280', 'destaque' => '#111827', 'destaque_texto' => '#ffffff', 'borda' => '#111827', 'icone_fundo' => '#f3f4f6'],
            'escuro' => ['fundo' => '#0b0b0f', 'capa' => '#0b0b0f', 'cartao' => '#0b0b0f', 'texto' => '#f9fafb', 'suave' => '#9ca3af', 'destaque' => '#f9fafb', 'destaque_texto' => '#0b0b0f', 'borda' => '#f9fafb', 'icone_fundo' => '#1f2937'],
        ],
        'pastel' => [
            'nome' => 'Pastel', 'plano' => 'gratis', 'descricao' => 'Tons suaves de rosa e lilás.', 'layout' => 'capa', 'fonte' => 'moderna',
            'claro' => ['fundo' => '#fdf4ff', 'capa' => 'linear-gradient(120deg,#fbcfe8,#c7d2fe)', 'cartao' => '#ffffff', 'texto' => '#3b2a4a', 'suave' => '#7a6a8a', 'destaque' => '#a855f7', 'destaque_texto' => '#ffffff', 'borda' => '#f1e3f8', 'icone_fundo' => '#faf0ff'],
            'escuro' => ['fundo' => '#1d1729', 'capa' => 'linear-gradient(120deg,#86198f,#3730a3)', 'cartao' => '#271e38', 'texto' => '#f5e8ff', 'suave' => '#c8b8dd', 'destaque' => '#f0abfc', 'destaque_texto' => '#2a0f33', 'borda' => '#3b2e52', 'icone_fundo' => '#33274a'],
        ],
        'boutique' => [
            'nome' => 'Boutique', 'plano' => 'pro', 'descricao' => 'Loja de moda, creme e dourado.', 'layout' => 'centro', 'fonte' => 'moderna', 'titulo' => 'elegante',
            'claro' => ['fundo' => '#faf7f2', 'capa' => '#faf7f2', 'cartao' => '#ffffff', 'texto' => '#1c1917', 'suave' => '#78716c', 'destaque' => '#1c1917', 'destaque_texto' => '#faf7f2', 'borda' => '#e7dfd3', 'icone_fundo' => '#f3ece2'],
            'escuro' => ['fundo' => '#141210', 'capa' => '#141210', 'cartao' => '#1c1916', 'texto' => '#f5efe6', 'suave' => '#b9ad9c', 'destaque' => '#d6b98c', 'destaque_texto' => '#141210', 'borda' => '#3a322a', 'icone_fundo' => '#26211c'],
        ],
        'gourmet' => [
            'nome' => 'Gourmet', 'plano' => 'pro', 'descricao' => 'Restaurantes e delivery.', 'layout' => 'capa', 'fonte' => 'moderna', 'titulo' => 'display',
            'claro' => ['fundo' => '#fffbeb', 'capa' => 'linear-gradient(135deg,#dc2626,#7f1d1d)', 'cartao' => '#ffffff', 'texto' => '#3b0a0a', 'suave' => '#8a5a3c', 'destaque' => '#b91c1c', 'destaque_texto' => '#fffbeb', 'borda' => '#fde68a', 'icone_fundo' => '#fef3c7'],
            'escuro' => ['fundo' => '#1a0a06', 'capa' => 'linear-gradient(135deg,#991b1b,#1a0a06)', 'cartao' => '#241008', 'texto' => '#fff7ed', 'suave' => '#d6b49a', 'destaque' => '#facc15', 'destaque_texto' => '#1a0a06', 'borda' => '#3d1d10', 'icone_fundo' => '#35170c'],
        ],
        'fitness' => [
            'nome' => 'Fitness', 'plano' => 'pro', 'descricao' => 'Academias e personal trainers.', 'layout' => 'lateral', 'fonte' => 'grotesca', 'titulo' => 'display',
            'claro' => ['fundo' => '#f7fee7', 'capa' => 'linear-gradient(135deg,#0a0a0a,#3f6212)', 'cartao' => '#ffffff', 'texto' => '#0a0a0a', 'suave' => '#4b5320', 'destaque' => '#65a30d', 'destaque_texto' => '#ffffff', 'borda' => '#d9f99d', 'icone_fundo' => '#ecfccb'],
            'escuro' => ['fundo' => '#0a0a0a', 'capa' => 'linear-gradient(135deg,#3f6212,#0a0a0a)', 'cartao' => '#141414', 'texto' => '#fafafa', 'suave' => '#a3a3a3', 'destaque' => '#bef264', 'destaque_texto' => '#0a0a0a', 'borda' => '#262626', 'icone_fundo' => '#1f2a12'],
        ],
        'imobiliaria' => [
            'nome' => 'Imobiliária', 'plano' => 'pro', 'descricao' => 'Corretores e construtoras.', 'layout' => 'lateral', 'fonte' => 'sans', 'titulo' => 'moderna',
            'claro' => ['fundo' => '#f1f5f9', 'capa' => 'linear-gradient(135deg,#1e3a8a,#0f766e)', 'cartao' => '#ffffff', 'texto' => '#0f172a', 'suave' => '#64748b', 'destaque' => '#0f766e', 'destaque_texto' => '#ffffff', 'borda' => '#e2e8f0', 'icone_fundo' => '#e6f4f1'],
            'escuro' => ['fundo' => '#0b1220', 'capa' => 'linear-gradient(135deg,#1e3a8a,#134e4a)', 'cartao' => '#111a2e', 'texto' => '#f1f5f9', 'suave' => '#94a3b8', 'destaque' => '#2dd4bf', 'destaque_texto' => '#042f2e', 'borda' => '#1e293b', 'icone_fundo' => '#12302d'],
        ],
        'tech' => [
            'nome' => 'Tech', 'plano' => 'pro', 'descricao' => 'Startups e desenvolvedores.', 'layout' => 'capa', 'fonte' => 'mono', 'titulo' => 'grotesca', 'efeito' => 'grade',
            'claro' => ['fundo' => '#f8fafc', 'capa' => 'linear-gradient(135deg,#7c3aed,#06b6d4)', 'cartao' => '#ffffff', 'texto' => '#0f172a', 'suave' => '#475569', 'destaque' => '#7c3aed', 'destaque_texto' => '#ffffff', 'borda' => '#e2e8f0', 'icone_fundo' => '#f1ecfe'],
            'escuro' => ['fundo' => '#0b1020', 'capa' => 'linear-gradient(135deg,#4c1d95,#0e7490)', 'cartao' => '#0f172a', 'texto' => '#e2e8f0', 'suave' => '#94a3b8', 'destaque' => '#22d3ee', 'destaque_texto' => '#04121f', 'borda' => '#1e293b', 'icone_fundo' => '#16213d'],
        ],
        'barbearia' => [
            'nome' => 'Barbearia', 'plano' => 'pro', 'descricao' => 'Madeira escura e dourado.', 'layout' => 'centro', 'fonte' => 'grotesca', 'titulo' => 'display', 'efeito' => 'brilho',
            'claro' => ['fundo' => '#f3ede4', 'capa' => '#f3ede4', 'cartao' => '#fbf8f3', 'texto' => '#1f1712', 'suave' => '#6b5a4a', 'destaque' => '#5b3a24', 'destaque_texto' => '#fbf8f3', 'borda' => '#e2d5c3', 'icone_fundo' => '#efe5d7'],
            'escuro' => ['fundo' => '#14100c', 'capa' => 'radial-gradient(80% 100% at 50% 0%,#3a2a1a,#14100c)', 'cartao' => '#1d1712', 'texto' => '#f1e7d6', 'suave' => '#bfa98c', 'destaque' => '#c9a227', 'destaque_texto' => '#14100c', 'borda' => '#3a2d20', 'icone_fundo' => '#2a2118'],
        ],
    ],
];
