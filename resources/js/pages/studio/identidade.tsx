import CartaoVisita from '@/components/cartao/cartao-visita';
import MiniaturaTema from '@/components/lnkify-page/miniatura-tema';
import { PageHeader } from '@/components/page-header';
import { Bloco, CorCampo, FonteCampo } from '@/components/personalizar/campos';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { aplicarCustomCartao, aplicarCustomPagina, cartaoDaMarca, type Marca, paginaDaMarca } from '@/lib/personalizacao';
import type { ModeloCartao, TemaPagina } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Crown, IdCard, ImagePlus, Smartphone } from 'lucide-react';
import { useMemo, useRef } from 'react';

interface Props {
    marca: Marca;
    logo: string | null;
    nomeOrganizacao: string;
    liberado: boolean;
    podeEditar: boolean;
    temaBase: TemaPagina;
    modeloBase: ModeloCartao;
    pagina: { title: string; subtitle: string | null; avatar: string | null } | null;
}

const PALETAS: { nome: string; m: Marca }[] = [
    {
        nome: 'Boutique',
        m: { primaria: '#1c1917', secundaria: '#b45309', fundo: '#faf7f2', texto: '#1c1917', fonte_titulo: 'elegante', fonte_texto: 'moderna' },
    },
    {
        nome: 'Loja moderna',
        m: { primaria: '#2563eb', secundaria: '#f59e0b', fundo: '#ffffff', texto: '#0f172a', fonte_titulo: 'grotesca', fonte_texto: 'sans' },
    },
    {
        nome: 'Natural',
        m: { primaria: '#3f6212', secundaria: '#c2410c', fundo: '#f4f1e8', texto: '#1f2a12', fonte_titulo: 'moderna', fonte_texto: 'moderna' },
    },
    {
        nome: 'Beleza',
        m: { primaria: '#be185d', secundaria: '#f9a8d4', fundo: '#fff1f5', texto: '#4a0e25', fonte_titulo: 'elegante', fonte_texto: 'moderna' },
    },
    {
        nome: 'Gourmet',
        m: { primaria: '#991b1b', secundaria: '#facc15', fundo: '#fffbeb', texto: '#3b0a0a', fonte_titulo: 'display', fonte_texto: 'moderna' },
    },
    {
        nome: 'Tech',
        m: { primaria: '#7c3aed', secundaria: '#22d3ee', fundo: '#0b1020', texto: '#e2e8f0', fonte_titulo: 'grotesca', fonte_texto: 'grotesca' },
    },
    {
        nome: 'Luxo',
        m: { primaria: '#d4af37', secundaria: '#f6ecd2', fundo: '#0a0906', texto: '#f6ecd2', fonte_titulo: 'elegante', fonte_texto: 'serif' },
    },
    {
        nome: 'Fitness',
        m: { primaria: '#84cc16', secundaria: '#facc15', fundo: '#0a0a0a', texto: '#fafafa', fonte_titulo: 'display', fonte_texto: 'grotesca' },
    },
];

/** Identidade da marca: logo, cores e fontes — aplicadas na página e no cartão com um clique. */
export default function Identidade({ marca, logo, nomeOrganizacao, liberado, podeEditar, temaBase, modeloBase, pagina }: Props) {
    const form = useForm<{ marca: Marca }>({ marca: { nome: marca.nome ?? nomeOrganizacao, ...marca } });
    const logoRef = useRef<HTMLInputElement>(null);
    const m = form.data.marca;
    const set = (k: keyof Marca, v: string | undefined) => {
        const novo = { ...m };
        if (!v) delete novo[k];
        else (novo as Record<string, string>)[k] = v;
        form.setData('marca', novo);
    };

    const previaPagina = useMemo(() => aplicarCustomPagina(temaBase, paginaDaMarca(m), null, logo), [temaBase, m, logo]);
    const previaCartao = useMemo(() => aplicarCustomCartao(modeloBase, cartaoDaMarca(m)), [modeloBase, m]);

    const salvarEIr = (destino: 'studio.page' | 'studio.cards') =>
        form.patch(route('studio.brand.update'), {
            preserveScroll: true,
            onSuccess: () =>
                router.visit(
                    route(destino, destino === 'studio.page' ? { aba: 'aparencia', aplicar: 'marca' } : { aba: 'personalizar', aplicar: 'marca' }),
                ),
        });

    return (
        <AppLayout breadcrumbs={[{ title: 'Identidade da marca', href: route('studio.brand') }]}>
            <Head title="Identidade da marca" />
            <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
                <PageHeader
                    titulo="Identidade da marca"
                    descricao="Cadastre o logo, as cores e as fontes da sua loja uma vez. Depois aplique na página de links e no cartão de visitas com um clique."
                />

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_520px]">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.patch(route('studio.brand.update'), { preserveScroll: true });
                        }}
                        className="surface space-y-6 p-5 md:p-6"
                    >
                        <Bloco titulo="Logo e nome">
                            <div className="flex flex-wrap items-center gap-4">
                                <button
                                    type="button"
                                    disabled={!podeEditar}
                                    onClick={() => logoRef.current?.click()}
                                    className="bg-muted flex h-20 w-40 items-center justify-center overflow-hidden rounded-xl border"
                                    style={{ backgroundImage: 'repeating-conic-gradient(#e4e4e7 0% 25%, #fff 0% 50%)', backgroundSize: '14px 14px' }}
                                >
                                    {logo ? (
                                        <img src={logo} alt="Logo" className="max-h-full max-w-full object-contain p-2" />
                                    ) : (
                                        <ImagePlus className="text-muted-foreground size-6" />
                                    )}
                                </button>
                                <div className="text-sm">
                                    <p className="font-medium">Logo da loja</p>
                                    <p className="text-muted-foreground text-xs">PNG com fundo transparente fica melhor. Até 2 MB.</p>
                                    {logo && podeEditar && (
                                        <button
                                            type="button"
                                            className="text-destructive text-xs"
                                            onClick={() => router.delete(route('studio.brand.logo.destroy'), { preserveScroll: true })}
                                        >
                                            Remover
                                        </button>
                                    )}
                                </div>
                                <input
                                    ref={logoRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    className="hidden"
                                    onChange={(e) =>
                                        e.target.files?.[0] &&
                                        router.post(
                                            route('studio.brand.logo'),
                                            { logo: e.target.files[0] },
                                            { forceFormData: true, preserveScroll: true },
                                        )
                                    }
                                />
                            </div>
                            <div className="grid gap-1.5 sm:max-w-sm">
                                <Label htmlFor="nome">Nome da marca</Label>
                                <Input
                                    id="nome"
                                    value={m.nome ?? ''}
                                    maxLength={60}
                                    disabled={!podeEditar}
                                    onChange={(e) => set('nome', e.target.value)}
                                />
                            </div>
                        </Bloco>

                        <Bloco titulo="Paletas prontas">
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {PALETAS.map((pl) => (
                                    <button
                                        key={pl.nome}
                                        type="button"
                                        disabled={!podeEditar}
                                        onClick={() => form.setData('marca', { ...m, ...pl.m })}
                                        className="hover:border-primary/50 overflow-hidden rounded-xl border text-left transition"
                                    >
                                        <div className="flex h-10">
                                            {[pl.m.fundo, pl.m.primaria, pl.m.secundaria, pl.m.texto].map((c, i) => (
                                                <span key={i} className="flex-1" style={{ background: c }} />
                                            ))}
                                        </div>
                                        <span className="block px-2.5 py-1.5 text-xs font-medium">{pl.nome}</span>
                                    </button>
                                ))}
                            </div>
                        </Bloco>

                        <Bloco titulo="Cores da marca">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <CorCampo
                                    rotulo="Cor principal (botões)"
                                    valor={m.primaria}
                                    onChange={(v) => set('primaria', v)}
                                    desabilitado={!podeEditar}
                                />
                                <CorCampo
                                    rotulo="Cor de destaque"
                                    valor={m.secundaria}
                                    onChange={(v) => set('secundaria', v)}
                                    desabilitado={!podeEditar}
                                />
                                <CorCampo rotulo="Cor de fundo" valor={m.fundo} onChange={(v) => set('fundo', v)} desabilitado={!podeEditar} />
                                <CorCampo rotulo="Cor do texto" valor={m.texto} onChange={(v) => set('texto', v)} desabilitado={!podeEditar} />
                            </div>
                        </Bloco>

                        <Bloco titulo="Fontes">
                            <FonteCampo
                                rotulo="Fonte dos títulos"
                                valor={m.fonte_titulo}
                                onChange={(v) => set('fonte_titulo', v)}
                                desabilitado={!podeEditar}
                            />
                            <FonteCampo
                                rotulo="Fonte dos textos"
                                valor={m.fonte_texto}
                                onChange={(v) => set('fonte_texto', v)}
                                desabilitado={!podeEditar}
                            />
                        </Bloco>

                        {podeEditar && (
                            <div className="flex flex-wrap gap-2 border-t pt-5">
                                <Button type="submit" disabled={form.processing}>
                                    Salvar identidade
                                </Button>
                                <Button type="button" variant="outline" disabled={form.processing} onClick={() => salvarEIr('studio.page')}>
                                    <Smartphone className="size-4" /> Aplicar na página de links
                                </Button>
                                <Button type="button" variant="outline" disabled={form.processing} onClick={() => salvarEIr('studio.cards')}>
                                    <IdCard className="size-4" /> Aplicar no cartão
                                </Button>
                            </div>
                        )}
                        {!liberado && (
                            <p className="text-muted-foreground flex items-center gap-2 text-sm">
                                <Crown className="text-primary size-4" /> Você pode montar e ver a prévia à vontade. Para publicar com a sua
                                identidade, assine a partir do Start.
                            </p>
                        )}
                    </form>

                    <aside className="space-y-3">
                        <p className="text-muted-foreground text-sm font-medium">Prévia com a sua identidade</p>
                        <div className="lk-sem-entrada grid grid-cols-2 gap-4">
                            <div className="overflow-hidden rounded-[28px] border-[6px] border-zinc-800 shadow-xl">
                                <MiniaturaTema
                                    tema={previaPagina.tema}
                                    modo="claro"
                                    titulo={m.nome || pagina?.title || 'Sua marca'}
                                    subtitulo={pagina?.subtitle}
                                    avatar={pagina?.avatar}
                                    botoes={[
                                        { id: 1, label: 'Compre pelo WhatsApp', icon: 'whatsapp', highlight: true },
                                        { id: 2, label: 'Nossa loja', icon: 'loja', highlight: false },
                                        { id: 3, label: 'Instagram', icon: 'instagram', highlight: false },
                                    ]}
                                />
                            </div>
                            <div
                                className="relative overflow-hidden rounded-[28px] border-[6px] border-zinc-800 shadow-xl"
                                style={{ aspectRatio: '390 / 560' }}
                            >
                                <div
                                    className="pointer-events-none absolute top-0 left-0 origin-top-left"
                                    style={{ width: 390, transform: 'scale(0.62)' }}
                                >
                                    <CartaoVisita
                                        previa
                                        modelo={previaCartao.modelo}
                                        modo="claro"
                                        c={{
                                            name: m.nome || pagina?.title || 'Sua marca',
                                            role: 'Atendimento',
                                            company: m.nome || null,
                                            about: null,
                                            foto: pagina?.avatar ?? null,
                                            logo,
                                            pix: null,
                                            address: null,
                                            phone: '1',
                                            whatsapp: '1',
                                            email: 'a',
                                            website: 'a',
                                            links: { telefone: '#', whatsapp: '#', email: '#', site: '#' },
                                            redes: [],
                                            verificado: false,
                                            marcaLnkify: false,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}
