import { PageHeader } from '@/components/page-header';
import { CartoesPlanos } from '@/components/planos/cartoes-planos';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { data, dataHora, reais } from '@/lib/formatar';
import type { PlanoInfo, SituacaoPlano } from '@/types';
import { Head, router } from '@inertiajs/react';
import { AlertTriangle, CalendarClock, Crown, RefreshCw, ShieldCheck } from 'lucide-react';

interface Pagamento {
    uuid: string;
    plano: string;
    periodo: string;
    valor: number;
    status: 'pendente' | 'aprovado' | 'recusado' | 'cancelado' | 'estornado';
    metodo: string | null;
    criadoEm: string;
    pagoEm: string | null;
}

interface Props {
    situacao: SituacaoPlano;
    planos: PlanoInfo[];
    toleranciaDias: number;
    pagamentoDisponivel: boolean;
    podePagar: boolean;
    sugerido: string | null;
    pagamentos: Pagamento[];
}

const STATUS: Record<Pagamento['status'], { nome: string; variante: 'secondary' | 'outline' | 'destructive' | 'default' }> = {
    aprovado: { nome: 'Aprovado', variante: 'default' },
    pendente: { nome: 'Aguardando', variante: 'secondary' },
    recusado: { nome: 'Recusado', variante: 'destructive' },
    cancelado: { nome: 'Cancelado', variante: 'outline' },
    estornado: { nome: 'Estornado', variante: 'outline' },
};

const METODOS: Record<string, string> = {
    credit_card: 'Cartão de crédito',
    debit_card: 'Cartão de débito',
    bank_transfer: 'Pix',
    ticket: 'Boleto',
    account_money: 'Saldo Mercado Pago',
};

export default function Assinatura({ situacao, planos, toleranciaDias, pagamentoDisponivel, podePagar, sugerido, pagamentos }: Props) {
    const dias = situacao.venceEm ? Math.ceil((new Date(situacao.venceEm).getTime() - Date.now()) / 86400000) : null;

    return (
        <AppLayout breadcrumbs={[{ title: 'Assinatura', href: route('billing.index') }]}>
            <Head title="Assinatura" />
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                <PageHeader titulo="Assinatura" descricao="Seu plano, pagamentos e renovação." />

                <section className="surface relative overflow-hidden p-6">
                    <div className="bg-brand absolute inset-x-0 top-0 h-1" />
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <span className="bg-accent text-accent-foreground flex size-12 items-center justify-center rounded-2xl">
                            <Crown className="size-6" />
                        </span>
                        <div className="flex-1">
                            <p className="text-muted-foreground text-sm">Plano atual</p>
                            <p className="text-2xl font-semibold">{situacao.nome}</p>
                        </div>
                        {situacao.pago && situacao.venceEm && (
                            <div className="flex items-center gap-2 text-sm">
                                <CalendarClock className="text-muted-foreground size-4" />
                                {dias !== null && dias >= 0 ? (
                                    <span>
                                        Válido até <strong>{data(situacao.venceEm)}</strong> (
                                        {dias === 0 ? 'vence hoje' : `${dias} ${dias === 1 ? 'dia' : 'dias'}`})
                                    </span>
                                ) : (
                                    <span>Venceu em {data(situacao.venceEm)}</span>
                                )}
                            </div>
                        )}
                        {situacao.pago && !situacao.venceEm && <Badge variant="secondary">Sem vencimento (cortesia)</Badge>}
                    </div>
                    {situacao.emTolerancia && (
                        <div className="border-warning/40 bg-warning/10 mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm">
                            <AlertTriangle className="text-warning mt-0.5 size-5 shrink-0" />
                            <p>
                                Seu plano venceu, mas você ainda tem até {toleranciaDias} dias de tolerância. Renove abaixo para não voltar ao Grátis
                                — nada da sua página é apagado.
                            </p>
                        </div>
                    )}
                    {situacao.pago && dias !== null && dias >= 0 && dias <= 7 && !situacao.emTolerancia && (
                        <p className="text-muted-foreground mt-4 text-sm">Renovando agora, os dias novos são somados ao que ainda resta.</p>
                    )}
                </section>

                <section>
                    <h2 className="mb-1 text-center text-2xl font-semibold tracking-tight">
                        {situacao.pago ? 'Renovar ou mudar de plano' : 'Escolha seu plano'}
                    </h2>
                    <p className="text-muted-foreground mb-6 text-center text-sm">
                        Pague por mês ou por ano. Sem fidelidade: se não renovar, volta ao Grátis sem perder nada.
                    </p>
                    <CartoesPlanos
                        planos={planos}
                        atual={situacao.chave}
                        recomendado={sugerido}
                        podePagar={podePagar}
                        pagamentoDisponivel={pagamentoDisponivel}
                    />
                </section>

                <section className="surface overflow-hidden">
                    <div className="flex items-center justify-between p-5">
                        <h2 className="font-semibold">Pagamentos</h2>
                        <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                            <ShieldCheck className="size-4" /> Processado pelo Mercado Pago
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-left text-xs tracking-wide uppercase">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Data</th>
                                    <th className="px-5 py-3 font-medium">Plano</th>
                                    <th className="px-5 py-3 font-medium">Valor</th>
                                    <th className="px-5 py-3 font-medium">Forma</th>
                                    <th className="px-5 py-3 font-medium">Situação</th>
                                    <th className="px-5 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {pagamentos.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground px-5 py-10 text-center">
                                            Nenhum pagamento ainda.
                                        </td>
                                    </tr>
                                )}
                                {pagamentos.map((p) => (
                                    <tr key={p.uuid}>
                                        <td className="px-5 py-3">{dataHora(p.criadoEm)}</td>
                                        <td className="px-5 py-3">
                                            {p.plano} <span className="text-muted-foreground">· {p.periodo}</span>
                                        </td>
                                        <td className="px-5 py-3 tabular-nums">{reais(p.valor)}</td>
                                        <td className="text-muted-foreground px-5 py-3">{p.metodo ? (METODOS[p.metodo] ?? p.metodo) : '—'}</td>
                                        <td className="px-5 py-3">
                                            <Badge variant={STATUS[p.status].variante}>{STATUS[p.status].nome}</Badge>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            {p.status === 'pendente' && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => router.post(route('billing.verify', p.uuid), {}, { preserveScroll: true })}
                                                >
                                                    <RefreshCw className="size-4" /> Já paguei
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
