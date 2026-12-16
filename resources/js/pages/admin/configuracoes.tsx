import InputError from '@/components/input-error';
import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { PlanoInfo } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Copy, CreditCard, Mail, Send, Tags } from 'lucide-react';
import { useState } from 'react';

interface Props {
    email: {
        host?: string;
        port?: number;
        username?: string;
        password_definido?: boolean;
        encryption?: string;
        from_address?: string;
        from_name?: string;
        emUso: string;
    };
    mercadopago: { public_key?: string; access_token_definido?: boolean; webhook_secret_definido?: boolean; configurado: boolean };
    webhookUrl: string;
    planos: PlanoInfo[];
    filaSincrona: boolean;
}

const PROVEDORES = [
    { nome: 'Brevo (grátis 300/dia)', host: 'smtp-relay.brevo.com', port: 587, encryption: 'tls' },
    { nome: 'Gmail', host: 'smtp.gmail.com', port: 587, encryption: 'tls' },
    { nome: 'Hostinger', host: 'smtp.hostinger.com', port: 465, encryption: 'ssl' },
    { nome: 'Amazon SES', host: 'email-smtp.us-east-1.amazonaws.com', port: 587, encryption: 'tls' },
];

function Campo({ id, rotulo, erro, children, dica }: { id: string; rotulo: string; erro?: string; dica?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{rotulo}</Label>
            {children}
            {dica && <p className="text-muted-foreground text-xs">{dica}</p>}
            <InputError message={erro} />
        </div>
    );
}

export default function Configuracoes({ email, mercadopago, webhookUrl, planos }: Props) {
    const [aba, setAba] = useState<'email' | 'pagamento' | 'planos'>('email');

    const fEmail = useForm({
        host: email.host ?? '',
        port: email.port ?? 587,
        username: email.username ?? '',
        password: '',
        encryption: email.encryption ?? 'tls',
        from_address: email.from_address ?? '',
        from_name: email.from_name ?? 'LNKIFY',
    });
    const fTeste = useForm({ para: '' });
    const fMp = useForm({ public_key: mercadopago.public_key ?? '', access_token: '', webhook_secret: '' });
    const fPlanos = useForm({
        planos: Object.fromEntries(
            planos.map((p) => [p.chave, { nome: p.nome, descricao: p.descricao, mensal: p.mensal, anual: p.anual }]),
        ) as Record<string, { nome: string; descricao: string; mensal: number; anual: number }>,
    });

    const abas = [
        { k: 'email', nome: 'E-mail', icone: Mail },
        { k: 'pagamento', nome: 'Mercado Pago', icone: CreditCard },
        { k: 'planos', nome: 'Planos e preços', icone: Tags },
    ] as const;

    return (
        <AppLayout breadcrumbs={[{ title: 'Configurações', href: route('admin.settings') }]}>
            <Head title="Configurações da plataforma" />
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 md:p-8">
                <PageHeader titulo="Configurações da plataforma" descricao="E-mail de envio, recebimento pelo Mercado Pago e preços dos planos." />

                <div className="bg-muted inline-flex w-fit flex-wrap rounded-xl p-1">
                    {abas.map(({ k, nome, icone: I }) => (
                        <button
                            key={k}
                            type="button"
                            onClick={() => setAba(k)}
                            className={cn(
                                'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium',
                                aba === k ? 'bg-background shadow-sm' : 'text-muted-foreground',
                            )}
                        >
                            <I className="size-4" /> {nome}
                        </button>
                    ))}
                </div>

                {aba === 'email' && (
                    <>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                fEmail.post(route('admin.settings.email'), { preserveScroll: true, onSuccess: () => fEmail.reset('password') });
                            }}
                            className="surface space-y-5 p-6"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <h2 className="font-semibold">Servidor de e-mail (SMTP)</h2>
                                    <p className="text-muted-foreground text-sm">
                                        Usado na recuperação de senha, confirmação de e-mail, convites, avisos de plano e campanhas.
                                    </p>
                                </div>
                                <Badge variant={email.emUso === 'smtp' ? 'default' : 'outline'}>
                                    {email.emUso === 'smtp' ? 'Enviando de verdade' : 'Só no arquivo de log'}
                                </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <span className="text-muted-foreground self-center text-xs">Preencher para:</span>
                                {PROVEDORES.map((p) => (
                                    <Button
                                        key={p.nome}
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => fEmail.setData({ ...fEmail.data, host: p.host, port: p.port, encryption: p.encryption })}
                                    >
                                        {p.nome}
                                    </Button>
                                ))}
                            </div>
                            <div className="grid gap-4 sm:grid-cols-[1fr_120px_140px]">
                                <Campo id="host" rotulo="Servidor" erro={fEmail.errors.host}>
                                    <Input
                                        id="host"
                                        value={fEmail.data.host}
                                        onChange={(e) => fEmail.setData('host', e.target.value)}
                                        placeholder="smtp.seuprovedor.com"
                                    />
                                </Campo>
                                <Campo id="port" rotulo="Porta" erro={fEmail.errors.port}>
                                    <Input
                                        id="port"
                                        type="number"
                                        value={fEmail.data.port}
                                        onChange={(e) => fEmail.setData('port', Number(e.target.value))}
                                    />
                                </Campo>
                                <Campo id="enc" rotulo="Segurança">
                                    <select
                                        id="enc"
                                        value={fEmail.data.encryption}
                                        onChange={(e) => fEmail.setData('encryption', e.target.value)}
                                        className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                    >
                                        <option value="tls">TLS (587)</option>
                                        <option value="ssl">SSL (465)</option>
                                        <option value="">Nenhuma</option>
                                    </select>
                                </Campo>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Campo id="user" rotulo="Usuário" erro={fEmail.errors.username}>
                                    <Input
                                        id="user"
                                        value={fEmail.data.username}
                                        onChange={(e) => fEmail.setData('username', e.target.value)}
                                        autoComplete="off"
                                    />
                                </Campo>
                                <Campo
                                    id="pass"
                                    rotulo="Senha"
                                    erro={fEmail.errors.password}
                                    dica={email.password_definido ? 'Já existe uma senha salva. Deixe em branco para manter.' : undefined}
                                >
                                    <Input
                                        id="pass"
                                        type="password"
                                        value={fEmail.data.password}
                                        onChange={(e) => fEmail.setData('password', e.target.value)}
                                        autoComplete="new-password"
                                    />
                                </Campo>
                                <Campo id="from" rotulo="E-mail de envio" erro={fEmail.errors.from_address}>
                                    <Input
                                        id="from"
                                        type="email"
                                        value={fEmail.data.from_address}
                                        onChange={(e) => fEmail.setData('from_address', e.target.value)}
                                        placeholder="nao-responda@lnkify.app"
                                    />
                                </Campo>
                                <Campo id="fromn" rotulo="Nome de envio" erro={fEmail.errors.from_name}>
                                    <Input id="fromn" value={fEmail.data.from_name} onChange={(e) => fEmail.setData('from_name', e.target.value)} />
                                </Campo>
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Gmail: use uma “senha de app” (Conta Google → Segurança → Senhas de app), não a senha normal.
                            </p>
                            <div className="flex justify-end">
                                <Button disabled={fEmail.processing}>Salvar e-mail</Button>
                            </div>
                        </form>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                fTeste.post(route('admin.settings.email.test'), { preserveScroll: true });
                            }}
                            className="surface flex flex-col gap-3 p-6 sm:flex-row sm:items-end"
                        >
                            <div className="flex-1">
                                <Campo id="para" rotulo="Enviar um e-mail de teste para" erro={fTeste.errors.para}>
                                    <Input
                                        id="para"
                                        type="email"
                                        value={fTeste.data.para}
                                        onChange={(e) => fTeste.setData('para', e.target.value)}
                                        placeholder="voce@email.com"
                                    />
                                </Campo>
                            </div>
                            <Button variant="outline" disabled={fTeste.processing}>
                                <Send className="size-4" /> Enviar teste
                            </Button>
                        </form>
                    </>
                )}

                {aba === 'pagamento' && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            fMp.post(route('admin.settings.mp'), {
                                preserveScroll: true,
                                onSuccess: () => fMp.reset('access_token', 'webhook_secret'),
                            });
                        }}
                        className="surface space-y-5 p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="font-semibold">Mercado Pago</h2>
                                <p className="text-muted-foreground text-sm">
                                    Recebimento dos planos (Pix, cartão e boleto). O dinheiro cai na sua conta Mercado Pago.
                                </p>
                            </div>
                            <Badge variant={mercadopago.configurado ? 'default' : 'outline'}>
                                {mercadopago.configurado ? 'Ativo' : 'Não configurado'}
                            </Badge>
                        </div>
                        <ol className="text-muted-foreground list-decimal space-y-1 pl-5 text-sm">
                            <li>Entre em mercadopago.com.br/developers → Suas integrações → Criar aplicação (Checkout Pro).</li>
                            <li>Em “Credenciais de produção”, copie a Public Key e o Access Token e cole aqui.</li>
                            <li>Para testar sem dinheiro de verdade, use as “Credenciais de teste” (começam com TEST-).</li>
                            <li>Em “Webhooks”, cadastre a URL abaixo com o evento “Pagamentos” e copie a assinatura secreta.</li>
                        </ol>
                        <Campo id="pk" rotulo="Public Key" erro={fMp.errors.public_key}>
                            <Input
                                id="pk"
                                value={fMp.data.public_key}
                                onChange={(e) => fMp.setData('public_key', e.target.value)}
                                placeholder="APP_USR-..."
                            />
                        </Campo>
                        <Campo
                            id="at"
                            rotulo="Access Token"
                            erro={fMp.errors.access_token}
                            dica={
                                mercadopago.access_token_definido
                                    ? 'Já existe um token salvo (guardado criptografado). Deixe em branco para manter.'
                                    : undefined
                            }
                        >
                            <Input
                                id="at"
                                type="password"
                                value={fMp.data.access_token}
                                onChange={(e) => fMp.setData('access_token', e.target.value)}
                                placeholder="APP_USR-..."
                                autoComplete="off"
                            />
                        </Campo>
                        <div className="grid gap-1.5">
                            <Label>URL de notificação (webhook)</Label>
                            <div className="flex gap-2">
                                <Input readOnly value={webhookUrl} className="font-mono text-xs" />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => navigator.clipboard?.writeText(webhookUrl)}
                                    aria-label="Copiar"
                                >
                                    <Copy className="size-4" />
                                </Button>
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Só funciona com o site no ar (https). No XAMPP, use o botão “Já paguei” na tela de Assinatura para conferir.
                            </p>
                        </div>
                        <Campo
                            id="ws"
                            rotulo="Assinatura secreta do webhook"
                            erro={fMp.errors.webhook_secret}
                            dica={
                                mercadopago.webhook_secret_definido
                                    ? 'Já existe uma assinatura salva. Deixe em branco para manter.'
                                    : 'Opcional, mas recomendado: impede notificações falsas.'
                            }
                        >
                            <Input
                                id="ws"
                                type="password"
                                value={fMp.data.webhook_secret}
                                onChange={(e) => fMp.setData('webhook_secret', e.target.value)}
                                autoComplete="off"
                            />
                        </Campo>
                        <div className="flex justify-end">
                            <Button disabled={fMp.processing}>Salvar Mercado Pago</Button>
                        </div>
                    </form>
                )}

                {aba === 'planos' && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            fPlanos.post(route('admin.settings.plans'), { preserveScroll: true });
                        }}
                        className="surface space-y-5 p-6"
                    >
                        <div>
                            <h2 className="font-semibold">Planos e preços</h2>
                            <p className="text-muted-foreground text-sm">
                                Mudanças valem para os próximos pagamentos. Quem já pagou mantém o período contratado.
                            </p>
                        </div>
                        <div className="space-y-4">
                            {planos.map((p) => {
                                const d = fPlanos.data.planos[p.chave];
                                const set = (campo: string, v: string | number) =>
                                    fPlanos.setData('planos', { ...fPlanos.data.planos, [p.chave]: { ...d, [campo]: v } });
                                const erro = (campo: string) => (fPlanos.errors as Record<string, string>)[`planos.${p.chave}.${campo}`];
                                return (
                                    <div key={p.chave} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1.5fr_120px_120px]">
                                        <Campo id={`n-${p.chave}`} rotulo="Nome" erro={erro('nome')}>
                                            <Input id={`n-${p.chave}`} value={d.nome} onChange={(e) => set('nome', e.target.value)} />
                                        </Campo>
                                        <Campo id={`d-${p.chave}`} rotulo="Frase" erro={erro('descricao')}>
                                            <Input id={`d-${p.chave}`} value={d.descricao} onChange={(e) => set('descricao', e.target.value)} />
                                        </Campo>
                                        {p.chave === 'free' ? (
                                            <p className="text-muted-foreground self-end pb-2 text-sm sm:col-span-2">Sempre R$ 0</p>
                                        ) : (
                                            <>
                                                <Campo id={`m-${p.chave}`} rotulo="Mensal (R$)" erro={erro('mensal')}>
                                                    <Input
                                                        id={`m-${p.chave}`}
                                                        type="number"
                                                        step="0.01"
                                                        min="1"
                                                        value={d.mensal}
                                                        onChange={(e) => set('mensal', e.target.value)}
                                                    />
                                                </Campo>
                                                <Campo id={`a-${p.chave}`} rotulo="Anual (R$)" erro={erro('anual')}>
                                                    <Input
                                                        id={`a-${p.chave}`}
                                                        type="number"
                                                        step="0.01"
                                                        min="1"
                                                        value={d.anual}
                                                        onChange={(e) => set('anual', e.target.value)}
                                                    />
                                                </Campo>
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="flex justify-end">
                            <Button disabled={fPlanos.processing}>Salvar planos</Button>
                        </div>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
