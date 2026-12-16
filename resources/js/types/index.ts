import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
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
    fundo: string;
    texto: string;
    suave: string;
    botao_fundo: string;
    botao_texto: string;
    botao_borda: string;
    destaque: string;
    destaque_texto: string;
}

export interface TemaPagina {
    chave: string;
    nome: string;
    plano: 'gratis' | 'pro';
    descricao: string;
    fonte: 'sans' | 'serif' | 'mono';
    forma: 'pilula' | 'arredondado' | 'quadrado';
    estilo: 'solido' | 'sombra' | 'contorno' | 'vidro' | 'neon';
    efeito: 'aurora' | 'grade' | 'brilho' | null;
    claro: PaletaTema;
    escuro: PaletaTema;
}

export interface BotaoPagina {
    id: number | string;
    label: string;
    icon: string;
    highlight: boolean;
    href?: string;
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
