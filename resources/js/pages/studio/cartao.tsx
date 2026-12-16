import CartaoVisita from '@/components/cartao/cartao-visita';
import { corSolida, useQr } from '@/components/cartao/qr';
import InputError from '@/components/input-error';
import { Icone, NOMES_REDES } from '@/components/lnkify-page/icones';
import { PageHeader } from '@/components/page-header';
import { PainelPersonalizarCartao } from '@/components/personalizar/painel-cartao';
import { ModalUpgrade } from '@/components/planos/modal-upgrade';
import { StatCard } from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { dataHora } from '@/lib/formatar';
import { aplicarCustomCartao, cartaoDaMarca, type CustomCartao, type Marca } from '@/lib/personalizacao';
import { cn } from '@/lib/utils';
import type { CartaoDados, ModeloCartao, ModoPagina, PlanoInfo, SituacaoPlano } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Camera,
    Check,
    Copy,
    Crown,
    Download,
    ExternalLink,
    Eye,
    ImagePlus,
    Inbox,
    Lock,
    Monitor,
    Moon,
    Palette,
    Plus,
    Share2,
    Smartphone,
    Sun,
    Trash2,
    User,
    UserPlus,
    Wand2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Contato {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    message: string | null;
    read: boolean;
    created_at: string;
}

interface Props {
    cartao: CartaoDados & { socials: Record<string, string>; views: number; installs: number; saves: number; shares: number };
    cartoes: { id: number; name: string; slug: string }[];
    limite: number;
    modelos: ModeloCartao[];
    redes: string[];
    contatos: Contato[];
    naoLidos: number;
    plano: SituacaoPlano;
    planos: PlanoInfo[];
    pagamentoDisponivel: boolean;
    pode: { editar: boolean; pagar: boolean };
    logoMarca: string | null;
    marca: Marca | null;
    abaInicial: 'dados' | 'modelo' | 'personalizar' | 'compartilhar' | 'contatos';
}

function MiniModelo({ m, modo }: { m: ModeloCartao; modo: 'claro' | 'escuro' }) {
    const p = modo === 'escuro' ? m.escuro : m.claro;
    return (
        <div className="flex aspect-[3/4] flex-col overflow-hidden" style={{ background: p.fundo }}>
            {m.layout === 'capa' && <div className="h-8" style={{ background: p.capa }} />}
            {m.layout === 'lateral' && (
                <div className="m-2 flex h-10 items-center gap-1.5 rounded-md px-2" style={{ background: p.capa }}>
                    <div className="size-5 rounded-full bg-white/80" />
                    <div className="h-1.5 w-8 rounded-full bg-white/80" />
                </div>
            )}
            {m.layout !== 'lateral' && (
                <div
                    className={cn('mx-auto size-8 rounded-full border-2', m.layout === 'capa' ? '-mt-4' : 'mt-4')}
                    style={{ background: p.destaque, borderColor: p.cartao }}
                />
            )}
            <div className="mx-auto mt-1.5 h-1.5 w-12 rounded-full" style={{ background: p.texto, opacity: 0.8 }} />
            <div className="mt-2 flex justify-center gap-1">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="size-3.5 rounded" style={{ background: p.destaque }} />
                ))}
            </div>
            <div className="mx-2 mt-2 space-y-1 rounded-md p-1" style={{ background: p.cartao, border: `1px solid ${p.borda}` }}>
                <div className="h-2 rounded-sm" style={{ background: p.icone_fundo }} />
                <div className="h-2 rounded-sm" style={{ background: p.icone_fundo }} />
            </div>
        </div>
    );
}

export default function EditorCartao({
    cartao,
    cartoes,
    limite,
    modelos,
    redes,
    contatos,
    naoLidos,
    plano,
    planos,
    pagamentoDisponivel,
    pode,
    logoMarca,
    marca,
    abaInicial,
}: Props) {
    const form = useForm({
        slug: cartao.slug,
        name: cartao.name,
        role: cartao.role ?? '',
        company: cartao.company ?? '',
        about: cartao.about ?? '',
        phone: cartao.phone ?? '',
        whatsapp: cartao.whatsapp ?? '',
        email: cartao.email ?? '',
        website: cartao.website ?? '',
        address: cartao.address ?? '',
        pix: cartao.pix ?? '',
        socials: Object.fromEntries(redes.map((r) => [r, cartao.socials[r] ?? ''])) as Record<string, string>,
        template: cartao.template,
        mode: cartao.mode as ModoPagina,
        custom: (cartao.customSalvo ?? {}) as CustomCartao,
        lead_form: cartao.leadForm,
        show_on_page: cartao.showOnPage,
        published: cartao.published,
    });
    const [aba, setAba] = useState(abaInicial);
    const [modoPrevia, setModoPrevia] = useState<'claro' | 'escuro'>(cartao.mode === 'escuro' ? 'escuro' : 'claro');
    const [upgrade, setUpgrade] = useState<null | 'modelo' | 'equipe'>(null);
    const [copiado, setCopiado] = useState(false);
    const [previaCelular, setPreviaCelular] = useState(false);
    const fotoRef = useRef<HTMLInputElement>(null);
    const logoRef = useRef<HTMLInputElement>(null);

    const modeloBase = modelos.find((m) => m.chave === form.data.template) ?? modelos[0];
    const temPro = plano.recursos.includes('temas_pro');
    const customAlterado = JSON.stringify(form.data.custom) !== JSON.stringify(cartao.customSalvo ?? {});
    const bloqueado = (modeloBase.plano === 'pro' && !temPro) || (customAlterado && !temPro);
    const visual = useMemo(() => aplicarCustomCartao(modeloBase, form.data.custom), [modeloBase, form.data.custom]);
    const modelo = visual.modelo;

    useEffect(() => {
        if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('aplicar') === 'marca' && marca) {
            form.setData('custom', cartaoDaMarca(marca, form.data.custom));
            setAba('personalizar');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const qr = useQr(cartao.url, corSolida(modelo.claro.destaque, '#0f172a'), '#ffffff', 1024);

    /* prévia com links simulados a partir do que está sendo digitado */
    const previaDados = useMemo(
        () => ({
            ...cartao,
            ...form.data,
            logo: cartao.logoProprio ?? (form.data.custom.logo ? logoMarca : null),
            role: form.data.role || null,
            company: form.data.company || null,
            about: form.data.about || null,
            links: {
                telefone: form.data.phone ? '#' : undefined,
                whatsapp: form.data.whatsapp ? '#' : undefined,
                email: form.data.email ? '#' : undefined,
                site: form.data.website ? '#' : undefined,
                endereco: form.data.address ? '#' : undefined,
            },
            redes: Object.entries(form.data.socials)
                .filter(([, v]) => v.trim())
                .map(([rede]) => ({ rede, url: '#' })),
        }),
        [cartao, form.data, logoMarca],
    );

    const salvar = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (bloqueado) return setUpgrade('modelo');
        form.patch(route('studio.cards.update', cartao.id), { preserveScroll: true });
    };

    const enviarImagem = (tipo: 'foto' | 'logo', arquivo?: File) => {
        if (!arquivo) return;
        router.post(route('studio.cards.image', [cartao.id, tipo]), { arquivo }, { forceFormData: true, preserveScroll: true });
    };

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(cartao.url);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            /* sem permissão */
        }
    };

    const novoCartao = () => {
        if (cartoes.length >= limite) return setUpgrade('equipe');
        const nome = prompt('Nome da pessoa do novo cartão:');
        if (nome) router.post(route('studio.cards.store'), { name: nome });
    };

    const campo = (id: keyof typeof form.data, rotulo: string, extra: React.ComponentProps<typeof Input> = {}) => (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{rotulo}</Label>
            <Input
                id={id}
                value={form.data[id] as string}
                disabled={!pode.editar}
                onChange={(e) => form.setData(id, e.target.value as never)}
                {...extra}
            />
            <InputError message={form.errors[id]} />
        </div>
    );

    const previa = (
        <CartaoVisita
            previa
            c={previaDados}
            modelo={modelo}
            modo={modoPrevia}
            icones={visual.icones}
            acoes={{ salvarContato: () => undefined, compartilhar: () => undefined }}
        />
    );

    const seletorModo = (
        <div className="bg-muted inline-flex rounded-full p-1 text-xs font-medium">
            {(['claro', 'escuro'] as const).map((m) => (
                <button
                    key={m}
                    type="button"
                    onClick={() => setModoPrevia(m)}
                    className={cn(
                        'flex items-center gap-1.5 rounded-full px-3 py-1.5',
                        modoPrevia === m ? 'bg-background shadow-sm' : 'text-muted-foreground',
                    )}
                >
                    {m === 'claro' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />} {m === 'claro' ? 'Claro' : 'Escuro'}
                </button>
            ))}
        </div>
    );

    const abas = [
        { k: 'dados', nome: 'Dados', icone: User },
        { k: 'modelo', nome: 'Modelo', icone: Palette },
        { k: 'personalizar', nome: 'Personalizar', icone: Wand2 },
        { k: 'compartilhar', nome: 'Compartilhar', icone: Share2 },
        { k: 'contatos', nome: `Contatos${naoLidos ? ` (${naoLidos})` : ''}`, icone: Inbox },
    ] as const;

    return (
        <AppLayout breadcrumbs={[{ title: 'Cartão de visitas', href: route('studio.cards') }]}>
            <Head title="Cartão de visitas" />
            <div className="mx-auto w-full max-w-7xl p-4 pb-28 md:p-8 md:pb-28">
                <PageHeader
                    titulo="Cartão de visitas"
                    descricao="Um cartão digital que se instala na tela do celular, abre em tela cheia e salva seu contato na agenda de quem recebe."
                    acoes={
                        <>
                            <Button variant="outline" onClick={copiar}>
                                {copiado ? <Check className="size-4" /> : <Copy className="size-4" />} {copiado ? 'Copiado!' : 'Copiar link'}
                            </Button>
                            <Button asChild>
                                <a href={cartao.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="size-4" /> Abrir cartão
                                </a>
                            </Button>
                        </>
                    }
                />

                {/* vários cartões (plano Loja) */}
                <div className="mt-6 flex flex-wrap items-center gap-2">
                    {cartoes.map((c) => (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => router.get(route('studio.cards'), { cartao: c.id })}
                            className={cn(
                                'rounded-full border px-4 py-1.5 text-sm font-medium',
                                c.id === cartao.id ? 'border-primary bg-accent' : 'hover:bg-muted',
                            )}
                        >
                            {c.name}
                        </button>
                    ))}
                    {pode.editar && (
                        <Button variant="ghost" size="sm" onClick={novoCartao}>
                            {cartoes.length >= limite ? <Lock className="size-4" /> : <Plus className="size-4" />} Cartão para a equipe
                        </Button>
                    )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                    <StatCard rotulo="Aberturas" valor={cartao.views.toLocaleString('pt-BR')} icone={Eye} destaque />
                    <StatCard rotulo="Instalações" valor={cartao.installs.toLocaleString('pt-BR')} icone={Smartphone} />
                    <StatCard rotulo="Contatos salvos" valor={cartao.saves.toLocaleString('pt-BR')} icone={UserPlus} />
                    <StatCard rotulo="Contatos recebidos" valor={contatos.length.toLocaleString('pt-BR')} icone={Inbox} />
                </div>

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="min-w-0">
                        <div className="bg-muted mb-6 inline-flex max-w-full overflow-x-auto rounded-xl p-1">
                            {abas.map(({ k, nome, icone: I }) => (
                                <button
                                    key={k}
                                    type="button"
                                    onClick={() => setAba(k)}
                                    className={cn(
                                        'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap',
                                        aba === k ? 'bg-background shadow-sm' : 'text-muted-foreground',
                                    )}
                                >
                                    <I className="size-4" /> {nome}
                                </button>
                            ))}
                        </div>

                        {aba === 'dados' && (
                            <form onSubmit={salvar} className="space-y-6">
                                <section className="surface space-y-5 p-5 md:p-6">
                                    <h2 className="font-semibold">Quem é você</h2>
                                    <div className="flex flex-wrap items-center gap-5">
                                        {(['foto', 'logo'] as const).map((tipo) => {
                                            const url = tipo === 'foto' ? cartao.foto : cartao.logo;
                                            const ref = tipo === 'foto' ? fotoRef : logoRef;
                                            return (
                                                <div key={tipo} className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        disabled={!pode.editar}
                                                        onClick={() => ref.current?.click()}
                                                        className={cn(
                                                            'bg-muted flex size-20 items-center justify-center overflow-hidden',
                                                            tipo === 'foto' ? 'rounded-full' : 'rounded-xl',
                                                        )}
                                                        aria-label={tipo === 'foto' ? 'Trocar foto' : 'Trocar logo'}
                                                    >
                                                        {url ? (
                                                            <img
                                                                src={url}
                                                                alt=""
                                                                className={cn('size-full', tipo === 'foto' ? 'object-cover' : 'object-contain p-1')}
                                                            />
                                                        ) : tipo === 'foto' ? (
                                                            <Camera className="text-muted-foreground size-6" />
                                                        ) : (
                                                            <ImagePlus className="text-muted-foreground size-6" />
                                                        )}
                                                    </button>
                                                    <div className="text-sm">
                                                        <p className="font-medium">{tipo === 'foto' ? 'Sua foto' : 'Logo da empresa'}</p>
                                                        <p className="text-muted-foreground text-xs">
                                                            {tipo === 'foto' ? 'Vira o ícone do app' : 'Opcional'}
                                                        </p>
                                                        {url && pode.editar && (
                                                            <button
                                                                type="button"
                                                                className="text-destructive text-xs"
                                                                onClick={() =>
                                                                    router.delete(route('studio.cards.image.destroy', [cartao.id, tipo]), {
                                                                        preserveScroll: true,
                                                                    })
                                                                }
                                                            >
                                                                Remover
                                                            </button>
                                                        )}
                                                    </div>
                                                    <input
                                                        ref={ref}
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        className="hidden"
                                                        onChange={(e) => enviarImagem(tipo, e.target.files?.[0])}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {campo('name', 'Nome', { maxLength: 80 })}
                                        {campo('role', 'Cargo ou profissão', { maxLength: 80, placeholder: 'Ex.: Corretora de imóveis' })}
                                        {campo('company', 'Empresa', { maxLength: 80 })}
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="slug">Endereço do cartão</Label>
                                            <div className="border-input focus-within:ring-ring flex rounded-md border focus-within:ring-2">
                                                <span className="text-muted-foreground bg-muted flex items-center rounded-l-md px-3 text-sm">
                                                    /c/
                                                </span>
                                                <input
                                                    id="slug"
                                                    value={form.data.slug}
                                                    disabled={!pode.editar}
                                                    maxLength={30}
                                                    onChange={(e) => form.setData('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                                    className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
                                                />
                                            </div>
                                            <InputError message={form.errors.slug} />
                                        </div>
                                    </div>
                                    <div className="grid gap-1.5">
                                        <Label htmlFor="about">Apresentação curta</Label>
                                        <textarea
                                            id="about"
                                            rows={2}
                                            maxLength={300}
                                            value={form.data.about}
                                            disabled={!pode.editar}
                                            onChange={(e) => form.setData('about', e.target.value)}
                                            className="border-input bg-background focus-visible:ring-ring rounded-md border px-3 py-2 text-base focus-visible:ring-2 focus-visible:outline-hidden md:text-sm"
                                        />
                                    </div>
                                </section>

                                <section className="surface space-y-5 p-5 md:p-6">
                                    <h2 className="font-semibold">Contato (tudo vira botão clicável)</h2>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {campo('whatsapp', 'WhatsApp', { inputMode: 'tel', placeholder: '(11) 91234-5678' })}
                                        {campo('phone', 'Telefone', { inputMode: 'tel', placeholder: '(11) 3333-4444' })}
                                        {campo('email', 'E-mail', { type: 'email', placeholder: 'voce@empresa.com' })}
                                        {campo('website', 'Site', { placeholder: 'suaempresa.com.br' })}
                                        {campo('address', 'Endereço (abre no mapa)', { maxLength: 200, placeholder: 'Rua, número, cidade' })}
                                        {campo('pix', 'Chave Pix (botão de copiar)', { maxLength: 150 })}
                                    </div>
                                </section>

                                <section className="surface space-y-4 p-5 md:p-6">
                                    <h2 className="font-semibold">Redes sociais</h2>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {redes.map((r) => (
                                            <div key={r} className="grid gap-1.5">
                                                <Label htmlFor={`r-${r}`} className="flex items-center gap-2">
                                                    <Icone nome={r} className="size-4" /> {NOMES_REDES[r] ?? r}
                                                </Label>
                                                <Input
                                                    id={`r-${r}`}
                                                    value={form.data.socials[r]}
                                                    disabled={!pode.editar}
                                                    placeholder={
                                                        ['kwai', 'discord', 'spotify', 'canal_whatsapp'].includes(r) ? 'https://...' : '@usuario'
                                                    }
                                                    onChange={(e) => form.setData('socials', { ...form.data.socials, [r]: e.target.value })}
                                                />
                                                <InputError message={(form.errors as Record<string, string>)[`socials.${r}`]} />
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section className="surface space-y-3 p-5 md:p-6">
                                    <h2 className="font-semibold">Opções</h2>
                                    {(
                                        [
                                            [
                                                'lead_form',
                                                'Receber contatos',
                                                'Mostra “Deixe seu contato” — quem visita envia nome e telefone para você.',
                                            ],
                                            [
                                                'show_on_page',
                                                'Mostrar na minha página de links',
                                                'Aparece o botão “Meu cartão de visitas” na sua Lnkify Page.',
                                            ],
                                            ['published', 'Cartão no ar', 'Desligado, o link mostra “página não encontrada”.'],
                                        ] as const
                                    ).map(([k, t, d]) => (
                                        <label key={k} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm">
                                            <input
                                                type="checkbox"
                                                className="accent-primary mt-0.5 size-4"
                                                checked={form.data[k]}
                                                disabled={!pode.editar}
                                                onChange={(e) => form.setData(k, e.target.checked)}
                                            />
                                            <span>
                                                <strong>{t}</strong>
                                                <span className="text-muted-foreground block text-xs">{d}</span>
                                            </span>
                                        </label>
                                    ))}
                                    {cartoes.length > 1 && pode.editar && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="text-destructive"
                                            onClick={() =>
                                                confirm(`Remover o cartão de ${cartao.name}?`) &&
                                                router.delete(route('studio.cards.destroy', cartao.id))
                                            }
                                        >
                                            <Trash2 className="size-4" /> Remover este cartão
                                        </Button>
                                    )}
                                </section>
                            </form>
                        )}

                        {aba === 'modelo' && (
                            <section className="surface space-y-5 p-5 md:p-6">
                                <div className="flex flex-wrap items-end justify-between gap-3">
                                    <div>
                                        <h2 className="font-semibold">Modelo do cartão</h2>
                                        <p className="text-muted-foreground text-sm">
                                            {temPro
                                                ? 'Todos os modelos liberados.'
                                                : 'Experimente todos. Os Pro são aplicados a partir do plano Start.'}
                                        </p>
                                    </div>
                                    {seletorModo}
                                </div>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                                    {modelos.map((m) => {
                                        const ativo = form.data.template === m.chave;
                                        return (
                                            <button
                                                key={m.chave}
                                                type="button"
                                                disabled={!pode.editar}
                                                onClick={() => form.setData('template', m.chave)}
                                                className={cn(
                                                    'overflow-hidden rounded-xl border text-left transition',
                                                    ativo ? 'border-primary ring-primary/30 ring-2' : 'hover:border-primary/40',
                                                )}
                                            >
                                                <div className="relative">
                                                    <MiniModelo m={m} modo={modoPrevia} />
                                                    {m.plano === 'pro' && (
                                                        <span className="bg-brand absolute top-2 right-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white">
                                                            {temPro ? <Crown className="size-3" /> : <Lock className="size-3" />} PRO
                                                        </span>
                                                    )}
                                                    {ativo && (
                                                        <span className="bg-primary text-primary-foreground absolute top-2 left-2 flex size-5 items-center justify-center rounded-full">
                                                            <Check className="size-3" />
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="p-2.5">
                                                    <p className="text-sm font-medium">{m.nome}</p>
                                                    <p className="text-muted-foreground line-clamp-2 text-xs">{m.descricao}</p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                                <div>
                                    <p className="mb-2 text-sm font-medium">Modo de cor</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        {(
                                            [
                                                ['auto', 'Automático', Monitor],
                                                ['claro', 'Claro', Sun],
                                                ['escuro', 'Escuro', Moon],
                                            ] as const
                                        ).map(([m, nome, I]) => (
                                            <button
                                                key={m}
                                                type="button"
                                                onClick={() => {
                                                    form.setData('mode', m);
                                                    if (m !== 'auto') setModoPrevia(m);
                                                }}
                                                className={cn(
                                                    'flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium',
                                                    form.data.mode === m ? 'border-primary bg-accent' : 'hover:bg-muted',
                                                )}
                                            >
                                                <I className="size-4" /> {nome}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {bloqueado && (
                                    <div className="border-primary/30 bg-accent flex items-start gap-3 rounded-xl border p-4 text-sm">
                                        <Crown className="text-primary mt-0.5 size-5 shrink-0" />
                                        <div>
                                            <p>
                                                <strong>{modelo.nome}</strong> é um modelo Pro. Veja a prévia à vontade — para aplicar, assine a
                                                partir do Start.
                                            </p>
                                            <Button size="sm" className="bg-brand mt-3 border-0 text-white" onClick={() => setUpgrade('modelo')}>
                                                <Crown className="size-4" /> Ver planos
                                            </Button>
                                        </div>
                                    </div>
                                )}
                                <InputError message={form.errors.template} />
                            </section>
                        )}

                        {aba === 'personalizar' && (
                            <PainelPersonalizarCartao
                                valor={form.data.custom}
                                onChange={(v) => form.setData('custom', v)}
                                marca={marca}
                                temLogoMarca={!!logoMarca}
                                liberado={temPro}
                                desabilitado={!pode.editar}
                            />
                        )}

                        {aba === 'compartilhar' && (
                            <div className="space-y-6">
                                <section className="surface grid gap-6 p-5 sm:grid-cols-[220px_1fr] md:p-6">
                                    <div className="rounded-2xl border bg-white p-3">
                                        {qr ? <img src={qr} alt="QR Code do cartão" className="w-full" /> : <div className="aspect-square" />}
                                    </div>
                                    <div className="space-y-3">
                                        <h2 className="font-semibold">QR Code e link</h2>
                                        <p className="text-muted-foreground text-sm">
                                            Imprima em cartão de papel, crachá, balcão, vitrine ou cardápio. Quem aponta a câmera abre o seu cartão.
                                        </p>
                                        <div className="flex gap-2">
                                            <Input readOnly value={cartao.url} className="font-mono text-xs" />
                                            <Button type="button" variant="outline" size="icon" onClick={copiar} aria-label="Copiar link">
                                                {copiado ? <Check className="size-4" /> : <Copy className="size-4" />}
                                            </Button>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {qr && (
                                                <Button asChild>
                                                    <a href={qr} download={`qrcode-${cartao.slug}.png`}>
                                                        <Download className="size-4" /> Baixar QR Code
                                                    </a>
                                                </Button>
                                            )}
                                            <Button variant="outline" asChild>
                                                <a
                                                    href={`https://wa.me/?text=${encodeURIComponent('Meu cartão de visitas: ' + cartao.url)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    Enviar no WhatsApp
                                                </a>
                                            </Button>
                                        </div>
                                    </div>
                                </section>
                                <section className="surface space-y-4 p-5 md:p-6">
                                    <h2 className="flex items-center gap-2 font-semibold">
                                        <Smartphone className="size-5" /> Instale no SEU celular para compartilhar rápido
                                    </h2>
                                    <ol className="text-muted-foreground list-decimal space-y-2 pl-5 text-sm">
                                        <li>No seu celular, abra o link do cartão (ou aponte a câmera para o QR Code ao lado).</li>
                                        <li>
                                            <strong>Android:</strong> toque em <strong>Instalar</strong>. <strong>iPhone (Safari):</strong>{' '}
                                            Compartilhar → <strong>Adicionar à Tela de Início</strong>.
                                        </li>
                                        <li>
                                            Pronto: o ícone com a sua foto fica na tela. Ao conhecer alguém, abra e toque no botão de QR para mostrar
                                            ou enviar.
                                        </li>
                                    </ol>
                                    <p className="text-muted-foreground text-sm">
                                        Quem recebe também pode instalar o seu cartão ou tocar em <strong>Salvar contato</strong> para levar tudo para
                                        a agenda. Mudou o telefone? É só editar aqui — todos os cartões instalados se atualizam.
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                        Use também na assinatura de e-mail e na bio:{' '}
                                        <span className="font-mono">{cartao.url.replace(/^https?:\/\//, '')}</span>
                                    </p>
                                </section>
                            </div>
                        )}

                        {aba === 'contatos' && (
                            <section className="surface overflow-hidden">
                                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                                    <div>
                                        <h2 className="font-semibold">Contatos recebidos</h2>
                                        <p className="text-muted-foreground text-sm">Pessoas que deixaram o contato no seu cartão.</p>
                                    </div>
                                    <div className="flex gap-2">
                                        {naoLidos > 0 && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => router.post(route('studio.cards.leads.read', cartao.id), {}, { preserveScroll: true })}
                                            >
                                                Marcar como lidos
                                            </Button>
                                        )}
                                        <Button variant="outline" size="sm" asChild>
                                            <a href={route('studio.cards.leads.export', cartao.id)}>
                                                <Download className="size-4" /> Exportar planilha
                                            </a>
                                        </Button>
                                    </div>
                                </div>
                                <ul className="divide-y">
                                    {contatos.length === 0 && (
                                        <li className="text-muted-foreground px-5 py-10 text-center text-sm">Nenhum contato ainda.</li>
                                    )}
                                    {contatos.map((l) => {
                                        const zap = l.phone
                                            ? 'https://wa.me/' + (l.phone.replace(/\D/g, '').length <= 11 ? '55' : '') + l.phone.replace(/\D/g, '')
                                            : null;
                                        return (
                                            <li key={l.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center">
                                                <div className="min-w-0 flex-1">
                                                    <p className="flex items-center gap-2 font-medium">
                                                        {l.name} {!l.read && <Badge>Novo</Badge>}
                                                    </p>
                                                    <p className="text-muted-foreground text-sm">{[l.phone, l.email].filter(Boolean).join(' · ')}</p>
                                                    {l.message && <p className="mt-1 text-sm">“{l.message}”</p>}
                                                </div>
                                                <span className="text-muted-foreground text-xs">{dataHora(l.created_at)}</span>
                                                {zap && (
                                                    <Button size="sm" variant="outline" asChild>
                                                        <a href={zap} target="_blank" rel="noopener noreferrer">
                                                            <Icone nome="whatsapp" className="size-4" /> Responder
                                                        </a>
                                                    </Button>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}
                    </div>

                    <aside className="hidden lg:block">
                        <div className="sticky top-20 flex flex-col items-center gap-3">
                            <div className="flex w-full items-center justify-between">
                                <p className="text-muted-foreground text-sm font-medium">Prévia (como app)</p>
                                {seletorModo}
                            </div>
                            <div className="w-[340px] rounded-[2.75rem] bg-gradient-to-b from-zinc-700 to-zinc-900 p-2.5 shadow-2xl">
                                <div className="relative h-[680px] overflow-hidden rounded-[2.25rem] bg-black">
                                    <div className="absolute top-2.5 left-1/2 z-30 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
                                    <div className="lk-sem-entrada h-full overflow-y-auto">{previa}</div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            <div className={cn('pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-4', !form.isDirty && 'lg:hidden')}>
                <div className="bg-background/90 pointer-events-auto flex items-center gap-2 rounded-full border p-1.5 shadow-xl backdrop-blur">
                    <Button variant="ghost" className="rounded-full lg:hidden" onClick={() => setPreviaCelular(true)}>
                        <Smartphone className="size-4" /> Prévia
                    </Button>
                    {pode.editar && form.isDirty && (
                        <Button className="rounded-full px-6" onClick={() => salvar()} disabled={form.processing}>
                            Salvar cartão
                        </Button>
                    )}
                </div>
            </div>

            {previaCelular && (
                <div className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-sm lg:hidden">
                    <div className="flex items-center justify-between p-3">
                        {seletorModo}
                        <Button variant="secondary" size="sm" className="rounded-full" onClick={() => setPreviaCelular(false)}>
                            Fechar
                        </Button>
                    </div>
                    <div className="lk-sem-entrada mx-3 mb-3 flex-1 overflow-y-auto rounded-3xl">{previa}</div>
                </div>
            )}

            <ModalUpgrade
                aberto={upgrade !== null}
                fechar={() => setUpgrade(null)}
                planos={planos}
                recomendado={upgrade === 'equipe' ? 'loja' : 'start'}
                titulo={upgrade === 'equipe' ? 'Um cartão para cada pessoa da equipe' : `Gostou do modelo ${modelo.nome}?`}
                texto={
                    upgrade === 'equipe'
                        ? 'No plano Loja você cria até 10 cartões — ideal para vendedores, corretores e equipes.'
                        : 'Ele faz parte dos planos pagos. Assine e ele é aplicado no seu cartão na hora — ou escolha um modelo grátis.'
                }
                podePagar={pode.pagar}
                pagamentoDisponivel={pagamentoDisponivel}
            />
        </AppLayout>
    );
}
