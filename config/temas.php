<?php

/*
| Temas da Lnkify Page.
| plano: 'gratis' (todos os planos) ou 'pro' (planos pagos).
| Cada tema tem paleta para o modo claro e para o escuro.
|   layout: classico | capa (faixa/foto de capa) | hero (foto grande no topo) | cartao (conteúdo num cartão flutuante)
|   fonte/titulo: sans | serif | mono | moderna (Outfit) | elegante (Playfair) | grotesca (Space Grotesk) | display (Bebas Neue)
|   forma:  pilula | arredondado | quadrado
|   estilo: solido | sombra | contorno | vidro | neon | brutal | gradiente | 3d
|   efeito: null | aurora | grade | brilho | estrelas | holografico | synthwave | pontos
|   paleta.capa (opcional): fundo da faixa de capa quando não há foto de capa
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

        /* ---------- Fase 5: temas com layout premium ---------- */
        'natureza' => [
            'nome' => 'Natureza', 'plano' => 'gratis', 'descricao' => 'Verde orgânico num cartão flutuante.',
            'layout' => 'cartao', 'fonte' => 'moderna', 'titulo' => 'moderna', 'forma' => 'arredondado', 'estilo' => 'solido', 'efeito' => 'pontos',
            'claro' => ['fundo' => '#e7efe3', 'texto' => '#1f3320', 'suave' => '#5a6f57', 'botao_fundo' => '#2f5d34', 'botao_texto' => '#f3f8ef', 'botao_borda' => 'transparent', 'destaque' => '#c2683a', 'destaque_texto' => '#ffffff', 'cartao' => '#fbfdf9', 'capa' => 'linear-gradient(135deg,#7fa37a,#2f5d34)'],
            'escuro' => ['fundo' => '#0f1a10', 'texto' => '#e8f2e3', 'suave' => '#9fb59a', 'botao_fundo' => '#9bc48f', 'botao_texto' => '#0f1a10', 'botao_borda' => 'transparent', 'destaque' => '#e59866', 'destaque_texto' => '#1b0d04', 'cartao' => '#162418', 'capa' => 'linear-gradient(135deg,#2f5d34,#0f1a10)'],
        ],
        'cafe' => [
            'nome' => 'Café', 'plano' => 'gratis', 'descricao' => 'Tons quentes e serifa aconchegante.',
            'layout' => 'capa', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'arredondado', 'estilo' => 'sombra', 'efeito' => null,
            'claro' => ['fundo' => '#f6efe6', 'texto' => '#2b1d14', 'suave' => '#7b6352', 'botao_fundo' => '#fffaf3', 'botao_texto' => '#2b1d14', 'botao_borda' => '#ead9c6', 'destaque' => '#7a4b2a', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(135deg,#c79a6b,#7a4b2a)'],
            'escuro' => ['fundo' => '#17100b', 'texto' => '#f3e6d8', 'suave' => '#bfa58c', 'botao_fundo' => '#24180f', 'botao_texto' => '#f3e6d8', 'botao_borda' => '#3a2819', 'destaque' => '#d9a273', 'destaque_texto' => '#1a0f07', 'capa' => 'linear-gradient(135deg,#7a4b2a,#2b1d14)'],
        ],
        'magazine' => [
            'nome' => 'Magazine', 'plano' => 'pro', 'descricao' => 'Capa de revista: sua foto grande no topo.',
            'layout' => 'hero', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'quadrado', 'estilo' => 'contorno', 'efeito' => null,
            'claro' => ['fundo' => '#f7f3ec', 'texto' => '#141210', 'suave' => '#6b645b', 'botao_fundo' => 'transparent', 'botao_texto' => '#141210', 'botao_borda' => '#141210', 'destaque' => '#141210', 'destaque_texto' => '#f7f3ec', 'capa' => 'linear-gradient(160deg,#3a3229,#141210)'],
            'escuro' => ['fundo' => '#0e0d0c', 'texto' => '#f4efe7', 'suave' => '#a8a096', 'botao_fundo' => 'transparent', 'botao_texto' => '#f4efe7', 'botao_borda' => '#f4efe7', 'destaque' => '#f4efe7', 'destaque_texto' => '#0e0d0c', 'capa' => 'linear-gradient(160deg,#3a3229,#0e0d0c)'],
        ],
        'brutal' => [
            'nome' => 'Brutal', 'plano' => 'pro', 'descricao' => 'Neo-brutalismo: contorno grosso e sombra dura.',
            'layout' => 'classico', 'fonte' => 'grotesca', 'titulo' => 'grotesca', 'forma' => 'arredondado', 'estilo' => 'brutal', 'efeito' => null,
            'claro' => ['fundo' => '#ffe14d', 'texto' => '#0a0a0a', 'suave' => '#3d3a1f', 'botao_fundo' => '#ffffff', 'botao_texto' => '#0a0a0a', 'botao_borda' => '#0a0a0a', 'destaque' => '#ff5c8a', 'destaque_texto' => '#0a0a0a'],
            'escuro' => ['fundo' => '#141414', 'texto' => '#f5f5f5', 'suave' => '#b5b5b5', 'botao_fundo' => '#c6ff3d', 'botao_texto' => '#0a0a0a', 'botao_borda' => '#f5f5f5', 'destaque' => '#ff5c8a', 'destaque_texto' => '#0a0a0a'],
        ],
        'holografico' => [
            'nome' => 'Holográfico', 'plano' => 'pro', 'descricao' => 'Gradiente iridescente em movimento.',
            'layout' => 'classico', 'fonte' => 'moderna', 'titulo' => 'moderna', 'forma' => 'pilula', 'estilo' => 'vidro', 'efeito' => 'holografico',
            'claro' => ['fundo' => 'linear-gradient(120deg,#fbc2eb,#a6c1ee,#c2e9fb,#d4fc79,#fbc2eb)', 'texto' => '#1b1340', 'suave' => '#4b4373', 'botao_fundo' => 'rgba(255,255,255,.55)', 'botao_texto' => '#1b1340', 'botao_borda' => 'rgba(255,255,255,.9)', 'destaque' => '#1b1340', 'destaque_texto' => '#ffffff'],
            'escuro' => ['fundo' => 'linear-gradient(120deg,#41295a,#2f0743,#0f3443,#34e89e33,#41295a)', 'texto' => '#f5f0ff', 'suave' => '#cbbfe6', 'botao_fundo' => 'rgba(255,255,255,.1)', 'botao_texto' => '#f5f0ff', 'botao_borda' => 'rgba(255,255,255,.25)', 'destaque' => '#f5f0ff', 'destaque_texto' => '#1b1340'],
        ],
        'estrelas' => [
            'nome' => 'Noite estrelada', 'plano' => 'pro', 'descricao' => 'Céu com estrelas piscando.',
            'layout' => 'capa', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'pilula', 'estilo' => 'vidro', 'efeito' => 'estrelas',
            'claro' => ['fundo' => 'linear-gradient(180deg,#c7d2fe,#eef2ff)', 'texto' => '#1e1b4b', 'suave' => '#4c4a7a', 'botao_fundo' => 'rgba(255,255,255,.6)', 'botao_texto' => '#1e1b4b', 'botao_borda' => 'rgba(255,255,255,.9)', 'destaque' => '#4338ca', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(180deg,#312e81,#6366f1)'],
            'escuro' => ['fundo' => 'radial-gradient(120% 70% at 50% 0%,#1e1b4b,#050414 70%)', 'texto' => '#eef2ff', 'suave' => '#a5b4fc', 'botao_fundo' => 'rgba(255,255,255,.07)', 'botao_texto' => '#eef2ff', 'botao_borda' => 'rgba(165,180,252,.3)', 'destaque' => '#fde68a', 'destaque_texto' => '#1e1b4b', 'capa' => 'linear-gradient(180deg,#050414,#1e1b4b)'],
        ],
        'synthwave' => [
            'nome' => 'Retrô 80', 'plano' => 'pro', 'descricao' => 'Sol neon e grade synthwave.',
            'layout' => 'classico', 'fonte' => 'grotesca', 'titulo' => 'display', 'forma' => 'quadrado', 'estilo' => 'neon', 'efeito' => 'synthwave',
            'claro' => ['fundo' => 'linear-gradient(180deg,#ffd1f0 0%,#ffe9c7 55%,#fff5ea 100%)', 'texto' => '#3b0a45', 'suave' => '#7c3a83', 'botao_fundo' => 'rgba(255,255,255,.92)', 'botao_texto' => '#c2187a', 'botao_borda' => '#ff3fa4', 'destaque' => '#ff3fa4', 'destaque_texto' => '#ffffff'],
            'escuro' => ['fundo' => 'linear-gradient(180deg,#120024 0%,#2a0845 55%,#3d0a4f 100%)', 'texto' => '#ffe9ff', 'suave' => '#f5a9e6', 'botao_fundo' => 'rgba(18,0,36,.88)', 'botao_texto' => '#5ff5ff', 'botao_borda' => '#ff3fa4', 'destaque' => '#ffb703', 'destaque_texto' => '#2a0845'],
        ],
        'rose' => [
            'nome' => 'Rosé', 'plano' => 'pro', 'descricao' => 'Rosé gold delicado e elegante.',
            'layout' => 'capa', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'pilula', 'estilo' => 'gradiente', 'efeito' => 'brilho',
            'claro' => ['fundo' => '#fbf2ef', 'texto' => '#4a2a2a', 'suave' => '#8f6b66', 'botao_fundo' => '#f2c4b8', 'botao_texto' => '#4a2a2a', 'botao_borda' => 'transparent', 'destaque' => '#b76e79', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(135deg,#f6d5c9,#b76e79)'],
            'escuro' => ['fundo' => '#1a1012', 'texto' => '#f9e4de', 'suave' => '#cfa59c', 'botao_fundo' => '#5a2f35', 'botao_texto' => '#f9e4de', 'botao_borda' => 'transparent', 'destaque' => '#e8a598', 'destaque_texto' => '#2a1215', 'capa' => 'linear-gradient(135deg,#b76e79,#3a1d22)'],
        ],
        'esporte' => [
            'nome' => 'Esporte', 'plano' => 'pro', 'descricao' => 'Forte e com energia: foto grande e letras de impacto.',
            'layout' => 'hero', 'fonte' => 'grotesca', 'titulo' => 'display', 'forma' => 'quadrado', 'estilo' => '3d', 'efeito' => null,
            'claro' => ['fundo' => '#f4f4f5', 'texto' => '#09090b', 'suave' => '#52525b', 'botao_fundo' => '#09090b', 'botao_texto' => '#ffffff', 'botao_borda' => 'transparent', 'destaque' => '#e11d48', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(135deg,#e11d48,#09090b)'],
            'escuro' => ['fundo' => '#09090b', 'texto' => '#fafafa', 'suave' => '#a1a1aa', 'botao_fundo' => '#e11d48', 'botao_texto' => '#ffffff', 'botao_borda' => 'transparent', 'destaque' => '#facc15', 'destaque_texto' => '#09090b', 'capa' => 'linear-gradient(135deg,#9f1239,#09090b)'],
        ],

        /* ---------- Fase 6: modelos por segmento ---------- */
        'pastel' => [
            'nome' => 'Pastel', 'plano' => 'gratis', 'descricao' => 'Leve e delicado, tons de algodão-doce.',
            'layout' => 'classico', 'fonte' => 'moderna', 'titulo' => 'moderna', 'forma' => 'pilula', 'estilo' => 'sombra', 'efeito' => null,
            'claro' => ['fundo' => 'linear-gradient(180deg,#fde2f3 0%,#e0e7ff 100%)', 'texto' => '#3b2a4a', 'suave' => '#7a6a8a', 'botao_fundo' => '#ffffff', 'botao_texto' => '#3b2a4a', 'botao_borda' => '#f3d3ea', 'destaque' => '#c084fc', 'destaque_texto' => '#ffffff'],
            'escuro' => ['fundo' => 'linear-gradient(180deg,#2a1f3d 0%,#1a1d33 100%)', 'texto' => '#f3e8ff', 'suave' => '#c8b8dd', 'botao_fundo' => '#352a4d', 'botao_texto' => '#f3e8ff', 'botao_borda' => '#4a3d66', 'destaque' => '#f0abfc', 'destaque_texto' => '#2a0f33'],
        ],
        'preto' => [
            'nome' => 'Preto absoluto', 'plano' => 'gratis', 'descricao' => 'Contraste máximo, elegante e direto.',
            'layout' => 'classico', 'fonte' => 'grotesca', 'titulo' => 'grotesca', 'forma' => 'arredondado', 'estilo' => 'solido', 'efeito' => null,
            'claro' => ['fundo' => '#000000', 'texto' => '#ffffff', 'suave' => '#a3a3a3', 'botao_fundo' => '#ffffff', 'botao_texto' => '#000000', 'botao_borda' => '#ffffff', 'destaque' => '#facc15', 'destaque_texto' => '#000000'],
            'escuro' => ['fundo' => '#000000', 'texto' => '#ffffff', 'suave' => '#a3a3a3', 'botao_fundo' => '#141414', 'botao_texto' => '#ffffff', 'botao_borda' => '#2e2e2e', 'destaque' => '#facc15', 'destaque_texto' => '#000000'],
        ],
        'boutique' => [
            'nome' => 'Boutique', 'plano' => 'pro', 'descricao' => 'Loja de moda: creme, preto e dourado.',
            'layout' => 'capa', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'quadrado', 'estilo' => 'contorno', 'efeito' => null,
            'claro' => ['fundo' => '#faf7f2', 'texto' => '#1c1917', 'suave' => '#78716c', 'botao_fundo' => '#ffffff', 'botao_texto' => '#1c1917', 'botao_borda' => '#1c1917', 'destaque' => '#b45309', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(135deg,#e7d8c3,#a8875e)'],
            'escuro' => ['fundo' => '#141210', 'texto' => '#f5efe6', 'suave' => '#b9ad9c', 'botao_fundo' => '#1c1916', 'botao_texto' => '#f5efe6', 'botao_borda' => '#d6b98c', 'destaque' => '#d6b98c', 'destaque_texto' => '#141210', 'capa' => 'linear-gradient(135deg,#a8875e,#3a2f22)'],
        ],
        'beleza' => [
            'nome' => 'Beleza', 'plano' => 'pro', 'descricao' => 'Salões, estética e maquiagem.',
            'layout' => 'cartao', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'pilula', 'estilo' => 'solido', 'efeito' => 'brilho',
            'claro' => ['fundo' => 'linear-gradient(160deg,#fbe4ea,#f8d5c9)', 'texto' => '#4a1d2c', 'suave' => '#8f5c6a', 'botao_fundo' => '#fdf1f4', 'botao_texto' => '#4a1d2c', 'botao_borda' => '#f2c6d3', 'destaque' => '#be185d', 'destaque_texto' => '#ffffff', 'cartao' => '#ffffff', 'capa' => 'linear-gradient(135deg,#f9a8d4,#be185d)'],
            'escuro' => ['fundo' => 'linear-gradient(160deg,#2b0f1a,#1a0b10)', 'texto' => '#fde7ef', 'suave' => '#d9a5b8', 'botao_fundo' => '#3a1624', 'botao_texto' => '#fde7ef', 'botao_borda' => '#5a2438', 'destaque' => '#f472b6', 'destaque_texto' => '#2b0f1a', 'cartao' => '#220c15', 'capa' => 'linear-gradient(135deg,#be185d,#4a1d2c)'],
        ],
        'gourmet' => [
            'nome' => 'Gourmet', 'plano' => 'pro', 'descricao' => 'Restaurantes, cafés e delivery.',
            'layout' => 'hero', 'fonte' => 'moderna', 'titulo' => 'display', 'forma' => 'arredondado', 'estilo' => '3d', 'efeito' => null,
            'claro' => ['fundo' => '#fffbeb', 'texto' => '#3b0a0a', 'suave' => '#8a5a3c', 'botao_fundo' => '#991b1b', 'botao_texto' => '#fffbeb', 'botao_borda' => 'transparent', 'destaque' => '#facc15', 'destaque_texto' => '#3b0a0a', 'capa' => 'linear-gradient(135deg,#dc2626,#7f1d1d)'],
            'escuro' => ['fundo' => '#1a0a06', 'texto' => '#fff7ed', 'suave' => '#d6b49a', 'botao_fundo' => '#b91c1c', 'botao_texto' => '#fff7ed', 'botao_borda' => 'transparent', 'destaque' => '#facc15', 'destaque_texto' => '#1a0a06', 'capa' => 'linear-gradient(135deg,#7f1d1d,#1a0a06)'],
        ],
        'fitness' => [
            'nome' => 'Fitness', 'plano' => 'pro', 'descricao' => 'Academias e personal: preto e verde-limão.',
            'layout' => 'hero', 'fonte' => 'grotesca', 'titulo' => 'display', 'forma' => 'quadrado', 'estilo' => 'brutal', 'efeito' => null,
            'claro' => ['fundo' => '#f7fee7', 'texto' => '#0a0a0a', 'suave' => '#3f4a2a', 'botao_fundo' => '#ffffff', 'botao_texto' => '#0a0a0a', 'botao_borda' => '#0a0a0a', 'destaque' => '#84cc16', 'destaque_texto' => '#0a0a0a', 'capa' => 'linear-gradient(135deg,#65a30d,#0a0a0a)'],
            'escuro' => ['fundo' => '#0a0a0a', 'texto' => '#fafafa', 'suave' => '#a3a3a3', 'botao_fundo' => '#171717', 'botao_texto' => '#bef264', 'botao_borda' => '#bef264', 'destaque' => '#bef264', 'destaque_texto' => '#0a0a0a', 'capa' => 'linear-gradient(135deg,#3f6212,#0a0a0a)'],
        ],
        'imobiliaria' => [
            'nome' => 'Imobiliária', 'plano' => 'pro', 'descricao' => 'Corretores e construtoras: azul e confiança.',
            'layout' => 'capa', 'fonte' => 'sans', 'titulo' => 'moderna', 'forma' => 'arredondado', 'estilo' => 'sombra', 'efeito' => null,
            'claro' => ['fundo' => '#f1f5f9', 'texto' => '#0f172a', 'suave' => '#64748b', 'botao_fundo' => '#ffffff', 'botao_texto' => '#0f172a', 'botao_borda' => '#e2e8f0', 'destaque' => '#0f766e', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(135deg,#1e3a8a,#0f766e)'],
            'escuro' => ['fundo' => '#0b1220', 'texto' => '#f1f5f9', 'suave' => '#94a3b8', 'botao_fundo' => '#111a2e', 'botao_texto' => '#f1f5f9', 'botao_borda' => '#1e293b', 'destaque' => '#2dd4bf', 'destaque_texto' => '#042f2e', 'capa' => 'linear-gradient(135deg,#1e3a8a,#0b1220)'],
        ],
        'tech' => [
            'nome' => 'Tech', 'plano' => 'pro', 'descricao' => 'Startups e desenvolvedores: escuro com ciano.',
            'layout' => 'classico', 'fonte' => 'mono', 'titulo' => 'grotesca', 'forma' => 'arredondado', 'estilo' => 'contorno', 'efeito' => 'grade',
            'claro' => ['fundo' => '#f8fafc', 'texto' => '#0f172a', 'suave' => '#475569', 'botao_fundo' => '#ffffff', 'botao_texto' => '#0f172a', 'botao_borda' => '#7c3aed', 'destaque' => '#7c3aed', 'destaque_texto' => '#ffffff'],
            'escuro' => ['fundo' => '#0b1020', 'texto' => '#e2e8f0', 'suave' => '#94a3b8', 'botao_fundo' => '#0f172a', 'botao_texto' => '#67e8f9', 'botao_borda' => '#22d3ee', 'destaque' => '#7c3aed', 'destaque_texto' => '#ffffff'],
        ],
        'kids' => [
            'nome' => 'Infantil', 'plano' => 'pro', 'descricao' => 'Festas, brinquedos e escolinhas: alegre e redondo.',
            'layout' => 'cartao', 'fonte' => 'moderna', 'titulo' => 'moderna', 'forma' => 'pilula', 'estilo' => 'brutal', 'efeito' => 'pontos',
            'claro' => ['fundo' => '#e0f2fe', 'texto' => '#1e1b4b', 'suave' => '#4f46a5', 'botao_fundo' => '#fde047', 'botao_texto' => '#1e1b4b', 'botao_borda' => '#1e1b4b', 'destaque' => '#fb7185', 'destaque_texto' => '#1e1b4b', 'cartao' => '#ffffff', 'capa' => 'linear-gradient(90deg,#f472b6,#facc15,#4ade80,#38bdf8)'],
            'escuro' => ['fundo' => '#1e1b4b', 'texto' => '#fefce8', 'suave' => '#c7d2fe', 'botao_fundo' => '#facc15', 'botao_texto' => '#1e1b4b', 'botao_borda' => '#fefce8', 'destaque' => '#fb7185', 'destaque_texto' => '#1e1b4b', 'cartao' => '#2a2670', 'capa' => 'linear-gradient(90deg,#db2777,#ca8a04,#16a34a,#0284c7)'],
        ],
        'barbearia' => [
            'nome' => 'Barbearia', 'plano' => 'pro', 'descricao' => 'Clássico, madeira escura e dourado.',
            'layout' => 'capa', 'fonte' => 'grotesca', 'titulo' => 'display', 'forma' => 'quadrado', 'estilo' => 'contorno', 'efeito' => 'brilho',
            'claro' => ['fundo' => '#f3ede4', 'texto' => '#1f1712', 'suave' => '#6b5a4a', 'botao_fundo' => '#fbf8f3', 'botao_texto' => '#1f1712', 'botao_borda' => '#1f1712', 'destaque' => '#9a3412', 'destaque_texto' => '#fbf8f3', 'capa' => 'linear-gradient(135deg,#5b3a24,#1f1712)'],
            'escuro' => ['fundo' => '#14100c', 'texto' => '#f1e7d6', 'suave' => '#bfa98c', 'botao_fundo' => '#1d1712', 'botao_texto' => '#f1e7d6', 'botao_borda' => '#c9a227', 'destaque' => '#c9a227', 'destaque_texto' => '#14100c', 'capa' => 'linear-gradient(135deg,#5b3a24,#14100c)'],
        ],
        'igreja' => [
            'nome' => 'Comunidade', 'plano' => 'pro', 'descricao' => 'Igrejas, ONGs e projetos sociais: sereno e acolhedor.',
            'layout' => 'capa', 'fonte' => 'moderna', 'titulo' => 'elegante', 'forma' => 'arredondado', 'estilo' => 'sombra', 'efeito' => 'brilho',
            'claro' => ['fundo' => '#f0f7ff', 'texto' => '#1e2a44', 'suave' => '#5b6b88', 'botao_fundo' => '#ffffff', 'botao_texto' => '#1e2a44', 'botao_borda' => '#dbe7f7', 'destaque' => '#b7791f', 'destaque_texto' => '#ffffff', 'capa' => 'linear-gradient(180deg,#bfdbfe,#fef3c7)'],
            'escuro' => ['fundo' => '#0d1526', 'texto' => '#eef4ff', 'suave' => '#a7b6d1', 'botao_fundo' => '#152038', 'botao_texto' => '#eef4ff', 'botao_borda' => '#22304f', 'destaque' => '#f6c453', 'destaque_texto' => '#1e1406', 'capa' => 'linear-gradient(180deg,#1e3a8a,#0d1526)'],
        ],
    ],
];
