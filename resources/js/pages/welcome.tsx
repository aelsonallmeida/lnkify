import AppLogoIcon from '@/components/app-logo-icon';
import AppWordmark from '@/components/app-wordmark';
import PaginaTema from '@/components/lnkify-page/pagina-tema';
import { reais } from '@/lib/formatar';
import { cn } from '@/lib/utils';
import type { BotaoPagina, PlanoInfo, TemaPagina } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Check,
    Crown,
    Globe,
    IdCard,
    LayoutTemplate,
    Link2,
    Lock,
    Moon,
    MousePointerClick,
    Palette,
    ShieldCheck,
    Sparkles,
    Sticker,
    Sun,
    TrendingUp,
    Users,
    Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/* ---------- conteúdo de demonstração ---------- */
const DEMOS: { nome: string; cargo: string; bio: string; botoes: BotaoPagina[]; redes: string[] }[] = [
    {
        nome: 'Marina Costa',
        cargo: 'Fotógrafa & criadora',
        bio: 'Retratos, casamentos e presets. Agenda aberta para dezembro ✨',
        botoes: [
            { id: 1, label: 'Agende sua sessão', icon: 'whatsapp', highlight: true },
            { id: 2, label: 'Meu portfólio', icon: 'site', highlight: false },
            { id: 3, label: 'Loja de presets', icon: 'loja', highlight: false },
            { id: 4, label: 'Me siga no Instagram', icon: 'instagram', highlight: false },
        ],
        redes: ['instagram', 'tiktok', 'youtube', 'email'],
    },
    {
        nome: 'Studio Fit Prime',
        cargo: 'Academia · Centro',
        bio: 'Treine com quem entende. Primeira aula grátis!',
        botoes: [
            { id: 1, label: 'Aula experimental grátis', icon: 'estrela', highlight: true },
            { id: 2, label: 'Fale no WhatsApp', icon: 'whatsapp', highlight: false },
            { id: 3, label: 'Planos e horários', icon: 'agenda', highlight: false },
            { id: 4, label: 'Como chegar', icon: 'localizacao', highlight: false },
        ],
        redes: ['instagram', 'whatsapp', 'facebook'],
    },
    {
        nome: 'Dr. Rafael Lima',
        cargo: 'Advogado · OAB/SP',
        bio: 'Direito empresarial e trabalhista. Atendimento online em todo o Brasil.',
        botoes: [
            { id: 1, label: 'Agendar consulta', icon: 'agenda', highlight: true },
            { id: 2, label: 'Meu escritório', icon: 'site', highlight: false },
            { id: 3, label: 'Artigos no LinkedIn', icon: 'linkedin', highlight: false },
            { id: 4, label: 'Enviar e-mail', icon: 'email', highlight: false },
        ],
        redes: ['linkedin', 'instagram', 'email'],
    },
];

const RECURSOS = [
    {
        icone: Link2,
        titulo: 'Links inteligentes',
        texto: 'Botões para site, WhatsApp, loja, agenda e redes — com ícone automático e destaque com brilho.',
        grande: true,
    },
    { icone: Palette, titulo: 'Temas premium', texto: 'Visuais prontos, com modo claro e escuro. Troque em um clique.' },
    { icone: BarChart3, titulo: 'Visitas e cliques', texto: 'Saiba quantas pessoas viram sua página e em qual botão clicaram.' },
    {
        icone: Users,
        titulo: 'Equipe e agências',
        texto: 'Vários espaços, membros com níveis de acesso e histórico de tudo o que foi alterado.',
        grande: true,
    },
    { icone: Sticker, titulo: 'Figurinhas para destaques', texto: 'Capas prontas para os destaques do Instagram, no estilo da sua página.' },
    {
        icone: IdCard,
        titulo: 'Cartão de visitas',
        texto: 'Instala na tela do celular, abre em tela cheia e salva seu contato na agenda de quem recebe.',
    },
    { icone: ShieldCheck, titulo: 'Seguro e rápido', texto: 'Páginas leves que abrem na hora no celular, com seus dados protegidos.' },
];

const CATEGORIAS = [
    'Criadores',
    'Profissionais liberais',
    'Lojas',
    'Restaurantes',
    'Academias',
    'Clínicas',
    'Agências',
    'Igrejas',
    'Escolas',
    'Prefeituras',
    'Eventos',
    'Imobiliárias',
];

/* ---------- utilitários ---------- */
function useRevelar() {
    useEffect(() => {
        const els = document.querySelectorAll('.lk-revelar');
        if (!('IntersectionObserver' in window)) {
            els.forEach((e) => e.classList.add('lk-visivel'));
            return;
        }
        const obs = new IntersectionObserver(
            (entradas) =>
                entradas.forEach((en) => {
                    if (en.isIntersecting) {
                        en.target.classList.add('lk-visivel');
                        obs.unobserve(en.target);
                    }
                }),
            { threshold: 0.12 },
        );
        els.forEach((e) => obs.observe(e));
        return () => obs.disconnect();
    }, []);
}

function Celular({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div
            className={cn(
                'w-[270px] rounded-[2.6rem] border border-white/15 bg-gradient-to-b from-[#2a3170] to-[#0b0f2e] p-2 shadow-[0_40px_100px_-30px_rgba(76,92,255,.7)]',
                className,
            )}
        >
            <div className="relative h-[540px] overflow-hidden rounded-[2.2rem] bg-black">
                <div className="absolute top-2 left-1/2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
                <div className="pointer-events-none h-full overflow-hidden">{children}</div>
            </div>
        </div>
    );
}

function Demo({ tema, modo, i }: { tema: TemaPagina; modo: 'claro' | 'escuro'; i: number }) {
    const d = DEMOS[i % DEMOS.length];
    return (
        <PaginaTema
            previa
            tema={tema}
            modo={modo}
            titulo={d.nome}
            subtitulo={d.cargo}
            bio={d.bio}
            botoes={d.botoes}
            redes={d.redes.map((r) => ({ rede: r, url: '#' }))}
            marcaLnkify={tema.plano === 'gratis'}
            verificado={tema.plano === 'pro'}
        />
    );
}

function Reservar({ grande = false }: { grande?: boolean }) {
    const [endereco, setEndereco] = useState('');
    const ir = (e: React.FormEvent) => {
        e.preventDefault();
        router.visit(route('register', endereco ? { endereco } : {}));
    };
    return (
        <form
            onSubmit={ir}
            className={cn(
                'flex w-full flex-col gap-2 rounded-2xl border border-white/15 bg-white/[.06] p-2 backdrop-blur-xl sm:flex-row sm:items-center sm:rounded-full',
                grande ? 'max-w-xl' : 'max-w-lg',
            )}
        >
            <label className="flex min-w-0 flex-1 items-center rounded-full px-4 py-2.5 text-base sm:py-0">
                <span className="text-white/55 select-none">lnkify.app/</span>
                <input
                    value={endereco}
                    onChange={(e) =>
                        setEndereco(
                            e.target.value
                                .toLowerCase()
                                .replace(/[^a-z0-9-]/g, '')
                                .slice(0, 30),
                        )
                    }
                    placeholder="seunome"
                    aria-label="Endereço desejado"
                    className="min-w-0 flex-1 bg-transparent font-semibold text-white outline-none placeholder:text-white/35"
                />
            </label>
            <button
                type="submit"
                className="group flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#22D3EE] via-[#2F7BFF] to-[#8B5CF6] px-6 py-3 font-semibold whitespace-nowrap text-white shadow-[0_10px_40px_-10px_rgba(47,123,255,.9)] transition hover:brightness-110"
            >
                Criar minha página <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </button>
        </form>
    );
}

/* ---------- página ---------- */
export default function Welcome({ temas, planos }: { temas: TemaPagina[]; planos: PlanoInfo[] }) {
    const [periodo, setPeriodo] = useState<'mensal' | 'anual'>('mensal');
    useRevelar();
    const porChave = (k: string) => temas.find((t) => t.chave === k) ?? temas[0];
    const [filtro, setFiltro] = useState<'todos' | 'gratis' | 'pro'>('todos');
    const [temaVitrine, setTemaVitrine] = useState('holografico');
    const [modoVitrine, setModoVitrine] = useState<'claro' | 'escuro'>('escuro');
    const [rolou, setRolou] = useState(false);
    const vitrineRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const f = () => setRolou(window.scrollY > 12);
        f();
        window.addEventListener('scroll', f, { passive: true });
        return () => window.removeEventListener('scroll', f);
    }, []);

    const listaFiltrada = temas.filter((t) => filtro === 'todos' || t.plano === filtro);

    return (
        <div className="min-h-svh overflow-x-hidden bg-[#03050f] text-white antialiased">
            <Head title="Sua presença digital em um só link" />

            {/* ===== navegação ===== */}
            <header
                className={cn('fixed inset-x-0 top-0 z-50 transition-all', rolou ? 'border-b border-white/10 bg-[#03050f]/75 backdrop-blur-xl' : '')}
            >
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
                    <Link href={route('home')} className="flex items-center gap-2.5" aria-label="LNKIFY">
                        <AppLogoIcon className="size-8" />
                        <AppWordmark className="text-lg text-white" />
                    </Link>
                    <nav className="hidden items-center gap-8 text-sm text-white/70 md:flex">
                        <a href="#recursos" className="transition hover:text-white">
                            Recursos
                        </a>
                        <a href="#temas" className="transition hover:text-white">
                            Temas
                        </a>
                        <a href="#planos" className="transition hover:text-white">
                            Planos
                        </a>
                    </nav>
                    <div className="flex items-center gap-2">
                        <Link href={route('login')} className="rounded-full px-4 py-2 text-sm font-medium text-white/80 transition hover:text-white">
                            Entrar
                        </Link>
                        <Link
                            href={route('register')}
                            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#03050f] transition hover:bg-white/90"
                        >
                            Criar grátis
                        </Link>
                    </div>
                </div>
            </header>

            {/* ===== hero ===== */}
            <section className="relative isolate pt-28 pb-20 md:pt-36 md:pb-28">
                <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
                    <div className="lk-aurora absolute inset-0">
                        <span style={{ width: 720, height: 520, left: '-12%', top: '-18%', background: '#1d4ed8', opacity: 0.45 }} />
                        <span
                            style={{ width: 620, height: 520, right: '-10%', top: '5%', background: '#7c3aed', opacity: 0.4, animationDelay: '-6s' }}
                        />
                        <span
                            style={{
                                width: 520,
                                height: 420,
                                left: '30%',
                                bottom: '-25%',
                                background: '#0891b2',
                                opacity: 0.35,
                                animationDelay: '-10s',
                            }}
                        />
                    </div>
                    <div
                        className="lk-grade absolute inset-0 opacity-60"
                        style={{ ['--lk-linha' as string]: 'rgba(255,255,255,.05)', backgroundSize: '56px 56px' }}
                    />
                    <div className="lk-ruido absolute inset-0 opacity-[.04] mix-blend-overlay" />
                </div>

                <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 lg:grid-cols-[1.05fr_1fr]">
                    <div className="text-center lg:text-left">
                        <a
                            href="#temas"
                            className="lk-surgir inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur transition hover:bg-white/10"
                        >
                            <Sparkles className="size-3.5 text-[#22D3EE]" /> Novos temas premium com modo claro e escuro
                            <ArrowRight className="size-3" />
                        </a>
                        <h1
                            className="lk-surgir mt-6 text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl xl:text-[5.2rem]"
                            style={{ animationDelay: '80ms' }}
                        >
                            Sua presença digital
                            <br />
                            em <span className="lk-texto-animado">um só link.</span>
                        </h1>
                        <p
                            className="lk-surgir mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/70 lg:mx-0"
                            style={{ animationDelay: '160ms' }}
                        >
                            Monte uma página linda com seus links, WhatsApp, redes e loja. Escolha um tema, compartilhe na bio e acompanhe cada
                            clique.
                        </p>
                        <div className="lk-surgir mt-9 flex justify-center lg:justify-start" style={{ animationDelay: '240ms' }}>
                            <Reservar grande />
                        </div>
                        <ul
                            className="lk-surgir mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-white/55 lg:justify-start"
                            style={{ animationDelay: '300ms' }}
                        >
                            {['Grátis para começar', 'Sem cartão de crédito', 'Pronta em 2 minutos'].map((t) => (
                                <li key={t} className="flex items-center gap-1.5">
                                    <Check className="size-4 text-[#22D3EE]" /> {t}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* trio de celulares com temas reais */}
                    <div className="relative mx-auto h-[600px] w-full max-w-[560px]" aria-hidden="true">
                        <div className="absolute top-14 left-0 hidden -rotate-[8deg] opacity-80 sm:block">
                            <Celular className="scale-[.86]">
                                <Demo tema={porChave('brutal')} modo="claro" i={1} />
                            </Celular>
                        </div>
                        <div className="absolute top-14 right-0 hidden rotate-[8deg] opacity-80 sm:block">
                            <Celular className="scale-[.86]">
                                <Demo tema={porChave('synthwave')} modo="escuro" i={2} />
                            </Celular>
                        </div>
                        <div className="lk-flutua absolute top-0 left-1/2 z-10 -translate-x-1/2">
                            <Celular>
                                <Demo tema={porChave('estrelas')} modo="escuro" i={0} />
                            </Celular>
                        </div>
                        <div
                            className="lk-flutua absolute top-24 -left-2 z-20 hidden rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-2xl backdrop-blur-xl md:block"
                            style={{ animationDelay: '-2s' }}
                        >
                            <p className="flex items-center gap-2 text-xs text-white/70">
                                <MousePointerClick className="size-4 text-[#22D3EE]" /> Cliques hoje
                            </p>
                            <p className="mt-0.5 text-2xl font-bold">+128</p>
                        </div>
                        <div
                            className="lk-flutua absolute right-0 bottom-24 z-20 hidden rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-2xl backdrop-blur-xl md:block"
                            style={{ animationDelay: '-4s' }}
                        >
                            <p className="flex items-center gap-2 text-xs text-white/70">
                                <TrendingUp className="size-4 text-emerald-400" /> Visitas na semana
                            </p>
                            <p className="mt-0.5 text-2xl font-bold">
                                2.431 <span className="text-sm font-semibold text-emerald-400">↑ 32%</span>
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== letreiro ===== */}
            <section className="border-y border-white/10 bg-white/[.02] py-6">
                <p className="mb-4 text-center text-xs font-semibold tracking-[0.25em] text-white/40 uppercase">Feito para</p>
                <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
                    <div className="lk-letreiro flex w-max gap-12 pr-12 text-lg font-semibold whitespace-nowrap text-white/50">
                        {[...CATEGORIAS, ...CATEGORIAS].map((c, i) => (
                            <span key={i} className="flex items-center gap-12">
                                {c} <span className="size-1.5 rounded-full bg-gradient-to-r from-[#22D3EE] to-[#8B5CF6]" />
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== recursos ===== */}
            <section id="recursos" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:py-32">
                <div className="lk-revelar mx-auto max-w-2xl text-center">
                    <p className="text-sm font-semibold tracking-[0.2em] text-[#22D3EE] uppercase">Recursos</p>
                    <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Tudo o que sua bio precisa.</h2>
                    <p className="mt-4 text-lg text-white/60">
                        Um link no Instagram, no WhatsApp ou no cartão — e tudo o que você faz, em um só lugar.
                    </p>
                </div>
                <div className="mt-14 grid gap-4 md:grid-cols-3">
                    {RECURSOS.map(({ icone: I, titulo, texto, grande }, i) => (
                        <div
                            key={titulo}
                            className={cn(
                                'lk-revelar lk-borda-brilho group rounded-3xl p-7 transition hover:-translate-y-1',
                                grande && 'md:col-span-2',
                            )}
                            style={{ transitionDelay: `${i * 60}ms` }}
                        >
                            <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#22D3EE]/25 to-[#8B5CF6]/25 ring-1 ring-white/15">
                                <I className="size-6 text-[#7DD3FC]" />
                            </span>
                            <h3 className="mt-5 text-xl font-semibold">{titulo}</h3>
                            <p className="mt-2 max-w-md text-white/60">{texto}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ===== como funciona ===== */}
            <section className="relative border-y border-white/10 bg-gradient-to-b from-[#060a22] to-[#03050f] py-24">
                <div className="mx-auto max-w-6xl px-5">
                    <h2 className="lk-revelar text-center text-4xl font-bold tracking-tight md:text-5xl">Pronta em três passos.</h2>
                    <ol className="mt-14 grid gap-6 md:grid-cols-3">
                        {[
                            { n: '01', t: 'Reserve seu endereço', d: 'lnkify.app/seunome — curto, fácil de lembrar e seu.', I: Globe },
                            {
                                n: '02',
                                t: 'Adicione seus botões',
                                d: 'Site, WhatsApp, redes, loja. Escolha um tema e o modo de cor.',
                                I: LayoutTemplate,
                            },
                            {
                                n: '03',
                                t: 'Compartilhe e acompanhe',
                                d: 'Cole na bio, crie as capas dos destaques e veja visitas e cliques.',
                                I: Zap,
                            },
                        ].map(({ n, t, d, I }, i) => (
                            <li
                                key={n}
                                className="lk-revelar relative rounded-3xl border border-white/10 bg-white/[.03] p-7"
                                style={{ transitionDelay: `${i * 100}ms` }}
                            >
                                <span className="bg-gradient-to-r from-[#22D3EE] to-[#8B5CF6] bg-clip-text text-5xl font-black text-transparent">
                                    {n}
                                </span>
                                <I className="absolute top-7 right-7 size-6 text-white/30" />
                                <h3 className="mt-4 text-xl font-semibold">{t}</h3>
                                <p className="mt-2 text-white/60">{d}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ===== vitrine de temas ===== */}
            <section id="temas" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 md:py-32" ref={vitrineRef}>
                <div className="lk-revelar mx-auto max-w-2xl text-center">
                    <p className="text-sm font-semibold tracking-[0.2em] text-[#A78BFA] uppercase">Temas</p>
                    <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Um visual para cada estilo.</h2>
                    <p className="mt-4 text-lg text-white/60">
                        Todos com modo claro e escuro. Os temas Pro têm efeitos animados, vidro e acabamento de luxo.
                    </p>
                </div>

                <div className="mt-14 grid items-center gap-12 lg:grid-cols-[1fr_auto]">
                    <div className="lk-revelar">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 text-sm">
                                {(
                                    [
                                        ['todos', 'Todos'],
                                        ['gratis', 'Grátis'],
                                        ['pro', 'Pro'],
                                    ] as const
                                ).map(([k, n]) => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => setFiltro(k)}
                                        className={cn(
                                            'rounded-full px-4 py-1.5 font-medium transition',
                                            filtro === k ? 'bg-white text-[#03050f]' : 'text-white/60 hover:text-white',
                                        )}
                                    >
                                        {n}
                                    </button>
                                ))}
                            </div>
                            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 text-sm">
                                {(['claro', 'escuro'] as const).map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setModoVitrine(m)}
                                        className={cn(
                                            'flex items-center gap-1.5 rounded-full px-4 py-1.5 font-medium transition',
                                            modoVitrine === m ? 'bg-white text-[#03050f]' : 'text-white/60 hover:text-white',
                                        )}
                                    >
                                        {m === 'claro' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}{' '}
                                        {m === 'claro' ? 'Claro' : 'Escuro'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                            {listaFiltrada.map((t) => {
                                const p = modoVitrine === 'escuro' ? t.escuro : t.claro;
                                const ativo = temaVitrine === t.chave;
                                return (
                                    <button
                                        key={t.chave}
                                        type="button"
                                        onClick={() => setTemaVitrine(t.chave)}
                                        className={cn(
                                            'group overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5',
                                            ativo ? 'border-[#22D3EE] ring-2 ring-[#22D3EE]/40' : 'border-white/10 hover:border-white/30',
                                        )}
                                    >
                                        <div
                                            className="relative flex h-24 flex-col items-center justify-center gap-1.5 px-4"
                                            style={{ background: p.fundo }}
                                        >
                                            <div
                                                className="h-3 w-full"
                                                style={{ background: p.destaque, borderRadius: t.forma === 'pilula' ? 99 : 4 }}
                                            />
                                            <div
                                                className="h-3 w-full"
                                                style={{
                                                    background: p.botao_fundo === 'transparent' ? 'transparent' : p.botao_fundo,
                                                    border: `1px solid ${p.botao_borda === 'transparent' ? 'rgba(127,127,127,.2)' : p.botao_borda}`,
                                                    borderRadius: t.forma === 'pilula' ? 99 : 4,
                                                }}
                                            />
                                            {t.plano === 'pro' && (
                                                <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-gradient-to-r from-[#2F7BFF] to-[#C026D3] px-1.5 py-0.5 text-[9px] font-bold">
                                                    <Crown className="size-2.5" /> PRO
                                                </span>
                                            )}
                                        </div>
                                        <div className="bg-white/[.04] px-3 py-2">
                                            <p className="text-sm font-semibold">{t.nome}</p>
                                            <p className="truncate text-xs text-white/50">{t.descricao}</p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className="lk-revelar mx-auto">
                        <Celular className="w-[300px]">
                            <Demo tema={porChave(temaVitrine)} modo={modoVitrine} i={temas.findIndex((t) => t.chave === temaVitrine)} />
                        </Celular>
                    </div>
                </div>
            </section>

            {/* ===== planos ===== */}
            <section id="planos" className="relative scroll-mt-20 border-t border-white/10 py-24 md:py-32">
                <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-96 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(124,58,237,.18),transparent)]" />
                <div className="relative mx-auto max-w-7xl px-5">
                    <div className="lk-revelar mx-auto max-w-2xl text-center">
                        <p className="text-sm font-semibold tracking-[0.2em] text-[#22D3EE] uppercase">Planos</p>
                        <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">Comece grátis. Cresça com o Pro.</h2>
                    </div>
                    <div className="mt-8 flex justify-center">
                        <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 text-sm">
                            {(['mensal', 'anual'] as const).map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => setPeriodo(p)}
                                    className={cn(
                                        'rounded-full px-5 py-1.5 font-medium transition',
                                        periodo === p ? 'bg-white text-[#03050f]' : 'text-white/60 hover:text-white',
                                    )}
                                >
                                    {p === 'mensal' ? 'Mensal' : 'Anual · 2 meses grátis'}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                        {planos.map((p, i) => {
                            const preco = periodo === 'mensal' ? p.mensal : p.anual;
                            return (
                                <div
                                    key={p.chave}
                                    className={cn(
                                        'lk-revelar relative flex flex-col rounded-3xl p-7',
                                        p.destaque
                                            ? 'lk-borda-brilho shadow-[0_30px_120px_-40px_rgba(139,92,246,.8)]'
                                            : 'border border-white/10 bg-white/[.03]',
                                    )}
                                    style={{ transitionDelay: `${i * 80}ms` }}
                                >
                                    {p.destaque && (
                                        <span className="absolute -top-3 left-7 flex items-center gap-1 rounded-full bg-gradient-to-r from-[#2F7BFF] to-[#C026D3] px-3 py-1 text-xs font-bold">
                                            <Crown className="size-3.5" /> MAIS ESCOLHIDO
                                        </span>
                                    )}
                                    <h3 className="text-xl font-semibold">{p.nome}</h3>
                                    <p className="mt-1 text-sm text-white/60">{p.descricao}</p>
                                    <p className="mt-6 text-4xl font-extrabold tracking-tight">
                                        {preco > 0 ? reais(preco) : 'R$ 0'}
                                        <span className="text-sm font-medium text-white/50">
                                            {preco > 0 ? (periodo === 'mensal' ? '/mês' : '/ano') : '/sempre'}
                                        </span>
                                    </p>
                                    <ul className="mt-6 flex-1 space-y-2.5 text-sm text-white/80">
                                        {p.lista.map((t) => (
                                            <li key={t} className="flex items-start gap-2.5">
                                                <Check className={cn('mt-0.5 size-4 shrink-0', p.destaque ? 'text-[#A78BFA]' : 'text-[#22D3EE]')} />{' '}
                                                {t}
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        href={route('register')}
                                        className={cn(
                                            'mt-8 flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold transition',
                                            p.destaque
                                                ? 'bg-gradient-to-r from-[#22D3EE] via-[#2F7BFF] to-[#8B5CF6] hover:brightness-110'
                                                : 'border border-white/20 hover:bg-white/10',
                                        )}
                                    >
                                        {p.chave === 'free' ? 'Criar grátis' : 'Começar'} <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                    <p className="lk-revelar mt-6 text-center text-sm text-white/50">
                        Teste todos os temas e recursos de graça. Só paga quando quiser aplicar na sua página.
                    </p>
                    <div className="lk-revelar mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-white/50">
                        <span className="flex items-center gap-2">
                            <ShieldCheck className="size-4" /> Dados protegidos
                        </span>
                        <span className="flex items-center gap-2">
                            <Lock className="size-4" /> Conexão segura
                        </span>
                        <span className="flex items-center gap-2">
                            <Zap className="size-4" /> Páginas rápidas no celular
                        </span>
                    </div>
                </div>
            </section>

            {/* ===== chamada final ===== */}
            <section className="px-5 pb-24">
                <div className="lk-revelar relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] border border-white/10 px-6 py-16 text-center md:py-24">
                    <div className="lk-aurora pointer-events-none absolute inset-0 -z-0" aria-hidden="true">
                        <span style={{ width: '60%', height: '120%', left: '-10%', top: '-30%', background: '#1d4ed8', opacity: 0.5 }} />
                        <span
                            style={{
                                width: '55%',
                                height: '120%',
                                right: '-10%',
                                top: '-20%',
                                background: '#9333ea',
                                opacity: 0.45,
                                animationDelay: '-7s',
                            }}
                        />
                    </div>
                    <div className="relative">
                        <AppLogoIcon className="mx-auto size-14" />
                        <h2 className="mt-6 text-4xl font-extrabold tracking-tight md:text-6xl">Seu link merece mais.</h2>
                        <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">Reserve seu endereço antes que alguém pegue.</p>
                        <div className="mt-9 flex justify-center">
                            <Reservar />
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== rodapé ===== */}
            <footer className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-white/50 md:flex-row">
                    <div className="flex items-center gap-2.5">
                        <AppLogoIcon className="size-6" />
                        <AppWordmark className="text-white" />
                        <span className="hidden sm:inline">· Sua presença digital em um só link.</span>
                    </div>
                    <div className="flex gap-6">
                        <a href="#recursos" className="hover:text-white">
                            Recursos
                        </a>
                        <a href="#temas" className="hover:text-white">
                            Temas
                        </a>
                        <Link href={route('login')} className="hover:text-white">
                            Entrar
                        </Link>
                    </div>
                    <p>© {new Date().getFullYear()} lnkify.app</p>
                </div>
            </footer>
        </div>
    );
}
