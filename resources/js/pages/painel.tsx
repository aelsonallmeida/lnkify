import { EmptyState } from '@/components/empty-state';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { data, relativo } from '@/lib/formatar';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Activity, ArrowRight, Building2, CalendarDays, Circle, CircleCheck, MailPlus, ShieldCheck, Users } from 'lucide-react';

interface Props {
    resumo: { membros: number; convitesPendentes: number; papel: string | null; organizacoes: number; criadaEm: string };
    passos: { id: string; feito: boolean; titulo: string; link: string }[];
    atividade: { id: number; acao: string; quem: string; quando: string }[];
}

export default function Painel({ resumo, passos, atividade }: Props) {
    const { auth, organizacao } = usePage<SharedData>().props;
    const feitos = passos.filter((p) => p.feito).length;
    const primeiroNome = auth.user.name.split(' ')[0];

    return (
        <AppLayout breadcrumbs={[{ title: 'Visão geral', href: route('dashboard') }]}>
            <Head title="Visão geral" />
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 md:p-8">
                <section className="surface relative overflow-hidden p-6 md:p-8">
                    <div className="bg-brand pointer-events-none absolute -top-24 -right-24 size-72 rounded-full opacity-20 blur-3xl" />
                    <p className="text-primary text-sm font-medium">{organizacao?.atual.name}</p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Olá, {primeiroNome}.</h1>
                    <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed">
                        Bem-vindo ao Lnkify Studio. Monte sua página em “Minha página”, escolha um tema e compartilhe um link só.
                    </p>
                </section>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        rotulo="Membros na equipe"
                        valor={resumo.membros}
                        icone={Users}
                        destaque
                        detalhe={resumo.convitesPendentes ? `${resumo.convitesPendentes} convite(s) pendente(s)` : 'Nenhum convite pendente'}
                    />
                    <StatCard
                        rotulo="Seu papel"
                        valor={<span className="text-xl">{resumo.papel ?? '—'}</span>}
                        icone={ShieldCheck}
                        detalhe="Nesta organização"
                    />
                    <StatCard rotulo="Suas organizações" valor={resumo.organizacoes} icone={Building2} detalhe="Troque pelo menu lateral" />
                    <StatCard rotulo="Organização criada em" valor={<span className="text-xl">{data(resumo.criadaEm)}</span>} icone={CalendarDays} />
                </div>

                <div className="grid gap-6 lg:grid-cols-5">
                    <section className="surface p-6 lg:col-span-2">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold">Primeiros passos</h2>
                            <span className="text-muted-foreground text-sm tabular-nums">
                                {feitos}/{passos.length}
                            </span>
                        </div>
                        <div className="bg-muted mt-3 h-1.5 overflow-hidden rounded-full">
                            <div className="bg-brand h-full rounded-full transition-all" style={{ width: `${(feitos / passos.length) * 100}%` }} />
                        </div>
                        <ul className="mt-5 space-y-1">
                            {passos.map((p) => (
                                <li key={p.id}>
                                    <Link href={p.link} className="hover:bg-accent group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm">
                                        {p.feito ? (
                                            <CircleCheck className="text-success size-5" />
                                        ) : (
                                            <Circle className="text-muted-foreground size-5" />
                                        )}
                                        <span className={cn('flex-1', p.feito && 'text-muted-foreground line-through')}>{p.titulo}</span>
                                        {!p.feito && (
                                            <ArrowRight className="text-muted-foreground size-4 opacity-0 transition group-hover:opacity-100" />
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="surface p-6 lg:col-span-3">
                        <div className="flex items-center justify-between">
                            <h2 className="font-semibold">Atividade recente</h2>
                            {organizacao?.permissoes.includes('audit.view') && (
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={route('audit.index')}>
                                        Ver tudo <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            )}
                        </div>
                        {atividade.length === 0 ? (
                            <EmptyState
                                icon={Activity}
                                titulo="Nada por aqui ainda"
                                texto="As ações da equipe aparecem aqui assim que acontecerem."
                                className="mt-4"
                            />
                        ) : (
                            <ol className="mt-4 space-y-4">
                                {atividade.map((a) => (
                                    <li key={a.id} className="flex items-start gap-3 text-sm">
                                        <span className="bg-accent text-accent-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
                                            {a.quem.slice(0, 1).toUpperCase()}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p>
                                                <span className="font-medium">{a.quem}</span>{' '}
                                                <span className="text-muted-foreground">— {a.acao.toLowerCase()}</span>
                                            </p>
                                            <p className="text-muted-foreground text-xs">{relativo(a.quando)}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </div>

                {organizacao?.atual.personal && (
                    <section className="surface flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
                        <span className="bg-accent text-accent-foreground flex size-11 items-center justify-center rounded-2xl">
                            <MailPlus className="size-5" />
                        </span>
                        <div className="flex-1">
                            <h2 className="font-semibold">Vai trabalhar com uma equipe?</h2>
                            <p className="text-muted-foreground text-sm">
                                Seu espaço pessoal é só seu. Crie uma organização para convidar pessoas e definir permissões.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href={route('organizations.create')}>Criar organização</Link>
                        </Button>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
