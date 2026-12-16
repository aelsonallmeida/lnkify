import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
    impersonando?: boolean;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface OrgResumo {
    id: number;
    name: string;
    personal: boolean;
}

export interface Notificacao {
    id: string;
    dados: { titulo: string; texto?: string; link?: string | null; icone?: string };
    lida: boolean;
    quando: string;
}

export interface SharedData {
    name: string;
    auth: Auth;
    organizacao: {
        atual: { id: number; name: string; slug: string; personal: boolean; plan: string };
        papel: { slug: string; name: string } | null;
        permissoes: string[];
        lista: OrgResumo[];
    } | null;
    notificacoes: { naoLidas: number; recentes: Notificacao[] } | null;
    flash: { sucesso: string | null; erro: string | null };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    is_super_admin?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Paginado<T> {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

/* ---------- Lnkify Page ---------- */
export type ModoPagina = 'auto' | 'claro' | 'escuro';

export interface PaletaTema {
    cartao?: string;
    capa?: string;
    fundo: string;
    texto: string;
    suave: string;
    botao_fundo: string;
    botao_texto: string;
    botao_borda: string;
    destaque: string;
    destaque_texto: string;
}

export type FonteTema = 'sans' | 'serif' | 'mono' | 'moderna' | 'elegante' | 'grotesca' | 'display';

export interface TemaPagina {
    chave: string;
    nome: string;
    plano: 'gratis' | 'pro';
    descricao: string;
    layout?: 'classico' | 'capa' | 'hero' | 'cartao';
    fonte: FonteTema;
    titulo?: FonteTema;
    forma: 'pilula' | 'arredondado' | 'quadrado';
    estilo: 'solido' | 'sombra' | 'contorno' | 'vidro' | 'neon' | 'brutal' | 'gradiente' | '3d';
    efeito: 'aurora' | 'grade' | 'brilho' | 'estrelas' | 'holografico' | 'synthwave' | 'pontos' | null;
    claro: PaletaTema;
    escuro: PaletaTema;
}

export interface BotaoPagina {
    id: number | string;
    label: string;
    icon: string;
    highlight: boolean;
    href?: string;
    image?: string | null;
}

export interface RedePagina {
    rede: string;
    url: string;
}

export interface DadosPagina {
    slug: string;
    title: string;
    subtitle: string | null;
    bio: string | null;
    avatar: string | null;
    capa: string | null;
    accent: string | null;
    accentSalvo: string | null;
    imagensBotoes: boolean;
    custom: Record<string, unknown> | null;
    customSalvo: Record<string, unknown> | null;
    fundoImagem: string | null;
    fundoImagemSalva: string | null;
    logo: string | null;
    marca: Record<string, string> | null;
    theme: string;
    temaEfetivo: string;
    mode: ModoPagina;
    socials: Record<string, string>;
    published: boolean;
    views: number;
    url: string;
    marcaLnkify: boolean;
    verificado: boolean;
}

/* ---------- Planos ---------- */
export interface PlanoInfo {
    chave: string;
    nome: string;
    descricao: string;
    mensal: number;
    anual: number;
    destaque: boolean;
    lista: string[];
    recursos: string[];
}

export interface SituacaoPlano {
    chave: string;
    nome: string;
    contratado: string;
    pago: boolean;
    venceEm: string | null;
    periodo: string | null;
    emTolerancia: boolean;
    recursos: string[];
}

/* ---------- Cartão de visitas ---------- */
export interface PaletaCartao {
    fundo: string;
    capa: string;
    cartao: string;
    texto: string;
    suave: string;
    destaque: string;
    destaque_texto: string;
    borda: string;
    icone_fundo: string;
}

export interface ModeloCartao {
    chave: string;
    nome: string;
    plano: 'gratis' | 'pro';
    descricao: string;
    layout: 'capa' | 'centro' | 'lateral';
    fonte: FonteTema;
    titulo?: FonteTema;
    efeito: 'brilho' | 'grade' | 'aurora' | 'vidro' | null;
    claro: PaletaCartao;
    escuro: PaletaCartao;
}

export interface CartaoDados {
    id?: number;
    slug: string;
    url: string;
    name: string;
    role: string | null;
    company: string | null;
    about: string | null;
    foto: string | null;
    logo: string | null;
    phone: string | null;
    whatsapp: string | null;
    email: string | null;
    website: string | null;
    address: string | null;
    pix: string | null;
    template: string;
    modeloEfetivo: string;
    mode: ModoPagina;
    leadForm: boolean;
    showOnPage: boolean;
    published: boolean;
    marcaLnkify: boolean;
    verificado: boolean;
    links: Partial<Record<'telefone' | 'whatsapp' | 'email' | 'site' | 'endereco', string>>;
    redes: RedePagina[];
    custom?: Record<string, unknown> | null;
    customSalvo?: Record<string, unknown> | null;
    logoProprio?: string | null;
    socials?: Record<string, string>;
    views?: number;
    installs?: number;
    saves?: number;
    shares?: number;
}
