import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { dataHora } from '@/lib/formatar';
import { Head, router, useForm } from '@inertiajs/react';
import { AlertTriangle, Megaphone, Send, Trash2 } from 'lucide-react';

interface Campanha {
    id: number;
    subject: string;
    body: string;
    audience: string;
    status: 'rascunho' | 'enviando' | 'enviada';
    recipients: number;
    sent: number;
    sent_at: string | null;
    created_at: string;
}

interface Props {
    campanhas: Campanha[];
    publicos: { chave: string; nome: string; total: number }[];
    descadastrados: number;
    filaSincrona: boolean;
    emailEmUso: string;
}

export default function Campanhas({ campanhas, publicos, descadastrados, filaSincrona, emailEmUso }: Props) {
    const form = useForm({ subject: '', body: 'Olá, {primeiro_nome}!\n\n', audience: 'todos' });
    const nomePublico = (k: string) => publicos.find((p) => p.chave === k)?.nome ?? k;

    return (
        <AppLayout breadcrumbs={[{ title: 'Campanhas', href: route('admin.campaigns') }]}>
            <Head title="Campanhas" />
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 md:p-8">
                <PageHeader
                    titulo="Campanhas"
                    descricao="Envie novidades e promoções por e-mail para seus clientes. Todos os e-mails têm link de descadastro (LGPD)."
                />

                {emailEmUso !== 'smtp' && (
                    <div className="border-warning/40 bg-warning/10 flex items-start gap-3 rounded-xl border p-4 text-sm">
                        <AlertTriangle className="text-warning mt-0.5 size-5 shrink-0" />
                        <p>
                            Nenhum servidor de e-mail configurado: os envios vão só para o arquivo de log. Configure em{' '}
                            <strong>Plataforma → Configurações → E-mail</strong>.
                        </p>
                    </div>
                )}
                {!filaSincrona && (
                    <p className="text-muted-foreground text-xs">
                        Os envios rodam em segundo plano. Na VPS isso é automático; no XAMPP, abra outro Shell e rode{' '}
                        <code>php artisan queue:work</code> enquanto envia.
                    </p>
                )}

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post(route('admin.campaigns.store'), { preserveScroll: true, onSuccess: () => form.reset() });
                    }}
                    className="surface space-y-4 p-6"
                >
                    <h2 className="flex items-center gap-2 font-semibold">
                        <Megaphone className="size-5" /> Nova campanha
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-[1fr_260px]">
                        <div className="grid gap-1.5">
                            <Label htmlFor="assunto">Assunto</Label>
                            <Input
                                id="assunto"
                                value={form.data.subject}
                                maxLength={150}
                                onChange={(e) => form.setData('subject', e.target.value)}
                                placeholder="Novos temas chegaram! ✨"
                            />
                            <InputError message={form.errors.subject} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="publico">Para quem</Label>
                            <select
                                id="publico"
                                value={form.data.audience}
                                onChange={(e) => form.setData('audience', e.target.value)}
                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                            >
                                {publicos.map((p) => (
                                    <option key={p.chave} value={p.chave}>
                                        {p.nome} ({p.total})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="corpo">Mensagem</Label>
                        <textarea
                            id="corpo"
                            rows={9}
                            value={form.data.body}
                            onChange={(e) => form.setData('body', e.target.value)}
                            className="border-input bg-background focus-visible:ring-ring rounded-md border px-3 py-2 font-mono text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                        />
                        <p className="text-muted-foreground text-xs">
                            Use <code>{'{primeiro_nome}'}</code> ou <code>{'{nome}'}</code> para personalizar. Formatação: <code>**negrito**</code>,{' '}
                            <code>[texto do link](https://...)</code>, linhas com <code>- </code>
                            viram lista.
                        </p>
                        <InputError message={form.errors.body} />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-muted-foreground text-xs">
                            {descadastrados} pessoa(s) pediram para não receber campanhas e ficam de fora automaticamente.
                        </p>
                        <Button disabled={form.processing}>Salvar rascunho</Button>
                    </div>
                </form>

                <section className="space-y-3">
                    {campanhas.length === 0 && <p className="text-muted-foreground py-6 text-center text-sm">Nenhuma campanha ainda.</p>}
                    {campanhas.map((c) => (
                        <div key={c.id} className="surface flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{c.subject}</p>
                                <p className="text-muted-foreground text-sm">
                                    {nomePublico(c.audience)} ·{' '}
                                    {c.status === 'rascunho'
                                        ? `criada ${dataHora(c.created_at)}`
                                        : c.status === 'enviando'
                                          ? `enviando… ${c.sent}/${c.recipients}`
                                          : `enviada ${dataHora(c.sent_at)} para ${c.sent} pessoa(s)`}
                                </p>
                            </div>
                            <Badge variant={c.status === 'enviada' ? 'default' : c.status === 'enviando' ? 'secondary' : 'outline'}>
                                {c.status === 'rascunho' ? 'Rascunho' : c.status === 'enviando' ? 'Enviando' : 'Enviada'}
                            </Badge>
                            {c.status === 'rascunho' && (
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => router.post(route('admin.campaigns.test', c.id), {}, { preserveScroll: true })}
                                    >
                                        Enviar teste para mim
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() =>
                                            confirm(`Enviar “${c.subject}” para ${nomePublico(c.audience)}? Não dá para desfazer.`) &&
                                            router.post(route('admin.campaigns.send', c.id), {}, { preserveScroll: true })
                                        }
                                    >
                                        <Send className="size-4" /> Enviar
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="text-destructive size-8"
                                        aria-label="Remover"
                                        onClick={() =>
                                            confirm('Remover este rascunho?') &&
                                            router.delete(route('admin.campaigns.destroy', c.id), { preserveScroll: true })
                                        }
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
                </section>
            </div>
        </AppLayout>
    );
}
