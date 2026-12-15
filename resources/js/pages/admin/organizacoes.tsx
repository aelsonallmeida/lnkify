import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { data } from '@/lib/formatar';
import { type Paginado } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ExternalLink, Search } from 'lucide-react';
import { useState } from 'react';

type O = {
    id: number;
    nome: string;
    plano: string;
    pessoal: boolean;
    dono: { name: string; email: string } | null;
    membros: number;
    pagina: { slug: string; url: string; visitas: number; publicada: boolean } | null;
    criadaEm: string;
};

/** Organizações (clientes) e os seus planos. A cobrança automática chega numa fase futura. */
export default function Organizacoes({
    organizacoes,
    planos,
    filtros,
}: {
    organizacoes: Paginado<O>;
    planos: Record<string, string>;
    filtros: { busca: string };
}) {
    const [busca, setBusca] = useState(filtros.busca);

    const mudarPlano = (o: O, plano: string) => {
        if (plano === o.plano) return;
        if (!confirm(`Mudar o plano de “${o.nome}” para ${planos[plano]}?`)) return;
        router.post(route('admin.organizations.plan', o.id), { plano }, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Organizações', href: route('admin.organizations') }]}>
            <Head title="Organizações" />
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Organizações"
                    descricao="Cada cliente tem um espaço. Aqui você vê a página de cada um e define o plano (libera os temas Pro)."
                />
                <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get(route('admin.organizations'), { busca }, { preserveState: true, replace: true });
                    }}
                >
                    <div className="relative flex-1">
                        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input
                            className="pl-9"
                            placeholder="Buscar por nome ou e-mail do dono"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>
                    <Button type="submit">Buscar</Button>
                </form>

                <div className="surface overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-left text-xs tracking-wide uppercase">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Organização</th>
                                    <th className="px-4 py-3 font-medium">Página</th>
                                    <th className="px-4 py-3 font-medium">Visitas</th>
                                    <th className="px-4 py-3 font-medium">Membros</th>
                                    <th className="px-4 py-3 font-medium">Criada</th>
                                    <th className="px-4 py-3 font-medium">Plano</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {organizacoes.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                                            Nenhuma organização encontrada.
                                        </td>
                                    </tr>
                                )}
                                {organizacoes.data.map((o) => (
                                    <tr key={o.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium">{o.nome}</p>
                                            <p className="text-muted-foreground text-xs">{o.dono ? `${o.dono.name} · ${o.dono.email}` : '—'}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            {o.pagina ? (
                                                <a
                                                    href={o.pagina.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 font-mono text-xs hover:underline"
                                                >
                                                    /{o.pagina.slug} <ExternalLink className="size-3" />
                                                </a>
                                            ) : (
                                                <span className="text-muted-foreground text-xs">Ainda não criou</span>
                                            )}
                                            {o.pagina && !o.pagina.publicada && (
                                                <Badge variant="outline" className="ml-2">
                                                    Fora do ar
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 tabular-nums">{o.pagina?.visitas ?? 0}</td>
                                        <td className="px-4 py-3 tabular-nums">{o.membros}</td>
                                        <td className="text-muted-foreground px-4 py-3">{data(o.criadaEm)}</td>
                                        <td className="px-4 py-3">
                                            <select
                                                aria-label={`Plano de ${o.nome}`}
                                                value={o.plano}
                                                onChange={(e) => mudarPlano(o, e.target.value)}
                                                className="border-input bg-background h-9 rounded-md border px-2 text-sm"
                                            >
                                                {Object.entries(planos).map(([k, v]) => (
                                                    <option key={k} value={k}>
                                                        {v}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-4 pb-4">
                        <Pagination p={organizacoes} />
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
