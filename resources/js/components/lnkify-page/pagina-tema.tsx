import AppLogoIcon from '@/components/app-logo-icon';
import { cn } from '@/lib/utils';
import type { BotaoPagina, PaletaTema, RedePagina, TemaPagina } from '@/types';
import { BadgeCheck, IdCard, Moon, Sun } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Icone, NOMES_REDES } from './icones';

export interface PaginaTemaProps {
    tema: TemaPagina;
    modo: 'claro' | 'escuro';
    titulo: string;
    subtitulo?: string | null;
    bio?: string | null;
    avatar?: string | null;
    botoes: BotaoPagina[];
    redes: RedePagina[];
    marcaLnkify?: boolean;
    verificado?: boolean;
    /** Prévia: botões não navegam e a página não ocupa a tela inteira. */
    previa?: boolean;
    cartaoUrl?: string | null;
    onAlternarModo?: () => void;
    className?: string;
}

const FONTES = {
    sans: 'var(--font-sans)',
    serif: 'Georgia, "Iowan Old Style", "Times New Roman", serif',
    mono: 'ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace',
};

const FORMAS = { pilula: '9999px', arredondado: '16px', quadrado: '6px' };

function estiloBotao(tema: TemaPagina, p: PaletaTema, destaque: boolean, escuro: boolean): CSSProperties {
    const raio = FORMAS[tema.forma];
    if (destaque) {
        return {
            background: p.destaque,
            color: p.destaque_texto,
            borderRadius: raio,
            border: '1px solid transparent',
            boxShadow: `0 10px 30px -12px ${p.destaque}`,
        };
    }
    const base: CSSProperties = { background: p.botao_fundo, color: p.botao_texto, borderRadius: raio, border: `1px solid ${p.botao_borda}` };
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

function Efeito({ tema, escuro }: { tema: TemaPagina; escuro: boolean }) {
    if (tema.efeito === 'aurora') {
        return (
            <div className="lk-aurora pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <span style={{ width: '70%', height: '45%', left: '-15%', top: '-8%', background: escuro ? '#2563eb' : '#93c5fd', opacity: 0.55 }} />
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
    }
    if (tema.efeito === 'grade') {
        return (
            <div
                className="lk-grade pointer-events-none absolute inset-0"
                aria-hidden="true"
                style={{ ['--lk-linha' as string]: escuro ? 'rgba(34,211,238,.14)' : 'rgba(225,27,214,.10)' }}
            />
        );
    }
    if (tema.efeito === 'brilho') {
        return (
            <div
                className="pointer-events-none absolute inset-x-0 top-0 h-72"
                aria-hidden="true"
                style={{
                    background: `radial-gradient(60% 100% at 50% 0%, ${escuro ? 'rgba(212,175,55,.22)' : 'rgba(184,144,47,.16)'}, transparent 70%)`,
                }}
            />
        );
    }
    return null;
}

/** Renderiza uma Lnkify Page com um tema. Usado na página pública, na prévia do editor e na vitrine do site. */
export default function PaginaTema({
    tema,
    modo,
    titulo,
    subtitulo,
    bio,
    avatar,
    botoes,
    redes,
    marcaLnkify = true,
    verificado = false,
    previa = false,
    cartaoUrl,
    onAlternarModo,
    className,
}: PaginaTemaProps) {
    const escuro = modo === 'escuro';
    const p = escuro ? tema.escuro : tema.claro;
    const Botao = previa ? 'div' : 'a';

    return (
        <div
            className={cn('relative isolate flex w-full flex-col overflow-hidden', previa ? 'min-h-full' : 'min-h-svh', className)}
            style={{ background: p.fundo, color: p.texto, fontFamily: FONTES[tema.fonte], colorScheme: escuro ? 'dark' : 'light' }}
        >
            <Efeito tema={tema} escuro={escuro} />

            {onAlternarModo && (
                <button
                    type="button"
                    onClick={onAlternarModo}
                    className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-full transition hover:scale-105"
                    style={{
                        background: p.botao_fundo === 'transparent' ? 'transparent' : p.botao_fundo,
                        color: p.texto,
                        border: `1px solid ${p.botao_borda === 'transparent' ? 'rgba(127,127,127,.25)' : p.botao_borda}`,
                        backdropFilter: 'blur(10px)',
                    }}
                    aria-label={escuro ? 'Mudar para o modo claro' : 'Mudar para o modo escuro'}
                >
                    {escuro ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
                </button>
            )}

            <main
                className={cn('relative mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center px-5', previa ? 'pt-10 pb-6' : 'pt-14 pb-8')}
            >
                <div className="lk-surgir relative">
                    <div
                        className="size-24 overflow-hidden rounded-full"
                        style={{
                            boxShadow: `0 0 0 3px ${escuro ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.9)'}, 0 12px 32px -12px ${p.destaque}`,
                        }}
                    >
                        {avatar ? <img src={avatar} alt="" className="size-full object-cover" /> : <Iniciais nome={titulo} p={p} />}
                    </div>
                    {verificado && (
                        <BadgeCheck className="absolute -right-0.5 -bottom-0.5 size-7" style={{ fill: p.destaque, color: p.destaque_texto }} />
                    )}
                </div>

                <h1 className="lk-surgir mt-4 text-center text-[22px] leading-tight font-bold tracking-tight" style={{ animationDelay: '60ms' }}>
                    {titulo}
                </h1>
                {subtitulo && (
                    <p className="lk-surgir mt-1 text-center text-[15px] font-medium" style={{ color: p.suave, animationDelay: '90ms' }}>
                        {subtitulo}
                    </p>
                )}
                {bio && (
                    <p
                        className="lk-surgir mt-3 max-w-[38ch] text-center text-[15px] leading-relaxed whitespace-pre-line"
                        style={{ color: p.suave, animationDelay: '120ms' }}
                    >
                        {bio}
                    </p>
                )}

                {redes.length > 0 && (
                    <nav
                        className="lk-surgir mt-5 flex flex-wrap justify-center gap-2"
                        aria-label="Redes sociais"
                        style={{ animationDelay: '150ms' }}
                    >
                        {redes.map((r) => {
                            const Tag = previa ? 'span' : 'a';
                            return (
                                <Tag
                                    key={r.rede}
                                    {...(previa ? {} : { href: r.url, target: '_blank', rel: 'noopener noreferrer' })}
                                    aria-label={NOMES_REDES[r.rede] ?? r.rede}
                                    className="flex size-11 items-center justify-center rounded-full transition hover:scale-110"
                                    style={{ color: p.texto, background: escuro ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)' }}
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
                                className="lk-botao relative flex min-h-[58px] w-full items-center gap-3 overflow-hidden px-4 py-3 text-[15px] font-semibold"
                                style={{ ...estiloBotao(tema, p, false, escuro), borderStyle: 'dashed' }}
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center">
                                    <IdCard className="size-5" />
                                </span>
                                <span className="flex-1 text-center leading-snug">Meu cartão de visitas</span>
                                <span className="size-8 shrink-0" aria-hidden="true" />
                            </Botao>
                        </li>
                    )}
                    {botoes.map((b, i) => (
                        <li key={b.id} className="lk-surgir" style={{ animationDelay: `${180 + i * 50}ms` }}>
                            <Botao
                                {...(previa ? {} : { href: b.href, target: '_blank', rel: 'noopener noreferrer' })}
                                className={cn(
                                    'lk-botao relative flex min-h-[58px] w-full items-center gap-3 overflow-hidden px-4 py-3 text-[15px] font-semibold',
                                    b.highlight && 'lk-destaque',
                                    !previa && 'cursor-pointer',
                                )}
                                style={estiloBotao(tema, p, b.highlight, escuro)}
                            >
                                <span className="flex size-8 shrink-0 items-center justify-center">
                                    <Icone nome={b.icon} className="size-5" />
                                </span>
                                <span className="line-clamp-2 flex-1 text-center leading-snug">{b.label}</span>
                                <span className="size-8 shrink-0" aria-hidden="true" />
                            </Botao>
                        </li>
                    ))}
                    {botoes.length === 0 && (
                        <li
                            className="rounded-2xl border border-dashed px-4 py-6 text-center text-sm"
                            style={{ borderColor: p.suave, color: p.suave }}
                        >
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
            </main>
        </div>
    );
}
