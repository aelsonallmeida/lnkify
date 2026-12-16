import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ items = [], label }: { items: NavItem[]; label?: string }) {
    const page = usePage();
    const relativo = (url: string) => {
        const u = new URL(url, window.location.origin);
        return { caminho: u.pathname, completo: u.pathname + u.search };
    };
    /* acende só o item que melhor combina com a URL atual (Temas = /pagina?aba=aparencia vence Minha página; /admin/x vence /admin) */
    const pontos = (url: string) => {
        const { caminho, completo } = relativo(url);
        if (completo.includes('?')) return page.url === completo ? 1000 : -1;
        return page.url === caminho || page.url.startsWith(caminho + '/') || page.url.startsWith(caminho + '?') ? caminho.length : -1;
    };
    const melhor = Math.max(-1, ...items.map((i) => pontos(i.url)));
    const ativo = (url: string) => melhor >= 0 && pontos(url) === melhor;
    if (!items.length) return null;
    return (
        <SidebarGroup className="px-2 py-0">
            {label && <SidebarGroupLabel>{label}</SidebarGroupLabel>}
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild isActive={ativo(item.url)} tooltip={{ children: item.title }}>
                            <Link href={item.url} prefetch>
                                {item.icon && <item.icon />}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
