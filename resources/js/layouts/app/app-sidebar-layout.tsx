import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { FlashToaster } from '@/components/flash-toaster';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { router, usePage } from '@inertiajs/react';
import { Eye } from 'lucide-react';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    const { auth } = usePage<SharedData>().props;
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar">
                {auth.impersonando && (
                    <div className="bg-brand flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-sm font-medium text-white">
                        <span className="flex items-center gap-2">
                            <Eye className="size-4" /> Você está vendo o painel como <strong>{auth.user.name}</strong> (modo suporte)
                        </span>
                        <button
                            type="button"
                            onClick={() => router.post(route('impersonate.stop'))}
                            className="rounded-full bg-white/20 px-3 py-1 hover:bg-white/30"
                        >
                            Voltar ao painel master
                        </button>
                    </div>
                )}
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
            <FlashToaster />
        </AppShell>
    );
}
