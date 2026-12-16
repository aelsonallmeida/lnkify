import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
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
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { relativo } from '@/lib/formatar';
import { Head, router, useForm } from '@inertiajs/react';
import { Laptop, Smartphone } from 'lucide-react';
import { useState } from 'react';

type Sessao = { id: string; ip: string | null; aparelho: { nome: string; movel: boolean }; ultimaAtividade: string; atual: boolean };

export default function Sessoes({ sessoes }: { sessoes: Sessao[] }) {
    const [aberto, setAberto] = useState(false);
    const form = useForm({ password: '' });
    const outras = sessoes.filter((s) => !s.atual).length;
    return (
        <AppLayout breadcrumbs={[{ title: 'Aparelhos conectados', href: route('sessions.index') }]}>
            <Head title="Aparelhos conectados" />
            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall
                        title="Aparelhos conectados"
                        description="Onde sua conta está aberta agora. Encerre qualquer acesso que você não reconheça."
                    />
                    <ul className="surface divide-y overflow-hidden">
                        {sessoes.map((s) => (
                            <li key={s.id} className="flex items-center gap-4 px-5 py-4">
                                {s.aparelho.movel ? (
                                    <Smartphone className="text-muted-foreground size-6" />
                                ) : (
                                    <Laptop className="text-muted-foreground size-6" />
                                )}
                                <div className="flex-1 text-sm">
                                    <p className="font-medium">
                                        {s.aparelho.nome} {s.atual && <Badge className="ml-1">Este aparelho</Badge>}
                                    </p>
                                    <p className="text-muted-foreground text-xs">
                                        {s.ip ?? 'IP desconhecido'} · ativo {relativo(s.ultimaAtividade)}
                                    </p>
                                </div>
                                {!s.atual && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => router.delete(route('sessions.destroy', s.id), { preserveScroll: true })}
                                    >
                                        Encerrar
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                    {outras > 0 && (
                        <Dialog open={aberto} onOpenChange={setAberto}>
                            <DialogTrigger asChild>
                                <Button variant="outline">Encerrar todas as outras sessões</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <form
                                    className="space-y-5"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        form.delete(route('sessions.destroyOthers'), {
                                            preserveScroll: true,
                                            onSuccess: () => {
                                                setAberto(false);
                                                form.reset();
                                            },
                                        });
                                    }}
                                >
                                    <DialogHeader>
                                        <DialogTitle>Encerrar outras sessões</DialogTitle>
                                        <DialogDescription>Confirme sua senha. Todos os outros aparelhos serão desconectados.</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-2">
                                        <Label htmlFor="password">Senha</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            autoComplete="current-password"
                                            value={form.data.password}
                                            onChange={(e) => form.setData('password', e.target.value)}
                                        />
                                        <InputError message={form.errors.password} />
                                    </div>
                                    <DialogFooter className="gap-2">
                                        <DialogClose asChild>
                                            <Button type="button" variant="secondary">
                                                Cancelar
                                            </Button>
                                        </DialogClose>
                                        <Button type="submit" variant="destructive" disabled={form.processing}>
                                            Encerrar sessões
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
