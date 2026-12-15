<?php

/*
| Temas da Lnkify Page.
| plano: 'gratis' (todos os planos) ou 'pro' (planos pagos).
| Cada tema tem paleta para o modo claro e para o escuro.
|   fonte:  sans | serif | mono
|   forma:  pilula | arredondado | quadrado
|   estilo: solido | sombra | contorno | vidro | neon
|   efeito: null | aurora | grade | brilho
| Os valores são CSS fixos daqui (nunca vêm do cliente).
*/

return [
    'padrao' => 'lnkify',

    'lista' => [
        'lnkify' => [
            'nome' => 'Lnkify', 'plano' => 'gratis', 'descricao' => 'O gradiente da marca.',
            'fonte' => 'sans', 'forma' => 'pilula', 'estilo' => 'solido', 'efeito' => null,
            'claro' => [
                'fundo' => 'linear-gradient(180deg,#eef4ff 0%,#f6f0ff 100%)', 'texto' => '#0f1435', 'suave' => '#5b6285',
                'botao_fundo' => 'linear-gradient(90deg,#2F7BFF,#8B5CF6)', 'botao_texto' => '#ffffff', 'botao_borda' => 'transparent',
                'destaque' => '#C026D3', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => 'radial-gradient(120% 80% at 50% 0%,#1b2363 0%,#070a1c 60%)', 'texto' => '#f1f4ff', 'suave' => '#a3abd6',
                'botao_fundo' => 'linear-gradient(90deg,#2F7BFF,#8B5CF6)', 'botao_texto' => '#ffffff', 'botao_borda' => 'transparent',
                'destaque' => '#22D3EE', 'destaque_texto' => '#04121f',
            ],
        ],
        'essencial' => [
            'nome' => 'Essencial', 'plano' => 'gratis', 'descricao' => 'Limpo, neutro e direto.',
            'fonte' => 'sans', 'forma' => 'arredondado', 'estilo' => 'sombra', 'efeito' => null,
            'claro' => [
                'fundo' => '#f6f7f9', 'texto' => '#111827', 'suave' => '#6b7280',
                'botao_fundo' => '#ffffff', 'botao_texto' => '#111827', 'botao_borda' => '#e5e7eb',
                'destaque' => '#111827', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => '#0b0b0f', 'texto' => '#f4f4f5', 'suave' => '#a1a1aa',
                'botao_fundo' => '#18181b', 'botao_texto' => '#f4f4f5', 'botao_borda' => '#27272a',
                'destaque' => '#f4f4f5', 'destaque_texto' => '#0b0b0f',
            ],
        ],
        'oceano' => [
            'nome' => 'Oceano', 'plano' => 'gratis', 'descricao' => 'Azul calmo e confiável.',
            'fonte' => 'sans', 'forma' => 'pilula', 'estilo' => 'solido', 'efeito' => null,
            'claro' => [
                'fundo' => 'linear-gradient(180deg,#dff1ff 0%,#f4fbff 100%)', 'texto' => '#062a43', 'suave' => '#3f6a86',
                'botao_fundo' => '#0284c7', 'botao_texto' => '#ffffff', 'botao_borda' => 'transparent',
                'destaque' => '#f59e0b', 'destaque_texto' => '#1f1300',
            ],
            'escuro' => [
                'fundo' => 'linear-gradient(180deg,#05314d 0%,#021522 100%)', 'texto' => '#e6f6ff', 'suave' => '#8cb8d3',
                'botao_fundo' => '#0ea5e9', 'botao_texto' => '#00121f', 'botao_borda' => 'transparent',
                'destaque' => '#fbbf24', 'destaque_texto' => '#1f1300',
            ],
        ],
        'grafite' => [
            'nome' => 'Grafite', 'plano' => 'gratis', 'descricao' => 'Preto e branco, contorno marcante.',
            'fonte' => 'mono', 'forma' => 'quadrado', 'estilo' => 'contorno', 'efeito' => null,
            'claro' => [
                'fundo' => '#ffffff', 'texto' => '#0a0a0a', 'suave' => '#525252',
                'botao_fundo' => 'transparent', 'botao_texto' => '#0a0a0a', 'botao_borda' => '#0a0a0a',
                'destaque' => '#0a0a0a', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => '#0a0a0a', 'texto' => '#fafafa', 'suave' => '#a3a3a3',
                'botao_fundo' => 'transparent', 'botao_texto' => '#fafafa', 'botao_borda' => '#fafafa',
                'destaque' => '#fafafa', 'destaque_texto' => '#0a0a0a',
            ],
        ],

        'aurora' => [
            'nome' => 'Aurora', 'plano' => 'pro', 'descricao' => 'Luzes que se movem atrás de botões de vidro.',
            'fonte' => 'sans', 'forma' => 'arredondado', 'estilo' => 'vidro', 'efeito' => 'aurora',
            'claro' => [
                'fundo' => '#f7f7ff', 'texto' => '#1a1446', 'suave' => '#5d5890',
                'botao_fundo' => 'rgba(255,255,255,.62)', 'botao_texto' => '#1a1446', 'botao_borda' => 'rgba(255,255,255,.9)',
                'destaque' => '#7c3aed', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => '#050716', 'texto' => '#f3f1ff', 'suave' => '#b4b0dc',
                'botao_fundo' => 'rgba(255,255,255,.08)', 'botao_texto' => '#f3f1ff', 'botao_borda' => 'rgba(255,255,255,.16)',
                'destaque' => '#a78bfa', 'destaque_texto' => '#120a2e',
            ],
        ],
        'neon' => [
            'nome' => 'Neon', 'plano' => 'pro', 'descricao' => 'Grade futurista com brilho neon.',
            'fonte' => 'mono', 'forma' => 'arredondado', 'estilo' => 'neon', 'efeito' => 'grade',
            'claro' => [
                'fundo' => '#fbf7ff', 'texto' => '#2a0a3d', 'suave' => '#7a4a94',
                'botao_fundo' => 'rgba(255,255,255,.85)', 'botao_texto' => '#9d0fb8', 'botao_borda' => '#e11bd6',
                'destaque' => '#e11bd6', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => '#05010f', 'texto' => '#e9fbff', 'suave' => '#8fb7c4',
                'botao_fundo' => 'rgba(5,1,15,.7)', 'botao_texto' => '#67f4ff', 'botao_borda' => '#22d3ee',
                'destaque' => '#ff2bd6', 'destaque_texto' => '#ffffff',
            ],
        ],
        'vidro' => [
            'nome' => 'Cristal', 'plano' => 'pro', 'descricao' => 'Vidro fosco sobre cores vibrantes.',
            'fonte' => 'sans', 'forma' => 'pilula', 'estilo' => 'vidro', 'efeito' => null,
            'claro' => [
                'fundo' => 'radial-gradient(60% 50% at 15% 10%,#a5f3fc 0%,transparent 60%),radial-gradient(60% 50% at 90% 30%,#f0abfc 0%,transparent 60%),radial-gradient(70% 60% at 50% 100%,#c4b5fd 0%,transparent 60%),#f8fafc',
                'texto' => '#0f172a', 'suave' => '#475569',
                'botao_fundo' => 'rgba(255,255,255,.55)', 'botao_texto' => '#0f172a', 'botao_borda' => 'rgba(255,255,255,.85)',
                'destaque' => '#0f172a', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => 'radial-gradient(60% 50% at 15% 10%,#0e7490 0%,transparent 60%),radial-gradient(60% 50% at 90% 30%,#86198f 0%,transparent 60%),radial-gradient(70% 60% at 50% 100%,#4338ca 0%,transparent 60%),#020617',
                'texto' => '#f8fafc', 'suave' => '#cbd5e1',
                'botao_fundo' => 'rgba(255,255,255,.10)', 'botao_texto' => '#f8fafc', 'botao_borda' => 'rgba(255,255,255,.22)',
                'destaque' => '#f8fafc', 'destaque_texto' => '#020617',
            ],
        ],
        'ouro' => [
            'nome' => 'Ouro', 'plano' => 'pro', 'descricao' => 'Luxo em preto e dourado.',
            'fonte' => 'serif', 'forma' => 'quadrado', 'estilo' => 'contorno', 'efeito' => 'brilho',
            'claro' => [
                'fundo' => 'linear-gradient(180deg,#fbf8f1 0%,#f3ecdc 100%)', 'texto' => '#1c1608', 'suave' => '#7a6a45',
                'botao_fundo' => 'transparent', 'botao_texto' => '#1c1608', 'botao_borda' => '#b8902f',
                'destaque' => '#b8902f', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => 'radial-gradient(90% 60% at 50% 0%,#2a2210 0%,#0a0906 65%)', 'texto' => '#f6ecd2', 'suave' => '#c2ad7c',
                'botao_fundo' => 'transparent', 'botao_texto' => '#f1d68a', 'botao_borda' => '#d4af37',
                'destaque' => '#d4af37', 'destaque_texto' => '#0a0906',
            ],
        ],
        'por-do-sol' => [
            'nome' => 'Pôr do sol', 'plano' => 'pro', 'descricao' => 'Laranja, rosa e roxo quentes.',
            'fonte' => 'sans', 'forma' => 'pilula', 'estilo' => 'sombra', 'efeito' => null,
            'claro' => [
                'fundo' => 'linear-gradient(165deg,#fed7aa 0%,#fbcfe8 50%,#ddd6fe 100%)', 'texto' => '#3b0d2e', 'suave' => '#7c3a5f',
                'botao_fundo' => 'rgba(255,255,255,.88)', 'botao_texto' => '#3b0d2e', 'botao_borda' => 'transparent',
                'destaque' => '#e1306c', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => 'linear-gradient(165deg,#7c2d12 0%,#831843 45%,#2e1065 100%)', 'texto' => '#fff1e6', 'suave' => '#f5c6d6',
                'botao_fundo' => 'rgba(255,255,255,.14)', 'botao_texto' => '#fff1e6', 'botao_borda' => 'rgba(255,255,255,.22)',
                'destaque' => '#fb923c', 'destaque_texto' => '#2b0b00',
            ],
        ],
        'editorial' => [
            'nome' => 'Editorial', 'plano' => 'pro', 'descricao' => 'Clássico de revista, com serifa.',
            'fonte' => 'serif', 'forma' => 'quadrado', 'estilo' => 'solido', 'efeito' => null,
            'claro' => [
                'fundo' => '#f3eee4', 'texto' => '#1c1917', 'suave' => '#6b5f52',
                'botao_fundo' => '#1c1917', 'botao_texto' => '#f3eee4', 'botao_borda' => 'transparent',
                'destaque' => '#b4532a', 'destaque_texto' => '#ffffff',
            ],
            'escuro' => [
                'fundo' => '#171412', 'texto' => '#efe8dc', 'suave' => '#a89c8c',
                'botao_fundo' => '#efe8dc', 'botao_texto' => '#171412', 'botao_borda' => 'transparent',
                'destaque' => '#e07a4a', 'destaque_texto' => '#171412',
            ],
        ],
    ],
];
