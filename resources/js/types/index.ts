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
