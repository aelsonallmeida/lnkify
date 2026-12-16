import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { dataHora } from '@/lib/formatar';
import { cn } from '@/lib/utils';
import { type Notificacao, type Paginado } from '@/types';
import { Head, router } from '@inertiajs/react';
import { BellOff, CheckCheck } from 'lucide-react';

export default function Notificacoes({ notificacoes }: { notificacoes: Paginado<Notificacao> }) {
    const temNaoLidas = notificacoes.data.some((n) => !n.lida);
    return (
        <AppLayout breadcrumbs={[{ title: 'Notificações', href: route('notifications.index') }]}>
            <Head title="Notificações" />
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Notificações"
                    acoes={
                        temNaoLidas && (
                            <Button variant="outline" onClick={() => router.post(route('notifications.readAll'), {}, { preserveScroll: true })}>
                                <CheckCheck className="size-4" /> Marcar todas como lidas
                            </Button>
                        )
                    }
                />
                {notificacoes.data.length === 0 ? (
                    <EmptyState icon={BellOff} titulo="Nenhuma notificação" texto="Avisos sobre sua conta e sua equipe aparecem aqui." />
                ) : (
                    <ul className="surface divide-y overflow-hidden">
                        {notificacoes.data.map((n) => (
                            <li key={n.id}>
                                <button
                                    type="button"
                                    onClick={() => router.post(route('notifications.read', n.id), {}, { preserveScroll: true })}
                                    className={cn('hover:bg-accent flex w-full gap-4 px-5 py-4 text-left', !n.lida && 'bg-accent/40')}
                                >
                                    <span className={cn('mt-2 size-2 shrink-0 rounded-full', n.lida ? 'bg-border' : 'bg-primary')} />
                                    <span className="flex-1">
                                        <span className="block font-medium">{n.dados.titulo}</span>
                                        {n.dados.texto && <span className="text-muted-foreground mt-0.5 block text-sm">{n.dados.texto}</span>}
                                    </span>
                                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">{dataHora(n.quando)}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <Pagination p={notificacoes} />
            </div>
        </AppLayout>
    );
}
