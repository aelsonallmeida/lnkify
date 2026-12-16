import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { OrgSwitcher } from '@/components/org-switcher';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { useCan } from '@/hooks/use-can';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Bell,
    Brush,
    Building,
    Building2,
    Crown,
    History,
    IdCard,
    LayoutDashboard,
    Megaphone,
    Palette,
    Settings,
    ShieldCheck,
    Smartphone,
    Sticker,
    UserCog,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

/** Menu lateral: só mostra o que existe e o que o usuário pode acessar. */
export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const can = useCan();

    const geral: NavItem[] = [
        { title: 'Visão geral', url: route('dashboard'), icon: LayoutDashboard },
        ...(can('content.view')
            ? [
                  { title: 'Minha página', url: route('studio.page'), icon: Smartphone },
                  { title: 'Cartão de visitas', url: route('studio.cards'), icon: IdCard },
                  { title: 'Temas', url: route('studio.page', { aba: 'aparencia' }), icon: Palette },
                  { title: 'Identidade da marca', url: route('studio.brand'), icon: Brush },
                  { title: 'Figurinhas', url: route('studio.stickers'), icon: Sticker },
              ]
            : []),
        { title: 'Assinatura', url: route('billing.index'), icon: Crown },
        { title: 'Notificações', url: route('notifications.index'), icon: Bell },
    ];
    const organizacao: NavItem[] = [
        ...(can('members.view') ? [{ title: 'Equipe', url: route('members.index'), icon: Users }] : []),
        { title: 'Organização', url: route('organization.edit'), icon: Building2 },
        ...(can('audit.view') ? [{ title: 'Auditoria', url: route('audit.index'), icon: History }] : []),
    ];
    const admin: NavItem[] = auth.user.is_super_admin
        ? [
              { title: 'Painel master', url: route('admin.dashboard'), icon: ShieldCheck },
              { title: 'Usuários', url: route('admin.users'), icon: UserCog },
              { title: 'Organizações', url: route('admin.organizations'), icon: Building },
              { title: 'Campanhas', url: route('admin.campaigns'), icon: Megaphone },
              { title: 'Configurações', url: route('admin.settings'), icon: Settings },
              { title: 'Auditoria global', url: route('admin.audit'), icon: History },
          ]
        : [];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="gap-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <OrgSwitcher />
            </SidebarHeader>

            <SidebarContent className="gap-4 pt-2">
                <NavMain items={geral} label="Geral" />
                <NavMain items={organizacao} label="Organização" />
                <NavMain items={admin} label="Plataforma" />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
