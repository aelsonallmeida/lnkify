import InputError from '@/components/input-error';
import { ICONES, Icone, NOMES_REDES } from '@/components/lnkify-page/icones';
import MiniaturaTema from '@/components/lnkify-page/miniatura-tema';
import PaginaTema from '@/components/lnkify-page/pagina-tema';
import { PageHeader } from '@/components/page-header';
import { PainelPersonalizarPagina } from '@/components/personalizar/painel-pagina';
import { ModalUpgrade } from '@/components/planos/modal-upgrade';
import { StatCard } from '@/components/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { aplicarCustomPagina, paginaDaMarca, type CustomPagina, type Marca } from '@/lib/personalizacao';
import { cn } from '@/lib/utils';
import type { DadosPagina, ModoPagina, PlanoInfo, SituacaoPlano, TemaPagina } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Camera,
    Check,
    Copy,
    Crown,
    ExternalLink,
    Eye,
    EyeOff,
    ImagePlus,
    Lock,
    Monitor,
    Moon,
    MousePointerClick,
    Palette,
    Pencil,
    Plus,
    Smartphone,
    Star,
    Sun,
    Trash2,
    Type,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

interface Botao {
    id: number;
    type: 'link' | 'whatsapp' | 'email' | 'telefone';
    label: string;
    value: string;
    icon: string;
    highlight: boolean;
    active: boolean;
    position: number;
    clicks: number;
    image: string | null;
}

interface Props {
    pagina: DadosPagina;
    botoes: Botao[];
    temas: TemaPagina[];
    plano: SituacaoPlano;
    planos: PlanoInfo[];
    estatisticas: { dia: string; visitas: number; cliques: number }[] | null;
    redes: string[];
    icones: string[];
    pode: { editar: boolean; publicar: boolean; pagar: boolean };
    pagamentoDisponivel: boolean;
    abaInicial: 'conteudo' | 'aparencia';
}

const EXEMPLO = [
    { id: 1, label: 'Fale comigo no WhatsApp', icon: 'whatsapp', highlight: true },
    { id: 2, label: 'Meu site', icon: 'site', highlight: false },
    { id: 3, label: 'Instagram', icon: 'instagram', highlight: false },
];

const TIPOS = [
    { valor: 'link', nome: 'Link', dica: 'meusite.com.br' },
    { valor: 'whatsapp', nome: 'WhatsApp', dica: '(11) 91234-5678' },
    { valor: 'email', nome: 'E-mail', dica: 'contato@email.com' },
    { valor: 'telefone', nome: 'Telefone', dica: '(11) 3333-4444' },
] as const;

const PLACEHOLDER_REDE: Record<string, string> = {
    instagram: '@seuusuario',
    whatsapp: '(11) 91234-5678',
    canal_whatsapp: 'https://whatsapp.com/channel/...',
    tiktok: '@seuusuario',
    youtube: '@seucanal',
    telegram: '@seucanal',
    kwai: 'https://kwai.com/...',
    threads: '@seuusuario',
    facebook: 'suapagina',
    x: '@seuusuario',
    linkedin: 'seu-perfil',
    pinterest: 'seuusuario',
    twitch: 'seucanal',
    discord: 'https://discord.gg/...',
    spotify: 'https://open.spotify.com/...',
    site: 'https://seusite.com.br',
    email: 'voce@email.com',
};

function Grafico({ estatisticas, abrirPlanos }: { estatisticas: Props['estatisticas']; abrirPlanos: () => void }) {
    const [dias, setDias] = useState(30);
    if (!estatisticas) {
        return (
            <button
                type="button"
                onClick={abrirPlanos}
                className="surface hover:border-primary/40 mt-4 flex w-full items-center gap-4 p-4 text-left transition"
            >
                <span className="bg-brand flex size-10 shrink-0 items-center justify-center rounded-xl text-white">
                    <Lock className="size-5" />
                </span>
                <span className="flex-1">
                    <strong className="block text-sm">Estatísticas por dia</strong>
                    <span className="text-muted-foreground text-sm">Veja o gráfico de visitas e cliques dos últimos 90 dias no plano Pro.</span>
                </span>
                <Crown className="text-primary size-5" />
            </button>
        );
    }
    const serie = estatisticas.slice(-dias);
    const max = Math.max(1, ...serie.map((d) => Math.max(d.visitas, d.cliques)));
    const tot = serie.reduce((a, d) => ({ v: a.v + d.visitas, c: a.c + d.cliques }), { v: 0, c: 0 });
    return (
        <section className="surface mt-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="font-semibold">Visitas e cliques por dia</h2>
                    <p className="text-muted-foreground text-sm">
                        {tot.v.toLocaleString('pt-BR')} visitas · {tot.c.toLocaleString('pt-BR')} cliques · taxa de clique{' '}
                        {tot.v ? Math.round((tot.c / tot.v) * 100) : 0}%
                    </p>
                </div>
                <div className="bg-muted inline-flex rounded-full p-1 text-xs font-medium">
                    {[7, 30, 90].map((n) => (
                        <button
                            key={n}
                            type="button"
                            onClick={() => setDias(n)}
                            className={cn('rounded-full px-3 py-1', dias === n ? 'bg-background shadow-sm' : 'text-muted-foreground')}
                        >
                            {n} dias
                        </button>
                    ))}
                </div>
            </div>
            <div className="mt-5 flex h-36 items-end gap-[3px]" role="img" aria-label="Gráfico de visitas e cliques por dia">
                {serie.map((d) => (
                    <div
                        key={d.dia}
                        className="group relative flex h-full flex-1 items-end gap-px"
                        title={`${d.dia.split('-').reverse().join('/')}: ${d.visitas} visitas, ${d.cliques} cliques`}
                    >
                        <div
                            className="bg-primary/80 w-full rounded-t-sm"
                            style={{ height: `${(d.visitas / max) * 100}%`, minHeight: d.visitas ? 2 : 0 }}
                        />
                        <div
                            className="w-full rounded-t-sm bg-fuchsia-500/80"
                            style={{ height: `${(d.cliques / max) * 100}%`, minHeight: d.cliques ? 2 : 0 }}
                        />
                    </div>
                ))}
            </div>
            <div className="text-muted-foreground mt-2 flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                    <span className="bg-primary size-2.5 rounded-sm" /> Visitas
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-sm bg-fuchsia-500" /> Cliques
                </span>
            </div>
        </section>
    );
}

export default function EditorPagina({
    pagina,
    botoes,
    temas,
    plano,
    planos,
    estatisticas,
    redes,
    icones,
    pode,
    pagamentoDisponivel,
    abaInicial,
}: Props) {
    const form = useForm({
        title: pagina.title,
        subtitle: pagina.subtitle ?? '',
        bio: pagina.bio ?? '',
        slug: pagina.slug,
        theme: pagina.theme,
        mode: pagina.mode as ModoPagina,
        accent: pagina.accentSalvo ?? '',
        custom: (pagina.customSalvo ?? {}) as CustomPagina,
        socials: Object.fromEntries(redes.map((r) => [r, pagina.socials[r] ?? ''])) as Record<string, string>,
        published: pagina.published,
    });

    const [aba, setAba] = useState<'conteudo' | 'aparencia'>(abaInicial);
    const [upgrade, setUpgrade] = useState(false);
    const temasPro = plano.recursos.includes('temas_pro');
    const [modoPrevia, setModoPrevia] = useState<'claro' | 'escuro'>(pagina.mode === 'escuro' ? 'escuro' : 'claro');
    const [previaCelular, setPreviaCelular] = useState(false);
    const [copiado, setCopiado] = useState(false);
    const [slugStatus, setSlugStatus] = useState<'ok' | 'ocupado' | 'invalido' | null>(null);
    const [editando, setEditando] = useState<Botao | 'novo' | null>(null);
    const fotoRef = useRef<HTMLInputElement>(null);
    const capaRef = useRef<HTMLInputElement>(null);

    const temaAtual = temas.find((t) => t.chave === form.data.theme) ?? temas[0];
    const temaBloqueado = temaAtual.plano === 'pro' && !temasPro;
    const customAlterado = JSON.stringify(form.data.custom) !== JSON.stringify(pagina.customSalvo ?? {});
    const visual = useMemo(
        () => aplicarCustomPagina(temaAtual, form.data.custom, pagina.fundoImagemSalva, pagina.logo),
        [temaAtual, form.data.custom, pagina.fundoImagemSalva, pagina.logo],
    );

    /* veio da tela "Identidade da marca" com ?aplicar=marca */
    useEffect(() => {
        if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('aplicar') === 'marca' && pagina.marca) {
            form.setData('custom', paginaDaMarca(pagina.marca as Marca, form.data.custom));
            setAba('aparencia');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const enderecoBase = pagina.url.replace(/[^/]+$/, '');

    useEffect(() => {
        if (form.data.mode === 'claro' || form.data.mode === 'escuro') setModoPrevia(form.data.mode);
    }, [form.data.mode]);

    useEffect(() => {
        const slug = form.data.slug;
        if (slug === pagina.slug) return setSlugStatus(null);
        const t = setTimeout(async () => {
            try {
                const r = await fetch(route('studio.page.slug', { slug }), { headers: { Accept: 'application/json' } });
                const j = await r.json();
                setSlugStatus(!j.valido ? 'invalido' : j.disponivel ? 'ok' : 'ocupado');
            } catch {
                setSlugStatus(null);
            }
        }, 400);
        return () => clearTimeout(t);
    }, [form.data.slug, pagina.slug]);

    const redesPrevia = useMemo(
        () =>
            Object.entries(form.data.socials)
                .filter(([, v]) => v.trim() !== '')
                .map(([rede]) => ({ rede, url: '#' })),
        [form.data.socials],
    );

    const totalCliques = botoes.reduce((s, b) => s + b.clicks, 0);
    const ativos = botoes.filter((b) => b.active);

    const salvar = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (temaBloqueado || (!temasPro && (customAlterado || form.data.accent !== (pagina.accentSalvo ?? '')))) {
            setUpgrade(true); // experimentou algo pago: na hora de aplicar, sugere o plano
            return;
        }
        form.patch(route('studio.page.update'), { preserveScroll: true });
    };

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(pagina.url);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            /* sem permissão de área de transferência */
        }
    };

    const enviarFoto = (arquivo: File | undefined) => {
        if (!arquivo) return;
        router.post(route('studio.page.avatar'), { avatar: arquivo }, { forceFormData: true, preserveScroll: true });
    };

    const mover = (id: number, direcao: -1 | 1) => {
        const ids = botoes.map((b) => b.id);
        const i = ids.indexOf(id);
        const j = i + direcao;
        if (j < 0 || j >= ids.length) return;
        [ids[i], ids[j]] = [ids[j], ids[i]];
        router.post(route('studio.links.reorder'), { ordem: ids }, { preserveScroll: true });
    };

    const alternarBotao = (b: Botao, campo: 'active' | 'highlight') => {
        router.patch(
            route('studio.links.update', b.id),
            { type: b.type, label: b.label, value: b.value, icon: b.icon, highlight: b.highlight, active: b.active, [campo]: !b[campo] },
            { preserveScroll: true },
        );
    };

    const previa = (
        <PaginaTema
            previa
            tema={visual.tema}
            extras={visual.extras}
            modo={modoPrevia}
            titulo={form.data.title || 'Seu nome'}
            subtitulo={form.data.subtitle}
            bio={form.data.bio}
            avatar={pagina.avatar}
            capa={pagina.capa}
            accent={form.data.accent || null}
            botoes={ativos.map((b) => ({
                id: b.id,
                label: b.label,
                icon: b.icon,
                highlight: b.highlight,
                image: pagina.imagensBotoes ? b.image : null,
            }))}
            redes={redesPrevia}
            marcaLnkify={pagina.marcaLnkify}
            verificado={pagina.verificado}
        />
    );

    const seletorModoPrevia = (
        <div className="bg-muted inline-flex rounded-full p-1 text-xs font-medium">
            {(['claro', 'escuro'] as const).map((m) => (
                <button
                    key={m}
                    type="button"
                    onClick={() => setModoPrevia(m)}
                    className={cn(
                        'flex items-center gap-1.5 rounded-full px-3 py-1.5 transition',
                        modoPrevia === m ? 'bg-background shadow-sm' : 'text-muted-foreground',
                    )}
                >
                    {m === 'claro' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />} {m === 'claro' ? 'Claro' : 'Escuro'}
                </button>
            ))}
        </div>
    );

    return (
        <AppLayout breadcrumbs={[{ title: 'Minha página', href: route('studio.page') }]}>
            <Head title="Minha página" />
            <div className="mx-auto w-full max-w-7xl p-4 pb-28 md:p-8 md:pb-28">
                <PageHeader
                    titulo="Minha página"
                    descricao="Sua Lnkify Page: monte, escolha o visual e compartilhe um link só."
                    acoes={
                        <>
                            <Button variant="outline" onClick={copiar}>
                                {copiado ? <Check className="size-4" /> : <Copy className="size-4" />} {copiado ? 'Copiado!' : 'Copiar link'}
                            </Button>
                            <Button asChild>
                                <a href={pagina.url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="size-4" /> Abrir página
                                </a>
                            </Button>
                        </>
                    }
                />

                <div className="surface mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className={cn('size-2.5 shrink-0 rounded-full', pagina.published ? 'bg-success' : 'bg-muted-foreground')} />
                        <a href={pagina.url} target="_blank" rel="noopener noreferrer" className="truncate font-mono text-sm hover:underline">
                            {pagina.url.replace(/^https?:\/\//, '')}
                        </a>
                        <Badge variant={pagina.published ? 'secondary' : 'outline'}>{pagina.published ? 'No ar' : 'Fora do ar'}</Badge>
                    </div>
                    {pode.publicar && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                                router.patch(
                                    route('studio.page.update'),
                                    { ...form.data, theme: pagina.theme, published: !pagina.published },
                                    { preserveScroll: true },
                                )
                            }
                        >
                            {pagina.published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}{' '}
                            {pagina.published ? 'Tirar do ar' : 'Publicar'}
                        </Button>
                    )}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 md:gap-4">
                    <StatCard rotulo="Visitas" valor={pagina.views.toLocaleString('pt-BR')} icone={Eye} destaque />
                    <StatCard rotulo="Cliques" valor={totalCliques.toLocaleString('pt-BR')} icone={MousePointerClick} />
                    <StatCard rotulo="Botões no ar" valor={ativos.length} icone={Smartphone} />
                </div>

                <Grafico estatisticas={estatisticas} abrirPlanos={() => setUpgrade(true)} />

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <div className="min-w-0">
                        <div className="bg-muted mb-6 inline-flex rounded-xl p-1">
                            {(
                                [
                                    ['conteudo', 'Conteúdo', Type],
                                    ['aparencia', 'Aparência', Palette],
                                ] as const
                            ).map(([chave, nome, I]) => (
                                <button
                                    key={chave}
                                    type="button"
                                    onClick={() => setAba(chave)}
                                    className={cn(
                                        'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition',
                                        aba === chave ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <I className="size-4" /> {nome}
                                </button>
                            ))}
                        </div>

                        {aba === 'conteudo' && (
                            <div className="space-y-6">
                                {/* Perfil */}
                                <form onSubmit={salvar} className="surface space-y-5 p-5 md:p-6">
                                    <h2 className="font-semibold">Perfil</h2>
                                    <div className="flex items-center gap-4">
                                        <button
                                            type="button"
                                            disabled={!pode.editar}
                                            onClick={() => fotoRef.current?.click()}
                                            className="group bg-muted relative size-20 shrink-0 overflow-hidden rounded-full"
                                            aria-label="Trocar foto"
                                        >
                                            {pagina.avatar ? (
                                                <img src={pagina.avatar} alt="" className="size-full object-cover" />
                                            ) : (
                                                <span className="text-muted-foreground flex size-full items-center justify-center">
                                                    <Camera className="size-6" />
                                                </span>
                                            )}
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
                                                <Camera className="size-5" />
                                            </span>
                                        </button>
                                        <div className="space-y-1.5">
                                            <div className="flex gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={!pode.editar}
                                                    onClick={() => fotoRef.current?.click()}
                                                >
                                                    {pagina.avatar ? 'Trocar foto' : 'Enviar foto'}
                                                </Button>
                                                {pagina.avatar && pode.editar && (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => router.delete(route('studio.page.avatar.destroy'), { preserveScroll: true })}
                                                    >
                                                        Remover
                                                    </Button>
                                                )}
                                            </div>
                                            <p className="text-muted-foreground text-xs">JPG, PNG ou WebP, até 2 MB. Quadrada fica melhor.</p>
                                        </div>
                                        <input
                                            ref={fotoRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) => enviarFoto(e.target.files?.[0])}
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label htmlFor="title">Nome</Label>
                                            <Input
                                                id="title"
                                                value={form.data.title}
                                                maxLength={80}
                                                disabled={!pode.editar}
                                                onChange={(e) => form.setData('title', e.target.value)}
                                            />
                                            <InputError message={form.errors.title} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="subtitle">Profissão ou chamada</Label>
                                            <Input
                                                id="subtitle"
                                                value={form.data.subtitle}
                                                maxLength={80}
                                                placeholder="Ex.: Professor de Educação Física"
                                                disabled={!pode.editar}
                                                onChange={(e) => form.setData('subtitle', e.target.value)}
                                            />
                                            <InputError message={form.errors.subtitle} />
                                        </div>
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="flex justify-between">
                                            <Label htmlFor="bio">Descrição</Label>
                                            <span className="text-muted-foreground text-xs tabular-nums">{form.data.bio.length}/300</span>
                                        </div>
                                        <textarea
                                            id="bio"
                                            value={form.data.bio}
                                            maxLength={300}
                                            rows={3}
                                            disabled={!pode.editar}
                                            onChange={(e) => form.setData('bio', e.target.value)}
                                            className="border-input bg-background focus-visible:ring-ring min-h-[84px] w-full rounded-md border px-3 py-2 text-base focus-visible:ring-2 focus-visible:outline-hidden md:text-sm"
                                        />
                                        <InputError message={form.errors.bio} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="slug">Endereço da página</Label>
                                        <div className="border-input focus-within:ring-ring flex rounded-md border focus-within:ring-2">
                                            <span className="text-muted-foreground bg-muted flex items-center rounded-l-md px-3 text-sm whitespace-nowrap">
                                                {enderecoBase.replace(/^https?:\/\//, '')}
                                            </span>
                                            <input
                                                id="slug"
                                                value={form.data.slug}
                                                maxLength={30}
                                                disabled={!pode.editar}
                                                onChange={(e) => form.setData('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                                className="min-w-0 flex-1 rounded-r-md bg-transparent px-3 py-2 font-mono text-sm outline-none"
                                            />
                                        </div>
                                        {slugStatus === 'ok' && <p className="text-success text-xs">Disponível!</p>}
                                        {slugStatus === 'ocupado' && <p className="text-destructive text-xs">Este endereço já está em uso.</p>}
                                        {slugStatus === 'invalido' && (
                                            <p className="text-destructive text-xs">Use de 3 a 30 letras minúsculas, números ou hífen.</p>
                                        )}
                                        <InputError message={form.errors.slug} />
                                    </div>
                                </form>

                                {/* Botões */}
                                <section className="surface p-5 md:p-6">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <h2 className="font-semibold">Botões</h2>
                                            <p className="text-muted-foreground text-sm">Site, WhatsApp, redes, loja — o que você quiser.</p>
                                        </div>
                                        {pode.editar && (
                                            <Button onClick={() => setEditando('novo')}>
                                                <Plus className="size-4" /> Adicionar
                                            </Button>
                                        )}
                                    </div>
                                    <ul className="mt-5 space-y-2">
                                        {botoes.map((b, i) => (
                                            <li key={b.id} className={cn('flex items-center gap-3 rounded-xl border p-3', !b.active && 'opacity-55')}>
                                                <span className="bg-accent text-accent-foreground flex size-10 shrink-0 items-center justify-center rounded-lg">
                                                    <Icone nome={b.icon} className="size-5" />
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                                                        {b.label}{' '}
                                                        {b.highlight && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />}
                                                    </p>
                                                    <p className="text-muted-foreground truncate text-xs">
                                                        {b.value} · {b.clicks} {b.clicks === 1 ? 'clique' : 'cliques'}
                                                    </p>
                                                </div>
                                                {pode.editar && (
                                                    <div className="flex shrink-0 items-center">
                                                        <div className="hidden sm:flex">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8"
                                                                disabled={i === 0}
                                                                onClick={() => mover(b.id, -1)}
                                                                aria-label="Subir"
                                                            >
                                                                <ArrowUp className="size-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8"
                                                                disabled={i === botoes.length - 1}
                                                                onClick={() => mover(b.id, 1)}
                                                                aria-label="Descer"
                                                            >
                                                                <ArrowDown className="size-4" />
                                                            </Button>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8"
                                                            onClick={() => alternarBotao(b, 'highlight')}
                                                            aria-label="Destacar"
                                                        >
                                                            <Star className={cn('size-4', b.highlight && 'fill-amber-400 text-amber-400')} />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8"
                                                            onClick={() => alternarBotao(b, 'active')}
                                                            aria-label={b.active ? 'Esconder' : 'Mostrar'}
                                                        >
                                                            {b.active ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-8"
                                                            onClick={() => setEditando(b)}
                                                            aria-label="Editar"
                                                        >
                                                            <Pencil className="size-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="text-destructive size-8"
                                                            onClick={() =>
                                                                confirm(`Remover o botão “${b.label}”?`) &&
                                                                router.delete(route('studio.links.destroy', b.id), { preserveScroll: true })
                                                            }
                                                            aria-label="Remover"
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </li>
                                        ))}
                                        {botoes.length === 0 && (
                                            <li className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
                                                Nenhum botão ainda. Comece pelo seu WhatsApp ou Instagram.
                                            </li>
                                        )}
                                    </ul>
                                </section>

                                {/* Redes */}
                                <section className="surface space-y-4 p-5 md:p-6">
                                    <div>
                                        <h2 className="font-semibold">Redes sociais</h2>
                                        <p className="text-muted-foreground text-sm">
                                            Aparecem como ícones abaixo da descrição. Deixe em branco o que não usar.
                                        </p>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {redes.map((r) => (
                                            <div key={r} className="grid gap-1.5">
                                                <Label htmlFor={`rede-${r}`} className="flex items-center gap-2">
                                                    <Icone nome={r} className="size-4" /> {NOMES_REDES[r]}
                                                </Label>
                                                <Input
                                                    id={`rede-${r}`}
                                                    value={form.data.socials[r]}
                                                    placeholder={PLACEHOLDER_REDE[r]}
                                                    disabled={!pode.editar}
                                                    maxLength={200}
                                                    onChange={(e) => form.setData('socials', { ...form.data.socials, [r]: e.target.value })}
                                                />
                                                <InputError message={(form.errors as Record<string, string>)[`socials.${r}`]} />
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        )}

                        {aba === 'aparencia' && (
                            <div className="space-y-6">
                                <section className="surface grid gap-5 p-5 md:grid-cols-2 md:p-6">
                                    <div className="space-y-3">
                                        <div>
                                            <h2 className="font-semibold">Foto de capa</h2>
                                            <p className="text-muted-foreground text-sm">
                                                Aparece no topo dos temas com capa (Café, Rosé, Noite estrelada) e grande nos temas Magazine e
                                                Esporte.
                                            </p>
                                        </div>
                                        <div
                                            className="bg-muted relative aspect-[16/7] overflow-hidden rounded-xl"
                                            style={pagina.capa ? { background: `center / cover url("${pagina.capa}")` } : undefined}
                                        >
                                            {!pagina.capa && (
                                                <span className="text-muted-foreground absolute inset-0 flex items-center justify-center text-sm">
                                                    Sem foto — usa o gradiente do tema
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={!pode.editar}
                                                onClick={() => capaRef.current?.click()}
                                            >
                                                <ImagePlus className="size-4" /> {pagina.capa ? 'Trocar capa' : 'Enviar capa'}
                                            </Button>
                                            {pagina.capa && pode.editar && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => router.delete(route('studio.page.cover.destroy'), { preserveScroll: true })}
                                                >
                                                    Remover
                                                </Button>
                                            )}
                                        </div>
                                        <input
                                            ref={capaRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) =>
                                                e.target.files?.[0] &&
                                                router.post(
                                                    route('studio.page.cover'),
                                                    { capa: e.target.files[0] },
                                                    { forceFormData: true, preserveScroll: true },
                                                )
                                            }
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <h2 className="flex items-center gap-2 font-semibold">
                                                Cor de destaque {!temasPro && <Badge className="bg-brand border-0 text-white">PRO</Badge>}
                                            </h2>
                                            <p className="text-muted-foreground text-sm">
                                                Troca a cor dos botões em destaque e da foto pela cor da sua marca.
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {['', '#2f7bff', '#8b5cf6', '#e11d48', '#f97316', '#eab308', '#16a34a', '#0d9488', '#111827'].map((c) => (
                                                <button
                                                    key={c || 'tema'}
                                                    type="button"
                                                    disabled={!pode.editar}
                                                    onClick={() => form.setData('accent', c)}
                                                    title={c || 'Cor do tema'}
                                                    className={cn(
                                                        'size-9 rounded-full border-2 transition',
                                                        form.data.accent === c ? 'border-primary scale-110' : 'border-transparent',
                                                    )}
                                                    style={{ background: c || 'conic-gradient(#22d3ee,#8b5cf6,#e11d48,#22d3ee)' }}
                                                />
                                            ))}
                                            <label
                                                className="relative flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border text-xs"
                                                title="Escolher outra cor"
                                            >
                                                +
                                                <input
                                                    type="color"
                                                    className="absolute inset-0 cursor-pointer opacity-0"
                                                    value={form.data.accent || '#2f7bff'}
                                                    disabled={!pode.editar}
                                                    onChange={(e) => form.setData('accent', e.target.value)}
                                                />
                                            </label>
                                        </div>
                                        <p className="text-muted-foreground text-xs">
                                            {form.data.accent ? `Cor escolhida: ${form.data.accent}` : 'Usando a cor do tema.'}
                                        </p>
                                        <InputError message={(form.errors as Record<string, string>).accent} />
                                    </div>
                                </section>

                                <section className="surface space-y-4 p-5 md:p-6">
                                    <div>
                                        <h2 className="font-semibold">Modo de cor</h2>
                                        <p className="text-muted-foreground text-sm">
                                            Em “Automático”, a página segue o celular de quem visita. O visitante também pode trocar.
                                        </p>
                                    </div>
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
                                                disabled={!pode.editar}
                                                onClick={() => form.setData('mode', m)}
                                                className={cn(
                                                    'flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition',
                                                    form.data.mode === m ? 'border-primary ring-primary/30 bg-accent ring-2' : 'hover:bg-muted',
                                                )}
                                            >
                                                <I className="size-5" /> {nome}
                                            </button>
                                        ))}
                                    </div>
                                </section>

                                <section className="surface space-y-4 p-5 md:p-6">
                                    <div className="flex flex-wrap items-end justify-between gap-2">
                                        <div>
                                            <h2 className="font-semibold">Tema</h2>
                                            <p className="text-muted-foreground text-sm">
                                                Seu plano: <strong>{plano.nome}</strong>.{' '}
                                                {temasPro
                                                    ? 'Todos os temas liberados.'
                                                    : 'Experimente qualquer tema — os Pro são liberados nos planos pagos.'}
                                            </p>
                                        </div>
                                        {seletorModoPrevia}
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                                        {temas.map((t) => {
                                            const bloqueado = t.plano === 'pro' && !temasPro;
                                            const ativo = form.data.theme === t.chave;
                                            return (
                                                <button
                                                    key={t.chave}
                                                    type="button"
                                                    disabled={!pode.editar}
                                                    onClick={() => form.setData('theme', t.chave)}
                                                    className={cn(
                                                        'group overflow-hidden rounded-xl border text-left transition',
                                                        ativo ? 'border-primary ring-primary/30 ring-2' : 'hover:border-primary/40',
                                                    )}
                                                >
                                                    <div className="relative">
                                                        <MiniaturaTema
                                                            tema={t}
                                                            modo={modoPrevia}
                                                            titulo={form.data.title || 'Seu nome'}
                                                            subtitulo={form.data.subtitle}
                                                            avatar={pagina.avatar}
                                                            capa={pagina.capa}
                                                            botoes={(ativos.length ? ativos : EXEMPLO).map((b) => ({
                                                                id: b.id,
                                                                label: b.label,
                                                                icon: b.icon,
                                                                highlight: b.highlight,
                                                            }))}
                                                            redes={redesPrevia}
                                                        />
                                                        {t.plano === 'pro' && (
                                                            <span className="bg-brand absolute top-2 right-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white">
                                                                {bloqueado ? <Lock className="size-3" /> : <Crown className="size-3" />} PRO
                                                            </span>
                                                        )}
                                                        {ativo && (
                                                            <span className="bg-primary text-primary-foreground absolute top-2 left-2 flex size-5 items-center justify-center rounded-full">
                                                                <Check className="size-3" />
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="p-2.5">
                                                        <p className="text-sm font-medium">{t.nome}</p>
                                                        <p className="text-muted-foreground line-clamp-1 text-xs">{t.descricao}</p>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {temaBloqueado && (
                                        <div className="border-primary/30 bg-accent flex items-start gap-3 rounded-xl border p-4 text-sm">
                                            <Crown className="text-primary mt-0.5 size-5 shrink-0" />
                                            <div className="flex-1">
                                                <p>
                                                    <strong>{temaAtual.nome}</strong> é um tema Pro. Veja a prévia à vontade — para aplicar na sua
                                                    página, assine a partir do plano Start.
                                                </p>
                                                <Button size="sm" className="bg-brand mt-3 border-0 text-white" onClick={() => setUpgrade(true)}>
                                                    <Crown className="size-4" /> Ver planos
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                    <InputError message={form.errors.theme} />
                                </section>

                                <PainelPersonalizarPagina
                                    valor={form.data.custom}
                                    onChange={(v) => form.setData('custom', v)}
                                    marca={pagina.marca as Marca | null}
                                    logo={pagina.logo}
                                    fundoImagem={pagina.fundoImagemSalva}
                                    liberado={temasPro}
                                    desabilitado={!pode.editar}
                                />
                                <InputError message={(form.errors as Record<string, string>).custom} />
                            </div>
                        )}
                    </div>

                    {/* Prévia no computador */}
                    <aside className="hidden lg:block">
                        <div className="sticky top-20 flex flex-col items-center gap-3">
                            <div className="flex w-full items-center justify-between">
                                <p className="text-muted-foreground text-sm font-medium">Prévia</p>
                                {seletorModoPrevia}
                            </div>
                            <div className="w-[340px] rounded-[2.75rem] bg-gradient-to-b from-zinc-700 to-zinc-900 p-2.5 shadow-2xl dark:from-zinc-600 dark:to-zinc-800">
                                <div className="relative h-[680px] overflow-hidden rounded-[2.25rem] bg-black">
                                    <div className="absolute top-2.5 left-1/2 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
                                    <div className="lk-sem-entrada h-full overflow-y-auto">{previa}</div>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>

            {/* Barra de salvar + prévia no celular */}
            <div className={cn('pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-4', !form.isDirty && 'lg:hidden')}>
                <div className="bg-background/90 pointer-events-auto flex items-center gap-2 rounded-full border p-1.5 shadow-xl backdrop-blur">
                    <Button variant="ghost" className="rounded-full lg:hidden" onClick={() => setPreviaCelular(true)}>
                        <Smartphone className="size-4" /> Prévia
                    </Button>
                    {pode.editar && form.isDirty && (
                        <Button className="rounded-full px-6" onClick={() => salvar()} disabled={form.processing}>
                            Salvar alterações
                        </Button>
                    )}
                </div>
            </div>

            {previaCelular && (
                <div className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-sm lg:hidden">
                    <div className="flex items-center justify-between p-3">
                        {seletorModoPrevia}
                        <Button
                            variant="secondary"
                            size="icon"
                            className="rounded-full"
                            onClick={() => setPreviaCelular(false)}
                            aria-label="Fechar prévia"
                        >
                            <X className="size-4" />
                        </Button>
                    </div>
                    <div className="lk-sem-entrada mx-3 mb-3 flex-1 overflow-y-auto rounded-3xl">{previa}</div>
                </div>
            )}

            <DialogoBotao
                editando={editando}
                icones={icones}
                fechar={() => setEditando(null)}
                podeImagem={pagina.imagensBotoes}
                pedirUpgrade={() => {
                    setEditando(null);
                    setUpgrade(true);
                }}
            />
            <ModalUpgrade
                aberto={upgrade}
                fechar={() => setUpgrade(false)}
                planos={planos}
                recomendado="start"
                titulo={`Gostou do tema ${temaAtual.nome}?`}
                texto="Ele faz parte dos planos pagos. Assine e ele é aplicado na sua página na hora — ou volte e escolha um tema grátis."
                podePagar={pode.pagar}
                pagamentoDisponivel={pagamentoDisponivel}
            />
        </AppLayout>
    );
}

function DialogoBotao({
    editando,
    icones,
    fechar,
    podeImagem,
    pedirUpgrade,
}: {
    editando: Botao | 'novo' | null;
    icones: string[];
    fechar: () => void;
    podeImagem: boolean;
    pedirUpgrade: () => void;
}) {
    const imagemRef = useRef<HTMLInputElement>(null);
    const novo = editando === 'novo';
    const atual = editando && editando !== 'novo' ? editando : null;
    const form = useForm<{ type: Botao['type']; label: string; value: string; icon: string; highlight: boolean; active: boolean }>({
        type: 'link',
        label: '',
        value: '',
        icon: '',
        highlight: false,
        active: true,
    });

    useEffect(() => {
        if (!editando) return;
        form.clearErrors();
        form.setData(
            atual
                ? { type: atual.type, label: atual.label, value: atual.value, icon: atual.icon, highlight: atual.highlight, active: atual.active }
                : { type: 'link', label: '', value: '', icon: '', highlight: false, active: true },
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editando]);

    const tipo = TIPOS.find((t) => t.valor === form.data.type)!;

    const enviar = (e: React.FormEvent) => {
        e.preventDefault();
        const dados = { onSuccess: () => fechar(), preserveScroll: true };
        form.transform((d) => ({ ...d, icon: d.icon || null }));
        if (atual) form.patch(route('studio.links.update', atual.id), dados);
        else form.post(route('studio.links.store'), dados);
    };

    return (
        <Dialog open={editando !== null} onOpenChange={(v) => !v && fechar()}>
            <DialogContent className="sm:max-w-lg">
                <form onSubmit={enviar} className="space-y-5">
                    <DialogHeader>
                        <DialogTitle>{novo ? 'Novo botão' : 'Editar botão'}</DialogTitle>
                        <DialogDescription>Escolha o tipo, escreva o texto e para onde ele leva.</DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-4 gap-1.5">
                        {TIPOS.map((t) => (
                            <button
                                key={t.valor}
                                type="button"
                                onClick={() => form.setData('type', t.valor)}
                                className={cn(
                                    'flex flex-col items-center gap-1 rounded-lg border px-1 py-2.5 text-xs font-medium transition',
                                    form.data.type === t.valor ? 'border-primary bg-accent' : 'hover:bg-muted',
                                )}
                            >
                                <Icone nome={t.valor === 'link' ? 'site' : t.valor} className="size-4" /> {t.nome}
                            </button>
                        ))}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="b-label">Texto do botão</Label>
                        <Input
                            id="b-label"
                            value={form.data.label}
                            maxLength={60}
                            placeholder={form.data.type === 'whatsapp' ? 'Fale comigo no WhatsApp' : 'Ex.: Meu site profissional'}
                            onChange={(e) => form.setData('label', e.target.value)}
                            autoFocus
                        />
                        <InputError message={form.errors.label} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="b-value">{form.data.type === 'link' ? 'Endereço' : form.data.type === 'email' ? 'E-mail' : 'Número'}</Label>
                        <Input
                            id="b-value"
                            value={form.data.value}
                            maxLength={500}
                            placeholder={tipo.dica}
                            inputMode={
                                form.data.type === 'whatsapp' || form.data.type === 'telefone' ? 'tel' : form.data.type === 'email' ? 'email' : 'url'
                            }
                            onChange={(e) => form.setData('value', e.target.value)}
                        />
                        <InputError message={form.errors.value} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="b-icon">Ícone</Label>
                        <select
                            id="b-icon"
                            value={form.data.icon}
                            onChange={(e) => form.setData('icon', e.target.value)}
                            className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                        >
                            <option value="">Automático (pelo endereço)</option>
                            {icones.map((i) => (
                                <option key={i} value={i}>
                                    {ICONES[i]?.nome ?? i}
                                </option>
                            ))}
                        </select>
                    </div>
                    {atual && (
                        <div className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                            <div className="bg-muted flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg">
                                {atual.image ? (
                                    <img src={atual.image} alt="" className="size-full object-cover" />
                                ) : (
                                    <ImagePlus className="text-muted-foreground size-5" />
                                )}
                            </div>
                            <div className="flex-1">
                                <strong className="flex items-center gap-1.5">
                                    Imagem do botão {!podeImagem && <Badge className="bg-brand border-0 text-white">PRO</Badge>}
                                </strong>
                                <span className="text-muted-foreground block text-xs">
                                    Miniatura ao lado do texto. Com “Destacar”, vira um cartão grande com a imagem.
                                </span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => (podeImagem ? imagemRef.current?.click() : pedirUpgrade())}
                                >
                                    {atual.image ? 'Trocar' : 'Enviar'}
                                </Button>
                                {atual.image && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() =>
                                            router.delete(route('studio.links.image.destroy', atual.id), { preserveScroll: true, onSuccess: fechar })
                                        }
                                    >
                                        Remover
                                    </Button>
                                )}
                            </div>
                            <input
                                ref={imagemRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) =>
                                    e.target.files?.[0] &&
                                    router.post(
                                        route('studio.links.image', atual.id),
                                        { imagem: e.target.files[0] },
                                        { forceFormData: true, preserveScroll: true, onSuccess: fechar },
                                    )
                                }
                            />
                        </div>
                    )}
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm">
                        <input
                            type="checkbox"
                            className="accent-primary size-4"
                            checked={form.data.highlight}
                            onChange={(e) => form.setData('highlight', e.target.checked)}
                        />
                        <span>
                            <strong>Destacar este botão</strong>
                            <span className="text-muted-foreground block text-xs">Ganha a cor de destaque do tema e um brilho.</span>
                        </span>
                    </label>

                    <DialogFooter className="gap-2">
                        <Button type="button" variant="ghost" onClick={fechar}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {novo ? 'Adicionar botão' : 'Salvar'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
