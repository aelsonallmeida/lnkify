import { EmptyState } from '@/components/empty-state';
import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { data, relativo } from '@/lib/formatar';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Building2, Mail, Trash2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';

type Papel = { slug: string; name: string; description: string };
interface Props {
    membros: {
        id: number;
        usuario: { id: number; name: string; email: string; last_login_at: string | null };
        papel: { slug: string; name: string };
        desde: string;
        voce: boolean;
    }[];
    convites: { id: number; email: string; papel: string; por: string | null; expira: string }[];
    papeis: Papel[];
    permissoes: { convidar: boolean; alterar: boolean; remover: boolean };
    organizacaoPessoal: boolean;
}

function Convidar({ papeis }: { papeis: Papel[] }) {
    const [aberto, setAberto] = useState(false);
    const form = useForm({ email: '', role: papeis.find((p) => p.slug === 'editor')?.slug ?? papeis[0]?.slug ?? '' });
    const enviar = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(route('invitations.store'), {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('email');
                setAberto(false);
            },
        });
    };
    return (
        <Dialog open={aberto} onOpenChange={setAberto}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="size-4" /> Convidar pessoa
                </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
                <form onSubmit={enviar} className="space-y-5">
                    <DialogHeader>
                        <DialogTitle>Convidar para a equipe</DialogTitle>
                        <DialogDescription>A pessoa recebe um link por e-mail, válido por 7 dias.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            placeholder="pessoa@empresa.com"
                        />
                        <InputError message={form.errors.email} />
                    </div>
                    <div className="grid gap-2">
                        <Label>Papel</Label>
                        <Select value={form.data.role} onValueChange={(v) => form.setData('role', v)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {papeis.map((p) => (
                                    <SelectItem key={p.slug} value={p.slug}>
                                        {p.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-muted-foreground text-xs">{papeis.find((p) => p.slug === form.data.role)?.description}</p>
                        <InputError message={form.errors.role} />
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button type="button" variant="secondary">
                                Cancelar
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.processing}>
                            Enviar convite
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function Membros({ membros, convites, papeis, permissoes, organizacaoPessoal }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Equipe', href: route('members.index') }]}>
            <Head title="Equipe" />
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Equipe"
                    descricao="Quem tem acesso a esta organização e o que cada pessoa pode fazer."
                    acoes={permissoes.convidar && !organizacaoPessoal ? <Convidar papeis={papeis} /> : null}
                />

                {organizacaoPessoal && (
                    <EmptyState
                        icon={Building2}
                        titulo="Este é o seu espaço pessoal"
                        texto="Para trabalhar em equipe, crie uma organização. Lá você convida pessoas e define o papel de cada uma."
                    >
                        <Button asChild>
                            <Link href={route('organizations.create')}>Criar organização</Link>
                        </Button>
                    </EmptyState>
                )}

                <section className="surface overflow-hidden">
                    <div className="border-b px-5 py-4">
                        <h2 className="font-semibold">
                            Membros <span className="text-muted-foreground font-normal">· {membros.length}</span>
                        </h2>
                    </div>
                    <ul className="divide-y">
                        {membros.map((m) => (
                            <li key={m.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                    <span className="bg-accent text-accent-foreground flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
                                        {m.usuario.name.slice(0, 1).toUpperCase()}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate font-medium">
                                            {m.usuario.name} {m.voce && <span className="text-muted-foreground text-sm font-normal">(você)</span>}
                                        </p>
                                        <p className="text-muted-foreground truncate text-sm">{m.usuario.email}</p>
                                    </div>
                                </div>
                                <p className="text-muted-foreground text-xs sm:w-36">
                                    Desde {data(m.desde)}
                                    <br />
                                    Último acesso: {relativo(m.usuario.last_login_at)}
                                </p>
                                <div className="flex items-center gap-2">
                                    {permissoes.alterar && !m.voce && m.papel.slug !== 'owner' ? (
                                        <Select
                                            value={m.papel.slug}
                                            onValueChange={(v) => router.patch(route('members.update', m.id), { role: v }, { preserveScroll: true })}
                                        >
                                            <SelectTrigger className="w-40" aria-label={`Papel de ${m.usuario.name}`}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {papeis.map((p) => (
                                                    <SelectItem key={p.slug} value={p.slug}>
                                                        {p.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <Badge variant={m.papel.slug === 'owner' ? 'default' : 'secondary'}>{m.papel.name}</Badge>
                                    )}
                                    {permissoes.remover && !m.voce && m.papel.slug !== 'owner' && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Remover ${m.usuario.name}`}
                                            onClick={() =>
                                                confirm(`Remover ${m.usuario.name} da organização?`) &&
                                                router.delete(route('members.destroy', m.id), { preserveScroll: true })
                                            }
                                        >
                                            <Trash2 className="text-destructive size-4" />
                                        </Button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                {permissoes.convidar && !organizacaoPessoal && (
                    <section className="surface overflow-hidden">
                        <div className="border-b px-5 py-4">
                            <h2 className="font-semibold">Convites pendentes</h2>
                        </div>
                        {convites.length === 0 ? (
                            <EmptyState
                                icon={Mail}
                                titulo="Nenhum convite pendente"
                                texto="Convites enviados e ainda não aceitos aparecem aqui."
                                className="m-5"
                            />
                        ) : (
                            <ul className="divide-y">
                                {convites.map((c) => (
                                    <li key={c.id} className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm">
                                        <Mail className="text-muted-foreground size-4" />
                                        <span className="flex-1 font-medium">{c.email}</span>
                                        <Badge variant="outline">{c.papel}</Badge>
                                        <span className="text-muted-foreground text-xs">
                                            Expira {relativo(c.expira)}
                                            {c.por ? ` · por ${c.por}` : ''}
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => router.delete(route('invitations.destroy', c.id), { preserveScroll: true })}
                                        >
                                            Cancelar
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                )}

                {!organizacaoPessoal && membros.length === 1 && !permissoes.convidar && <EmptyState icon={Users} titulo="Só você por aqui" />}
            </div>
        </AppLayout>
    );
}
