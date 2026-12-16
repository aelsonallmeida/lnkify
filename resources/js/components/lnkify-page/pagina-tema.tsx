import '@fontsource-variable/outfit';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/space-grotesk';
import '@fontsource/bebas-neue';

import AppLogoIcon from '@/components/app-logo-icon';
import { CORES_REDES, type ExtrasVisuais } from '@/lib/personalizacao';
import { cn } from '@/lib/utils';
import type { BotaoPagina, FonteTema, PaletaTema, RedePagina, TemaPagina } from '@/types';
import { BadgeCheck, ChevronRight, IdCard, Moon, Sun } from 'lucide-react';
import { type CSSProperties, useMemo } from 'react';
import { Icone, NOMES_REDES } from './icones';

export interface PaginaTemaProps {
    tema: TemaPagina;
    modo: 'claro' | 'escuro';
    titulo: string;
    subtitulo?: string | null;
    bio?: string | null;
    avatar?: string | null;
    capa?: string | null;
    /** Cor de destaque escolhida pelo cliente (planos pagos). */
    accent?: string | null;
    botoes: BotaoPagina[];
    redes: RedePagina[];
    marcaLnkify?: boolean;
    verificado?: boolean;
    /** Prévia: botões não navegam e a página não ocupa a tela inteira. */
    previa?: boolean;
    cartaoUrl?: string | null;
    onAlternarModo?: () => void;
    className?: string;
    extras?: ExtrasVisuais;
}

export const FONTES: Record<FonteTema, string> = {
    sans: 'var(--font-sans)',
    serif: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
    mono: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
    moderna: '"Outfit Variable", var(--font-sans)',
    elegante: '"Playfair Display Variable", Georgia, serif',
    grotesca: '"Space Grotesk Variable", var(--font-sans)',
    display: '"Bebas Neue", "Outfit Variable", Impact, sans-serif',
};

const FORMAS = { pilula: '9999px', arredondado: '16px', quadrado: '6px' };

/** Texto legível sobre uma cor (preto ou branco). */
function contraste(hex: string) {
    const h = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return l > 0.6 ? '#0b0b0f' : '#ffffff';
}

function paleta(tema: TemaPagina, escuro: boolean, accent?: string | null): PaletaTema {
    const base = escuro ? tema.escuro : tema.claro;
    if (!accent || !/^#[0-9a-f]{6}$/i.test(accent)) return base;
    return { ...base, destaque: accent, destaque_texto: contraste(accent) };
}

function estiloBotao(tema: TemaPagina, p: PaletaTema, destaque: boolean, escuro: boolean): CSSProperties {
    const raio = FORMAS[tema.forma];
    if (destaque) {
        const extra: CSSProperties =
            tema.estilo === 'brutal'
                ? { border: `2px solid ${p.texto}`, boxShadow: `4px 4px 0 ${p.texto}` }
                : { border: '1px solid transparent', boxShadow: `0 10px 30px -12px ${p.destaque}` };
        return { background: p.destaque, color: p.destaque_texto, borderRadius: raio, ...extra };
    }
    /* borda sempre visível para delimitar o botão, mesmo quando o tema não define uma */
    const borda = p.botao_borda === 'transparent' ? (escuro ? 'rgba(255,255,255,.12)' : 'rgba(15,23,42,.12)') : p.botao_borda;
    const base: CSSProperties = { background: p.botao_fundo, color: p.botao_texto, borderRadius: raio, border: `1px solid ${borda}` };
    switch (tema.estilo) {
        case 'sombra':
            return { ...base, boxShadow: escuro ? '0 6px 20px -8px rgba(0,0,0,.6)' : '0 6px 20px -10px rgba(15,23,42,.28)' };
        case 'contorno':
            return { ...base, border: `1.5px solid ${p.botao_borda}` };
        case 'vidro':
            return { ...base, backdropFilter: 'blur(14px) saturate(150%)', WebkitBackdropFilter: 'blur(14px) saturate(150%)' };
        case 'neon':
            return {
                ...base,
                border: `1.5px solid ${p.botao_borda}`,
                boxShadow: `0 0 14px -2px ${p.botao_borda}, inset 0 0 12px -6px ${p.botao_borda}`,
            };
        case 'brutal':
            return { ...base, border: `2px solid ${p.botao_borda}`, boxShadow: `4px 4px 0 ${p.botao_borda}` };
        case 'gradiente':
            return { ...base, background: `linear-gradient(120deg, ${p.botao_fundo}, ${p.destaque}55)` };
        case '3d':
            return { ...base, boxShadow: `0 5px 0 ${escuro ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.28)'}` };
        default:
            return base;
    }
}

function Iniciais({ nome, p }: { nome: string; p: PaletaTema }) {
    const ini = nome
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('');
    return (
        <div
            className="flex size-full items-center justify-center text-3xl font-semibold"
            style={{ background: p.destaque, color: p.destaque_texto }}
        >
            {ini || '?'}
        </div>
    );
}

/** Estrelas em posições fixas (sem aleatoriedade, para não "pular" entre telas). */
const ESTRELAS = Array.from({ length: 46 }, (_, i) => ({ x: (i * 37.7) % 100, y: (i * 53.3) % 100, t: 1 + ((i * 7) % 3), d: (i % 9) * 0.37 }));

function Efeito({ tema, escuro }: { tema: TemaPagina; escuro: boolean }) {
    switch (tema.efeito) {
        case 'aurora':
            return (
                <div className="lk-aurora pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <span
                        style={{ width: '70%', height: '45%', left: '-15%', top: '-8%', background: escuro ? '#2563eb' : '#93c5fd', opacity: 0.55 }}
                    />
                    <span
                        style={{
                            width: '65%',
                            height: '45%',
                            right: '-20%',
                            top: '20%',
                            background: escuro ? '#9333ea' : '#d8b4fe',
                            opacity: 0.5,
                            animationDelay: '-5s',
                        }}
                    />
                    <span
                        style={{
                            width: '70%',
                            height: '40%',
                            left: '10%',
                            bottom: '-10%',
                            background: escuro ? '#0891b2' : '#a5f3fc',
                            opacity: 0.45,
                            animationDelay: '-9s',
                        }}
                    />
                </div>
            );
        case 'grade':
            return (
                <div
                    className="lk-grade pointer-events-none absolute inset-0"
                    aria-hidden="true"
                    style={{ ['--lk-linha' as string]: escuro ? 'rgba(34,211,238,.14)' : 'rgba(225,27,214,.10)' }}
                />
            );
        case 'brilho':
            return (
                <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-72"
                    aria-hidden="true"
                    style={{
                        background: `radial-gradient(60% 100% at 50% 0%, ${escuro ? 'rgba(255,215,170,.20)' : 'rgba(255,255,255,.7)'}, transparent 70%)`,
                    }}
                />
            );
        case 'estrelas':
            return (
                <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    aria-hidden="true"
                    style={{ color: escuro ? '#fff' : '#4338ca' }}
                >
                    {ESTRELAS.map((e, i) => (
                        <span
                            key={i}
                            className="lk-estrela"
                            style={{ left: `${e.x}%`, top: `${e.y}%`, width: e.t, height: e.t, animationDelay: `${e.d}s` }}
                        />
                    ))}
                </div>
            );
        case 'synthwave':
            return (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] overflow-hidden" aria-hidden="true">
                    <div
                        className="absolute left-1/2 size-48 -translate-x-1/2 rounded-full"
                        style={{
                            top: '-1rem',
                            background: 'linear-gradient(180deg,#ffe066 0%,#ff8a3d 45%,#ff3fa4 100%)',
                            maskImage: 'repeating-linear-gradient(180deg,#000 0 14px,transparent 14px 18px)',
                            opacity: escuro ? 0.85 : 0.6,
                        }}
                    />
                    <div
                        className="lk-synth-grade absolute inset-x-[-50%] top-[35%] bottom-[-40%]"
                        style={{ ['--lk-linha' as string]: escuro ? 'rgba(255,63,164,.55)' : 'rgba(194,24,122,.3)' }}
                    />
                </div>
            );
        case 'pontos':
            return (
                <div
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                    style={{
                        backgroundImage: `radial-gradient(${escuro ? 'rgba(155,196,143,.18)' : 'rgba(47,93,52,.14)'} 1.5px, transparent 1.5px)`,
                        backgroundSize: '18px 18px',
                    }}
                />
            );
        default:
            return null;
    }
}

/** Renderiza uma Lnkify Page com um tema. Usado na página pública, na prévia do editor e na vitrine do site. */
export default function PaginaTema({
    tema,
    modo,
    titulo,
    subtitulo,
    bio,
    avatar,
    capa,
    accent,
    botoes,
    redes,
    marcaLnkify = true,
    verificado = false,
    previa = false,
    cartaoUrl,
    onAlternarModo,
    className,
    extras = {},
}: PaginaTemaProps) {
    const coloridos = extras.icones === 'coloridos';
    const raioFoto = extras.avatar === 'quadrado' ? '28%' : '9999px';
    const escuro = modo === 'escuro';
    const p = useMemo(() => paleta(tema, escuro, accent), [tema, escuro, accent]);
    const layout = tema.layout ?? 'classico';
    const fonteTitulo = FONTES[tema.titulo ?? tema.fonte];
    const Botao = previa ? 'div' : 'a';
    const brutal = tema.estilo === 'brutal';
    const fundoSolido = p.fundo.startsWith('#') ? p.fundo : escuro ? '#0b0b12' : '#ffffff';
    const fundoCapa = capa ? `center / cover no-repeat url("${capa}")` : (p.capa ?? p.destaque);
    const display = tema.titulo === 'display';

    const avatarEl = (anel: string) => (
        <div className="lk-surgir relative flex flex-col items-center">
            {extras.logo && <img src={extras.logo} alt="" className="mb-4 h-12 max-w-[220px] object-contain" />}
            <div
                className="size-24 overflow-hidden"
                style={{
                    borderRadius: raioFoto,
                    boxShadow: brutal ? `0 0 0 3px ${p.texto}, 5px 5px 0 ${p.texto}` : `0 0 0 4px ${anel}, 0 12px 32px -12px ${p.destaque}`,
                }}
            >
                {avatar ? <img src={avatar} alt="" className="size-full object-cover" /> : <Iniciais nome={titulo} p={p} />}
            </div>
            {verificado && (
                <BadgeCheck className="absolute right-[-2px] bottom-[-2px] size-7" style={{ fill: p.destaque, color: p.destaque_texto }} />
            )}
        </div>
    );

    const textos = (
        <>
            <h1
                className={cn(
                    'lk-surgir mt-4 text-center leading-[1.05] tracking-tight',
                    display ? 'text-[42px] font-normal' : 'text-[24px] font-bold',
                )}
                style={{ animationDelay: '60ms', fontFamily: fonteTitulo }}
            >
                {titulo}
            </h1>
            {subtitulo && (
                <p className="lk-surgir mt-1.5 text-center text-[15px] font-medium" style={{ color: p.suave, animationDelay: '90ms' }}>
                    {subtitulo}
                </p>
            )}
        </>
    );

    const corpo = (
        <>
            {bio && (
                <p
                    className="lk-surgir mt-3 max-w-[38ch] text-center text-[15px] leading-relaxed whitespace-pre-line"
                    style={{ color: p.suave, animationDelay: '120ms' }}
                >
                    {bio}
                </p>
            )}

            {redes.length > 0 && (
                <nav className="lk-surgir mt-5 flex flex-wrap justify-center gap-2" aria-label="Redes sociais" style={{ animationDelay: '150ms' }}>
                    {redes.map((r) => {
                        const Tag = previa ? 'span' : 'a';
                        return (
                            <Tag
                                key={r.rede}
                                {...(previa ? {} : { href: r.url, target: '_blank', rel: 'noopener noreferrer' })}
                                aria-label={NOMES_REDES[r.rede] ?? r.rede}
                                className="flex size-11 items-center justify-center rounded-full transition hover:scale-110"
                                style={
                                    coloridos && CORES_REDES[r.rede]
                                        ? { color: '#ffffff', background: CORES_REDES[r.rede], boxShadow: `0 6px 16px -8px ${CORES_REDES[r.rede]}` }
                                        : brutal
                                          ? { color: p.texto, background: p.botao_fundo, border: `2px solid ${p.texto}` }
                                          : { color: p.texto, background: escuro ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)' }
                                }
                            >
                                <Icone nome={r.rede} className="size-5" />
                            </Tag>
                        );
                    })}
                </nav>
            )}

            <ul className="mt-7 flex w-full flex-col gap-3">
                {cartaoUrl && (
                    <li className="lk-surgir" style={{ animationDelay: '160ms' }}>
                        <Botao
                            {...(previa ? {} : { href: cartaoUrl })}
                            className={cn(
                                'lk-botao relative flex min-h-[58px] w-full items-center gap-3 overflow-hidden px-2.5 py-2 text-[15px] font-semibold',
                                brutal && 'lk-botao-brutal',
                            )}
                            style={{ ...estiloBotao(tema, p, false, escuro), borderStyle: brutal ? 'solid' : 'dashed' }}
                        >
                            <span className="flex size-11 shrink-0 items-center justify-center">
                                <IdCard className="size-5" />
                            </span>
                            <span className="flex-1 text-center leading-snug">Meu cartão de visitas</span>
                            <span className="size-11 shrink-0" aria-hidden="true" />
                        </Botao>
                    </li>
                )}
                {botoes.map((b, i) => {
                    const estilo = estiloBotao(tema, p, b.highlight, escuro);
                    const classe = cn(
                        'lk-botao relative w-full overflow-hidden text-[15px] font-semibold',
                        b.highlight && !b.image && 'lk-destaque',
                        brutal && 'lk-botao-brutal',
                        tema.estilo === '3d' && 'lk-botao-3d',
                        !previa && 'cursor-pointer',
                    );
                    const props = previa ? {} : { href: b.href, target: '_blank', rel: 'noopener noreferrer' };
                    if (b.image && b.highlight) {
                        /* destaque com imagem: vira um cartão grande */
                        return (
                            <li key={b.id} className="lk-surgir" style={{ animationDelay: `${180 + i * 50}ms` }}>
                                <Botao
                                    {...props}
                                    className={cn(classe, 'block')}
                                    style={{ ...estilo, padding: 0, borderRadius: tema.forma === 'pilula' ? 24 : FORMAS[tema.forma] }}
                                >
                                    <img src={b.image} alt="" className="aspect-[16/9] w-full object-cover" />
                                    <span className="flex items-center gap-2 px-4 py-3">
                                        <span className="line-clamp-2 flex-1 text-left leading-snug">{b.label}</span>
                                        <ChevronRight className="size-5 shrink-0 opacity-70" />
                                    </span>
                                </Botao>
                            </li>
                        );
                    }
                    return (
                        <li key={b.id} className="lk-surgir" style={{ animationDelay: `${180 + i * 50}ms` }}>
                            <Botao {...props} className={cn(classe, 'flex min-h-[58px] items-center gap-3 px-2.5 py-2')} style={estilo}>
                                <span
                                    className="flex size-11 shrink-0 items-center justify-center overflow-hidden"
                                    style={{ borderRadius: tema.forma === 'pilula' ? 9999 : 10 }}
                                >
                                    {b.image ? (
                                        <img src={b.image} alt="" className="size-full object-cover" />
                                    ) : (
                                        <Icone nome={b.icon} className="size-5" />
                                    )}
                                </span>
                                <span className="line-clamp-2 flex-1 text-center leading-snug">{b.label}</span>
                                <span className="size-11 shrink-0" aria-hidden="true" />
                            </Botao>
                        </li>
                    );
                })}
                {botoes.length === 0 && !cartaoUrl && (
                    <li className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm" style={{ borderColor: p.suave, color: p.suave }}>
                        Os botões aparecem aqui.
                    </li>
                )}
            </ul>

            {marcaLnkify && (
                <footer className="mt-auto pt-10">
                    <Botao
                        {...(previa ? {} : { href: '/' })}
                        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                        style={{ color: p.suave, background: escuro ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.04)' }}
                    >
                        <AppLogoIcon className="size-4" /> Crie a sua Lnkify Page
                    </Botao>
                </footer>
            )}
        </>
    );

    const largura = 'relative mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center px-5';

    return (
        <div
            className={cn(
                'relative isolate flex w-full flex-col overflow-hidden',
                previa ? 'min-h-full' : 'min-h-svh',
                tema.efeito === 'holografico' && 'lk-holo',
                className,
            )}
            style={{ background: p.fundo, color: p.texto, fontFamily: FONTES[tema.fonte], colorScheme: escuro ? 'dark' : 'light' }}
        >
            {extras.fundoImagem && (
                <div
                    className="pointer-events-none absolute inset-0"
                    aria-hidden="true"
                    style={{ background: `center / cover no-repeat url("${extras.fundoImagem}")` }}
                >
                    <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${(extras.escurecer ?? 35) / 100})` }} />
                </div>
            )}
            <Efeito tema={tema} escuro={escuro} />

            {onAlternarModo && (
                <button
                    type="button"
                    onClick={onAlternarModo}
                    className="absolute top-4 right-4 z-20 flex size-10 items-center justify-center rounded-full transition hover:scale-105"
                    style={{ background: 'rgba(0,0,0,.28)', color: '#fff', backdropFilter: 'blur(10px)', marginTop: 'env(safe-area-inset-top)' }}
                    aria-label={escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
                >
                    {escuro ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
                </button>
            )}

            {layout === 'classico' && (
                <main className={cn(largura, previa ? 'pt-10 pb-6' : 'pt-14 pb-8')}>
                    {avatarEl(escuro ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.9)')}
                    {textos}
                    {corpo}
                </main>
            )}

            {layout === 'capa' && (
                <>
                    <div className="relative h-40 w-full shrink-0" style={{ background: fundoCapa }}>
                        <div
                            className="absolute inset-0"
                            style={{ background: `linear-gradient(180deg, transparent 40%, ${escuro ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.12)'})` }}
                        />
                    </div>
                    <main className={cn(largura, '-mt-12 pb-8')}>
                        {avatarEl(fundoSolido)}
                        {textos}
                        {corpo}
                    </main>
                </>
            )}

            {layout === 'hero' && (
                <>
                    <div
                        className={cn('relative w-full shrink-0', previa ? 'h-[320px]' : 'h-[52svh] max-h-[480px] min-h-[320px]')}
                        style={{ background: capa || avatar ? `center / cover no-repeat url("${capa || avatar}")` : (p.capa ?? p.destaque) }}
                    >
                        <div
                            className="absolute inset-0"
                            style={{ background: `linear-gradient(180deg, rgba(0,0,0,.08) 25%, ${fundoSolido} 100%)` }}
                        />
                        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[480px] px-5 pb-1">
                            <div className="flex items-end gap-2">
                                <h1
                                    className={cn(
                                        'lk-surgir leading-[0.92] tracking-tight',
                                        display ? 'text-[60px] font-normal' : 'text-[40px] font-bold',
                                    )}
                                    style={{ fontFamily: fonteTitulo, color: p.texto }}
                                >
                                    {titulo}
                                </h1>
                                {verificado && <BadgeCheck className="mb-2 size-7 shrink-0" style={{ fill: p.destaque, color: p.destaque_texto }} />}
                            </div>
                            {subtitulo && (
                                <p className="lk-surgir mt-1 text-sm font-semibold tracking-[0.14em] uppercase" style={{ color: p.suave }}>
                                    {subtitulo}
                                </p>
                            )}
                        </div>
                    </div>
                    <main className={cn(largura, 'pb-8')}>{corpo}</main>
                </>
            )}

            {layout === 'cartao' && (
                <main className={cn(largura, previa ? 'pt-6 pb-6' : 'pt-10 pb-8')}>
                    <div
                        className="relative flex w-full flex-1 flex-col items-center overflow-hidden rounded-[28px] px-5 pb-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,.5)]"
                        style={{ background: p.cartao ?? (escuro ? '#111' : '#fff') }}
                    >
                        <div className="absolute inset-x-0 top-0 h-24" style={{ background: fundoCapa }} />
                        <div className="relative mt-10">{avatarEl(p.cartao ?? '#fff')}</div>
                        {textos}
                        {corpo}
                    </div>
                </main>
            )}
        </div>
    );
}
