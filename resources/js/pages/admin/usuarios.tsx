import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { data, relativo } from '@/lib/formatar';
import { type Paginado } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Eye, MailCheck, Search } from 'lucide-react';
import { useState } from 'react';

type U = {
    id: number;
    name: string;
    email: string;
    verificado: boolean;
    superAdmin: boolean;
    suspenso: string | null;
    motivo: string | null;
    ultimoLogin: string | null;
    criadoEm: string;
    organizacoes: number;
};

export default function Usuarios({ usuarios, filtros }: { usuarios: Paginado<U>; filtros: { busca: string; situacao: string } }) {
    const [busca, setBusca] = useState(filtros.busca);
    const [alvo, setAlvo] = useState<{ u: U; acao: 'suspender' | 'reativar' } | null>(null);
    const form = useForm({ motivo: '' });
    const filtrar = (extra: Record<string, string>) =>
        router.get(route('admin.users'), { busca, situacao: filtros.situacao, ...extra }, { preserveState: true, replace: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Usuários', href: route('admin.users') }]}>
            <Head title="Usuários" />
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 md:p-8">
                <PageHeader titulo="Usuários" descricao="Todas as contas da plataforma. Suspensões exigem justificativa e ficam na auditoria." />
                <form
                    className="flex flex-col gap-2 sm:flex-row"
                    onSubmit={(e) => {
                        e.preventDefault();
                        filtrar({});
                    }}
                >
                    <div className="relative flex-1">
                        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input className="pl-9" placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
                    </div>
                    <Select value={filtros.situacao || 'todos'} onValueChange={(v) => filtrar({ situacao: v === 'todos' ? '' : v })}>
                        <SelectTrigger className="sm:w-52" aria-label="Situação">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todas as situações</SelectItem>
                            <SelectItem value="suspensos">Suspensos</SelectItem>
                            <SelectItem value="nao_verificados">E-mail não confirmado</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button type="submit">Buscar</Button>
                </form>

                <div className="surface overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-muted-foreground text-left text-xs tracking-wide uppercase">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Usuário</th>
                                    <th className="px-4 py-3 font-medium">Situação</th>
                                    <th className="px-4 py-3 font-medium">Organizações</th>
                                    <th className="px-4 py-3 font-medium">Último acesso</th>
                                    <th className="px-4 py-3 font-medium">Cadastro</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {usuarios.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                                            Nenhum usuário encontrado.
                                        </td>
                                    </tr>
                                )}
                                {usuarios.data.map((u) => (
                                    <tr key={u.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium">
                                                {u.name} {u.superAdmin && <Badge className="ml-1">Master</Badge>}
                                            </p>
                                            <p className="text-muted-foreground text-xs">{u.email}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            {u.suspenso ? (
                                                <Badge variant="destructive" title={u.motivo ?? ''}>
                                                    Suspenso
                                                </Badge>
                                            ) : u.verificado ? (
                                                <Badge variant="secondary">Ativo</Badge>
                                            ) : (
                                                <Badge variant="outline">Não confirmado</Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 tabular-nums">{u.organizacoes}</td>
                                        <td className="text-muted-foreground px-4 py-3">{relativo(u.ultimoLogin)}</td>
                                        <td className="text-muted-foreground px-4 py-3">{data(u.criadoEm)}</td>
                                        <td className="px-4 py-3 text-right whitespace-nowrap">
                                            {!u.verificado && (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="mr-2"
                                                    onClick={() => router.post(route('admin.users.verify', u.id), {}, { preserveScroll: true })}
                                                >
                                                    <MailCheck className="size-4" /> Confirmar e-mail
                                                </Button>
                                            )}
                                            {!u.superAdmin && !u.suspenso && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="mr-2"
                                                    onClick={() =>
                                                        confirm(`Entrar no painel como ${u.name}? Fica registrado na auditoria.`) &&
                                                        router.post(route('admin.users.impersonate', u.id))
                                                    }
                                                >
                                                    <Eye className="size-4" /> Entrar como
                                                </Button>
                                            )}
                                            {!u.superAdmin &&
                                                (u.suspenso ? (
                                                    <Button size="sm" variant="outline" onClick={() => setAlvo({ u, acao: 'reativar' })}>
                                                        Reativar
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive"
                                                        onClick={() => setAlvo({ u, acao: 'suspender' })}
                                                    >
                                                        Suspender
                                                    </Button>
                                                ))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="px-4 pb-4">
                        <Pagination p={usuarios} />
                    </div>
                </div>
            </div>

            <Dialog
                open={!!alvo}
                onOpenChange={(v) => {
                    if (!v) {
                        setAlvo(null);
                        form.reset();
                        form.clearErrors();
                    }
                }}
            >
                <DialogContent>
                    {alvo && (
                        <form
                            className="space-y-5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                form.post(route(alvo.acao === 'suspender' ? 'admin.users.suspend' : 'admin.users.reactivate', alvo.u.id), {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setAlvo(null);
                                        form.reset();
                                    },
                                });
                            }}
                        >
                            <DialogHeader>
                                <DialogTitle>{alvo.acao === 'suspender' ? `Suspender ${alvo.u.name}` : `Reativar ${alvo.u.name}`}</DialogTitle>
                                <DialogDescription>
                                    {alvo.acao === 'suspender'
                                        ? 'A pessoa é desconectada de todos os aparelhos e não consegue entrar até ser reativada.'
                                        : 'A pessoa volta a acessar normalmente.'}
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-2">
                                <Label htmlFor="motivo">Justificativa (fica registrada na auditoria)</Label>
                                <textarea
                                    id="motivo"
                                    rows={3}
                                    className="border-input bg-background focus-visible:ring-ring rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                    value={form.data.motivo}
                                    onChange={(e) => form.setData('motivo', e.target.value)}
                                />
                                <InputError message={form.errors.motivo} />
                            </div>
                            <DialogFooter className="gap-2">
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                        Cancelar
                                    </Button>
                                </DialogClose>
                                <Button type="submit" variant={alvo.acao === 'suspender' ? 'destructive' : 'default'} disabled={form.processing}>
                                    {alvo.acao === 'suspender' ? 'Suspender' : 'Reativar'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
