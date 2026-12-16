import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { data } from '@/lib/formatar';
import { type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { LogOut } from 'lucide-react';

interface Props {
    organizacao: { id: number; name: string; slug: string; personal: boolean; plan: string; created_at: string };
    podeEditar: boolean;
}

export default function Configuracoes({ organizacao, podeEditar }: Props) {
    const { organizacao: compartilhado } = usePage<SharedData>().props;
    const form = useForm({ name: organizacao.name });
    const salvar = (e: React.FormEvent) => {
        e.preventDefault();
        form.patch(route('organization.update'), { preserveScroll: true });
    };
    const proprietario = compartilhado?.papel?.slug === 'owner';

    return (
        <AppLayout breadcrumbs={[{ title: 'Organização', href: route('organization.edit') }]}>
            <Head title="Organização" />
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
                <PageHeader titulo="Organização" descricao="Dados da organização em que você está trabalhando agora." />

                <form onSubmit={salvar} className="surface space-y-5 p-6">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nome</Label>
                        <Input
                            id="name"
                            value={form.data.name}
                            disabled={!podeEditar}
                            onChange={(e) => form.setData('name', e.target.value)}
                            maxLength={120}
                            required
                        />
                        <InputError message={form.errors.name} />
                        {!podeEditar && (
                            <p className="text-muted-foreground text-xs">Somente proprietários e administradores podem alterar o nome.</p>
                        )}
                    </div>
                    <dl className="grid gap-4 text-sm sm:grid-cols-3">
                        <div>
                            <dt className="text-muted-foreground">Identificador</dt>
                            <dd className="mt-1 font-mono">{organizacao.slug}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Plano</dt>
                            <dd className="mt-1">
                                <Badge variant="secondary" className="uppercase">
                                    {organizacao.plan}
                                </Badge>
                            </dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Criada em</dt>
                            <dd className="mt-1">{data(organizacao.created_at)}</dd>
                        </div>
                    </dl>
                    {podeEditar && (
                        <div className="flex justify-end">
                            <Button type="submit" disabled={form.processing || !form.isDirty}>
                                Salvar alterações
                            </Button>
                        </div>
                    )}
                </form>

                {!proprietario && (
                    <section className="surface border-destructive/30 flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                        <div className="flex-1">
                            <h2 className="font-semibold">Sair da organização</h2>
                            <p className="text-muted-foreground text-sm">Você perde o acesso até receber um novo convite.</p>
                        </div>
                        <Button
                            variant="destructive"
                            onClick={() => confirm(`Sair de “${organizacao.name}”?`) && router.post(route('organization.leave'))}
                        >
                            <LogOut className="size-4" /> Sair
                        </Button>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
