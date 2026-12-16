import { EmptyState } from '@/components/empty-state';
import { Pagination } from '@/components/pagination';
import { dataHora } from '@/lib/formatar';
import { type Paginado } from '@/types';
import { History } from 'lucide-react';

export type LinhaAuditoria = {
    id: number;
    acao: string;
    rotulo: string;
    quem: { name: string; email: string } | null;
    meta: Record<string, unknown> | null;
    ip: string | null;
    quando: string;
    organizacao?: string | null;
};

const detalhe = (m: Record<string, unknown> | null) =>
    m
        ? Object.entries(m)
              .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${Array.isArray(v) ? v.join(' → ') : String(v)}`)
              .join(' · ')
        : '';

export function AuditTable({ logs, mostrarOrganizacao = false }: { logs: Paginado<LinhaAuditoria>; mostrarOrganizacao?: boolean }) {
    if (!logs.data.length) return <EmptyState icon={History} titulo="Nenhum registro" texto="Não há eventos com esses filtros." />;
    return (
        <div className="surface overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground text-left text-xs tracking-wide uppercase">
                        <tr>
                            <th className="px-4 py-3 font-medium">Quando</th>
                            <th className="px-4 py-3 font-medium">Quem</th>
                            <th className="px-4 py-3 font-medium">Ação</th>
                            {mostrarOrganizacao && <th className="px-4 py-3 font-medium">Organização</th>}
                            <th className="px-4 py-3 font-medium">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {logs.data.map((l) => (
                            <tr key={l.id} className="align-top">
                                <td className="text-muted-foreground px-4 py-3 whitespace-nowrap tabular-nums">{dataHora(l.quando)}</td>
                                <td className="px-4 py-3">
                                    {l.quem ? (
                                        <>
                                            <p className="font-medium">{l.quem.name}</p>
                                            <p className="text-muted-foreground text-xs">{l.quem.email}</p>
                                        </>
                                    ) : (
                                        <span className="text-muted-foreground">—</span>
                                    )}
                                </td>
                                <td className="px-4 py-3">
                                    <p>{l.rotulo}</p>
                                    {l.meta && <p className="text-muted-foreground mt-0.5 text-xs break-words">{detalhe(l.meta)}</p>}
                                </td>
                                {mostrarOrganizacao && <td className="text-muted-foreground px-4 py-3">{l.organizacao ?? '—'}</td>}
                                <td className="text-muted-foreground px-4 py-3 font-mono text-xs">{l.ip ?? '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="px-4 pb-4">
                <Pagination p={logs} />
            </div>
        </div>
    );
}

export const FILTROS_AUDITORIA = [
    { v: '', t: 'Todos os eventos' },
    { v: 'auth.', t: 'Acessos e login' },
    { v: 'member.', t: 'Equipe' },
    { v: 'organization.', t: 'Organização' },
    { v: 'account.', t: 'Conta' },
    { v: 'admin.', t: 'Administração' },
];
