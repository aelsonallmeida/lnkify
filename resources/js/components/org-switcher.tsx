import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { Building2, Check, ChevronsUpDown, Plus, User } from 'lucide-react';

/** Troca a organização (tenant) atual. A troca é validada no servidor. */
export function OrgSwitcher() {
    const { organizacao } = usePage<SharedData>().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();
    if (!organizacao) return null;
    const { atual, lista, papel } = organizacao;

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent border-sidebar-border border bg-transparent"
                            data-test="org-switcher"
                        >
                            <span className="bg-accent text-accent-foreground flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold">
                                {atual.personal ? <User className="size-4" /> : atual.name.slice(0, 2).toUpperCase()}
                            </span>
                            <span className="grid flex-1 text-left leading-tight">
                                <span className="truncate text-sm font-medium">{atual.name}</span>
                                <span className="text-muted-foreground truncate text-xs">{papel?.name}</span>
                            </span>
                            <ChevronsUpDown className="text-muted-foreground ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-xl"
                        align="start"
                        side={isMobile ? 'bottom' : state === 'collapsed' ? 'right' : 'bottom'}
                    >
                        <DropdownMenuLabel className="text-muted-foreground text-xs">Suas organizações</DropdownMenuLabel>
                        {lista.map((o) => (
                            <DropdownMenuItem
                                key={o.id}
                                className="gap-2"
                                onSelect={() => o.id !== atual.id && router.post(route('organizations.switch', o.id))}
                            >
                                {o.personal ? <User className="size-4" /> : <Building2 className="size-4" />}
                                <span className="flex-1 truncate">{o.name}</span>
                                {o.id === atual.id && <Check className="text-primary size-4" />}
                            </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={route('organizations.create')} className="gap-2">
                                <Plus className="size-4" /> Nova organização
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
