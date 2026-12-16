import { AuditTable, FILTROS_AUDITORIA, type LinhaAuditoria } from '@/components/audit-table';
import { PageHeader } from '@/components/page-header';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type Paginado } from '@/types';
import { Head, router } from '@inertiajs/react';

export default function AuditoriaGlobal({ logs, filtros }: { logs: Paginado<LinhaAuditoria>; filtros: { acao: string } }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Auditoria global', href: route('admin.audit') }]}>
            <Head title="Auditoria global" />
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Auditoria global"
                    descricao="Eventos de todas as organizações e da administração."
                    acoes={
                        <Select
                            value={filtros.acao || 'todos'}
                            onValueChange={(v) => router.get(route('admin.audit'), v === 'todos' ? {} : { acao: v }, { preserveState: true })}
                        >
                            <SelectTrigger className="w-56" aria-label="Filtrar eventos">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {FILTROS_AUDITORIA.map((f) => (
                                    <SelectItem key={f.v || 'todos'} value={f.v || 'todos'}>
                                        {f.t}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    }
                />
                <AuditTable logs={logs} mostrarOrganizacao />
            </div>
        </AppLayout>
    );
}
