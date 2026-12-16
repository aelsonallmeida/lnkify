import type { FonteTema, ModeloCartao, PaletaCartao, PaletaTema, TemaPagina } from '@/types';

/* ---------- tipos ---------- */
export interface CustomPagina {
    [campo: string]: string | number | boolean | undefined;
    layout?: 'classico' | 'capa' | 'hero' | 'cartao';
    fonte?: FonteTema;
    titulo?: FonteTema;
    forma?: TemaPagina['forma'];
    estilo?: TemaPagina['estilo'];
    efeito?: 'nenhum' | 'aurora' | 'grade' | 'brilho' | 'estrelas' | 'pontos' | 'holografico' | 'synthwave';
    fundo_tipo?: 'tema' | 'cor' | 'gradiente' | 'imagem';
    fundo_cor1?: string;
    fundo_cor2?: string;
    fundo_angulo?: number;
    escurecer?: number;
    texto?: string;
    suave?: string;
    botao_fundo?: string;
    botao_texto?: string;
    botao_borda?: string;
    destaque?: string;
    destaque_texto?: string;
    cartao?: string;
    avatar?: 'circulo' | 'quadrado';
    icones?: 'tema' | 'coloridos';
    logo?: boolean;
}

export interface CustomCartao {
    [campo: string]: string | number | boolean | undefined;
    layout?: ModeloCartao['layout'];
    fonte?: FonteTema;
    titulo?: FonteTema;
    fundo?: string;
    capa1?: string;
    capa2?: string;
    cartao?: string;
    texto?: string;
    suave?: string;
    destaque?: string;
    destaque_texto?: string;
    borda?: string;
    icone_fundo?: string;
    icones?: 'tema' | 'coloridos';
    logo?: boolean;
}

export interface Marca {
    [campo: string]: string | undefined;
    nome?: string;
    primaria?: string;
    secundaria?: string;
    fundo?: string;
    texto?: string;
    fonte_titulo?: FonteTema;
    fonte_texto?: FonteTema;
}

export interface ExtrasVisuais {
    fundoImagem?: string | null;
    escurecer?: number;
    avatar?: 'circulo' | 'quadrado';
    icones?: 'tema' | 'coloridos';
    logo?: string | null;
    /** cores próprias: o modo claro/escuro deixa de fazer sentido */
    coresFixas?: boolean;
}

/* ---------- cores ---------- */
const hexValido = (v?: string | null): v is string => !!v && /^#[0-9a-f]{6}$/i.test(v);

export function luminancia(hex: string) {
    const h = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const contraste = (hex: string) => (luminancia(hex) > 0.6 ? '#0b0b0f' : '#ffffff');

/** Mistura duas cores (t = 0 → a, 1 → b). */
export function misturar(a: string, b: string, t: number) {
    const pa = [0, 2, 4].map((i) => parseInt(a.slice(1 + i, 3 + i), 16));
    const pb = [0, 2, 4].map((i) => parseInt(b.slice(1 + i, 3 + i), 16));
    return (
        '#' +
        pa
            .map((v, i) =>
                Math.round(v + (pb[i] - v) * t)
                    .toString(16)
                    .padStart(2, '0'),
            )
            .join('')
    );
}

/** Cores das plataformas (só a cor — os desenhos dos ícones são próprios, não os logotipos oficiais). */
export const CORES_REDES: Record<string, string> = {
    instagram: '#e1306c',
    whatsapp: '#25d366',
    canal_whatsapp: '#25d366',
    tiktok: '#111111',
    youtube: '#ff0000',
    telegram: '#229ed9',
    kwai: '#ff7a00',
    threads: '#111111',
    facebook: '#1877f2',
    x: '#111111',
    linkedin: '#0a66c2',
    pinterest: '#e60023',
    twitch: '#9146ff',
    discord: '#5865f2',
    spotify: '#1db954',
    site: '#475569',
    email: '#ea580c',
    telefone: '#0ea5e9',
    musica: '#1db954',
    loja: '#f59e0b',
    agenda: '#6366f1',
    localizacao: '#ef4444',
    github: '#24292f',
    pix: '#32bcad',
};

/* ---------- página ---------- */
export function aplicarCustomPagina(
    tema: TemaPagina,
    c: CustomPagina | null | undefined,
    fundoImagem?: string | null,
    logo?: string | null,
): { tema: TemaPagina; extras: ExtrasVisuais } {
    if (!c) return { tema, extras: {} };
    const cores: Partial<PaletaTema> = {};
    (['texto', 'suave', 'botao_fundo', 'botao_texto', 'botao_borda', 'destaque', 'destaque_texto', 'cartao'] as const).forEach((k) => {
        if (hexValido(c[k])) cores[k] = c[k];
    });
    if (hexValido(c.destaque) && !hexValido(c.destaque_texto)) cores.destaque_texto = contraste(c.destaque);
    if (hexValido(c.botao_fundo) && !hexValido(c.botao_texto)) cores.botao_texto = contraste(c.botao_fundo);

    let fundo: string | undefined;
    if (c.fundo_tipo === 'cor' && hexValido(c.fundo_cor1)) fundo = c.fundo_cor1;
    if (c.fundo_tipo === 'gradiente' && hexValido(c.fundo_cor1) && hexValido(c.fundo_cor2))
        fundo = `linear-gradient(${c.fundo_angulo ?? 160}deg, ${c.fundo_cor1}, ${c.fundo_cor2})`;
    if (c.fundo_tipo === 'imagem') fundo = hexValido(c.fundo_cor1) ? c.fundo_cor1 : '#111111';
    if (fundo) cores.fundo = fundo;
    if (fundo && (hexValido(c.fundo_cor1) || hexValido(c.fundo_cor2))) {
        const base = hexValido(c.fundo_cor1) ? c.fundo_cor1 : '#ffffff';
        cores.capa = hexValido(c.fundo_cor2) ? `linear-gradient(135deg, ${c.fundo_cor2}, ${base})` : base;
    }

    const coresFixas = Object.keys(cores).length > 0;
    const efeito = c.efeito === 'nenhum' ? null : (c.efeito ?? tema.efeito);
    const novo: TemaPagina = {
        ...tema,
        layout: c.layout ?? tema.layout,
        fonte: c.fonte ?? tema.fonte,
        titulo: c.titulo ?? tema.titulo,
        forma: c.forma ?? tema.forma,
        estilo: c.estilo ?? tema.estilo,
        efeito,
        claro: { ...tema.claro, ...cores },
        escuro: { ...(coresFixas ? tema.claro : tema.escuro), ...cores },
    };
    return {
        tema: novo,
        extras: {
            fundoImagem: c.fundo_tipo === 'imagem' ? fundoImagem : null,
            escurecer: c.escurecer ?? 35,
            avatar: c.avatar,
            icones: c.icones,
            logo: c.logo ? logo : null,
            coresFixas,
        },
    };
}

/** Monta uma personalização completa a partir da identidade da marca. */
export function paginaDaMarca(m: Marca, atual: CustomPagina = {}): CustomPagina {
    const fundo = hexValido(m.fundo) ? m.fundo : '#ffffff';
    const texto = hexValido(m.texto) ? m.texto : contraste(fundo);
    const primaria = hexValido(m.primaria) ? m.primaria : '#2f7bff';
    const secundaria = hexValido(m.secundaria) ? m.secundaria : primaria;
    return {
        ...atual,
        fundo_tipo: 'cor',
        fundo_cor1: fundo,
        fundo_cor2: secundaria,
        texto,
        suave: misturar(texto, fundo, 0.35),
        botao_fundo: primaria,
        botao_texto: contraste(primaria),
        botao_borda: misturar(primaria, '#000000', 0.15),
        destaque: secundaria,
        destaque_texto: contraste(secundaria),
        cartao: luminancia(fundo) > 0.5 ? '#ffffff' : misturar(fundo, '#ffffff', 0.06),
        fonte: m.fonte_texto ?? atual.fonte,
        titulo: m.fonte_titulo ?? atual.titulo,
        logo: true,
    };
}

/* ---------- cartão ---------- */
export function aplicarCustomCartao(
    modelo: ModeloCartao,
    c: CustomCartao | null | undefined,
): { modelo: ModeloCartao; coresFixas: boolean; icones?: 'tema' | 'coloridos' } {
    if (!c) return { modelo, coresFixas: false };
    const cores: Partial<PaletaCartao> = {};
    (['fundo', 'cartao', 'texto', 'suave', 'destaque', 'destaque_texto', 'borda', 'icone_fundo'] as const).forEach((k) => {
        if (hexValido(c[k])) cores[k] = c[k];
    });
    if (hexValido(c.destaque) && !hexValido(c.destaque_texto)) cores.destaque_texto = contraste(c.destaque);
    if (hexValido(c.capa1)) cores.capa = hexValido(c.capa2) ? `linear-gradient(135deg, ${c.capa1}, ${c.capa2})` : c.capa1;
    const coresFixas = Object.keys(cores).length > 0;
    return {
        modelo: {
            ...modelo,
            layout: c.layout ?? modelo.layout,
            fonte: c.fonte ?? modelo.fonte,
            titulo: c.titulo ?? modelo.titulo,
            claro: { ...modelo.claro, ...cores },
            escuro: { ...(coresFixas ? modelo.claro : modelo.escuro), ...cores },
        },
        coresFixas,
        icones: c.icones,
    };
}

export function cartaoDaMarca(m: Marca, atual: CustomCartao = {}): CustomCartao {
    const fundo = hexValido(m.fundo) ? m.fundo : '#f8fafc';
    const texto = hexValido(m.texto) ? m.texto : contraste(fundo);
    const primaria = hexValido(m.primaria) ? m.primaria : '#2f7bff';
    const secundaria = hexValido(m.secundaria) ? m.secundaria : primaria;
    const claroFundo = luminancia(fundo) > 0.5;
    return {
        ...atual,
        fundo,
        capa1: primaria,
        capa2: secundaria,
        cartao: claroFundo ? '#ffffff' : misturar(fundo, '#ffffff', 0.06),
        texto,
        suave: misturar(texto, fundo, 0.4),
        destaque: primaria,
        destaque_texto: contraste(primaria),
        borda: misturar(fundo, texto, 0.12),
        icone_fundo: misturar(fundo, primaria, 0.12),
        fonte: m.fonte_texto ?? atual.fonte,
        titulo: m.fonte_titulo ?? atual.titulo,
        logo: true,
    };
}
