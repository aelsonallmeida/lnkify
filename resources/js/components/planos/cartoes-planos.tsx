import { Button } from '@/components/ui/button';
import { reais } from '@/lib/formatar';
import { cn } from '@/lib/utils';
import type { PlanoInfo } from '@/types';
import { router } from '@inertiajs/react';
import { Check, Crown, LoaderCircle } from 'lucide-react';
import { useState } from 'react';

interface Props {
    planos: PlanoInfo[];
    atual?: string;
    recomendado?: string | null;
    podePagar?: boolean;
    pagamentoDisponivel?: boolean;
    mostrarGratis?: boolean;
    compacto?: boolean;
}

/** Cartões de planos com alternância mensal/anual e botão que abre o checkout do Mercado Pago. */
export function CartoesPlanos({
    planos,
    atual,
    recomendado,
    podePagar = true,
    pagamentoDisponivel = true,
    mostrarGratis = true,
    compacto = false,
}: Props) {
    const [periodo, setPeriodo] = useState<'mensal' | 'anual'>('mensal');
    const [abrindo, setAbrindo] = useState<string | null>(null);
    const lista = planos.filter((p) => mostrarGratis || p.chave !== 'free');

    const assinar = (plano: string) => {
        setAbrindo(plano);
        router.post(route('billing.checkout'), { plano, periodo }, { onFinish: () => setAbrindo(null) });
    };

    return (
        <div>
            <div className="mb-6 flex justify-center">
                <div className="bg-muted inline-flex rounded-full p-1 text-sm font-medium">
                    {(['mensal', 'anual'] as const).map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => setPeriodo(p)}
                            className={cn('rounded-full px-4 py-1.5 transition', periodo === p ? 'bg-background shadow-sm' : 'text-muted-foreground')}
                        >
                            {p === 'mensal' ? 'Mensal' : 'Anual'}
                            {p === 'anual' && <span className="text-success ml-1.5 text-xs font-semibold">2 meses grátis</span>}
                        </button>
                    ))}
                </div>
            </div>
            <div className={cn('grid gap-4', lista.length >= 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-3')}>
                {lista.map((p) => {
                    const preco = periodo === 'mensal' ? p.mensal : p.anual;
                    const ehAtual = atual === p.chave;
                    const destacar = recomendado ? recomendado === p.chave : p.destaque;
                    return (
                        <div
                            key={p.chave}
                            className={cn(
                                'surface relative flex flex-col p-5',
                                destacar && 'border-primary/50 ring-primary/25 shadow-[0_20px_60px_-30px_hsl(var(--primary))] ring-2',
                            )}
                        >
                            {destacar && (
                                <span className="bg-brand absolute -top-3 left-5 flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white">
                                    <Crown className="size-3" /> {recomendado ? 'RECOMENDADO' : 'MAIS ESCOLHIDO'}
                                </span>
                            )}
                            <h3 className="text-lg font-semibold">{p.nome}</h3>
                            <p className="text-muted-foreground text-sm">{p.descricao}</p>
                            <p className="mt-4 text-3xl font-bold tracking-tight">
                                {preco > 0 ? reais(preco) : 'R$ 0'}
                                <span className="text-muted-foreground text-sm font-medium">
                                    {preco > 0 ? (periodo === 'mensal' ? '/mês' : '/ano') : '/sempre'}
                                </span>
                            </p>
                            {preco > 0 && periodo === 'anual' && <p className="text-muted-foreground text-xs">equivale a {reais(preco / 12)}/mês</p>}
                            {!compacto && (
                                <ul className="mt-4 flex-1 space-y-2 text-sm">
                                    {p.lista.map((item) => (
                                        <li key={item} className="flex gap-2">
                                            <Check className="text-primary mt-0.5 size-4 shrink-0" /> {item}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="mt-5">
                                {p.chave === 'free' ? (
                                    <Button variant="outline" className="w-full" disabled>
                                        {ehAtual ? 'Seu plano atual' : 'Grátis'}
                                    </Button>
                                ) : (
                                    <Button
                                        className={cn('w-full', destacar && 'bg-brand border-0 text-white hover:opacity-90')}
                                        variant={destacar ? 'default' : 'outline'}
                                        disabled={!podePagar || !pagamentoDisponivel || abrindo !== null}
                                        onClick={() => assinar(p.chave)}
                                    >
                                        {abrindo === p.chave && <LoaderCircle className="size-4 animate-spin" />}
                                        {ehAtual ? 'Renovar' : `Assinar ${p.nome}`}
                                    </Button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
            {!pagamentoDisponivel && (
                <p className="text-muted-foreground mt-4 text-center text-sm">O pagamento online ainda não foi ativado pelo administrador.</p>
            )}
            {pagamentoDisponivel && !podePagar && (
                <p className="text-muted-foreground mt-4 text-center text-sm">Só o proprietário da organização pode contratar planos.</p>
            )}
            {pagamentoDisponivel && (
                <p className="text-muted-foreground mt-4 text-center text-xs">
                    Pagamento seguro pelo Mercado Pago: Pix, cartão ou boleto. Liberação na hora após a aprovação.
                </p>
            )}
        </div>
    );
}
