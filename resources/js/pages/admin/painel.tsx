import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import AppLayout from '@/layouts/app-layout';
import { numero } from '@/lib/formatar';
import { Head } from '@inertiajs/react';
import { Activity, Ban, Building2, LogIn, MailWarning, ShieldAlert, UserPlus, Users } from 'lucide-react';

interface Props {
    indicadores: {
        usuarios: number;
        novos7d: number;
        ativos30d: number;
        suspensos: number;
        organizacoes: number;
        naoVerificados: number;
        loginsHoje: number;
        falhasHoje: number;
    };
    cadastrosPorDia: Record<string, number>;
}

/** Gráfico de barras dos últimos 14 dias (só dados reais; dias sem cadastro aparecem zerados). */
function Cadastros({ dados }: { dados: Record<string, number> }) {
    const dias = Array.from({ length: 14 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (13 - i));
        const chave = d.toLocaleDateString('sv-SE');
        return { chave, rotulo: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), total: Number(dados[chave] ?? 0) };
    });
    const max = Math.max(1, ...dias.map((d) => d.total));
    return (
        <div className="surface p-6">
            <h2 className="font-semibold">Novos cadastros · 14 dias</h2>
            <div className="mt-6 flex h-48 items-end gap-1.5" role="img" aria-label="Gráfico de cadastros por dia">
                {dias.map((d) => (
                    <div key={d.chave} className="group flex flex-1 flex-col items-center gap-2">
                        <span className="text-muted-foreground text-[11px] tabular-nums opacity-0 transition group-hover:opacity-100">{d.total}</span>
                        <div
                            className="bg-brand w-full rounded-t-md transition-all"
                            style={{ height: `${Math.max(2, (d.total / max) * 150)}px`, opacity: d.total ? 1 : 0.25 }}
                        />
                        <span className="text-muted-foreground text-[10px] tabular-nums">{d.rotulo}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function AdminPainel({ indicadores: i, cadastrosPorDia }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Painel master', href: route('admin.dashboard') }]}>
            <Head title="Painel master" />
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Painel master"
                    descricao="Visão da plataforma inteira. Receita, planos e assinaturas entram na fase de pagamentos."
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard rotulo="Usuários" valor={numero(i.usuarios)} icone={Users} destaque detalhe={`${numero(i.novos7d)} novos em 7 dias`} />
                    <StatCard rotulo="Ativos em 30 dias" valor={numero(i.ativos30d)} icone={Activity} />
                    <StatCard rotulo="Organizações" valor={numero(i.organizacoes)} icone={Building2} />
                    <StatCard rotulo="Suspensos" valor={numero(i.suspensos)} icone={Ban} />
                    <StatCard rotulo="E-mail não confirmado" valor={numero(i.naoVerificados)} icone={MailWarning} />
                    <StatCard rotulo="Logins hoje" valor={numero(i.loginsHoje)} icone={LogIn} />
                    <StatCard rotulo="Tentativas recusadas hoje" valor={numero(i.falhasHoje)} icone={ShieldAlert} />
                    <StatCard rotulo="Novos em 7 dias" valor={numero(i.novos7d)} icone={UserPlus} />
                </div>
                <Cadastros dados={cadastrosPorDia} />
            </div>
        </AppLayout>
    );
}
