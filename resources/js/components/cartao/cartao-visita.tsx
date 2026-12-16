import AppLogoIcon from '@/components/app-logo-icon';
import { Icone } from '@/components/lnkify-page/icones';
import { FONTES } from '@/components/lnkify-page/pagina-tema';
import { CORES_REDES } from '@/lib/personalizacao';
import { cn } from '@/lib/utils';
import type { CartaoDados, ModeloCartao, PaletaCartao } from '@/types';
import { BadgeCheck, Building2, Check, Copy, Globe, Mail, MapPin, MessageCircle, Phone, QrCode, Share2, UserPlus } from 'lucide-react';
import { type CSSProperties, type ReactNode, useState } from 'react';

export interface AcoesCartao {
    salvarContato?: () => void;
    compartilhar?: () => void;
}

interface Props {
    c: Pick<
        CartaoDados,
        | 'name'
        | 'role'
        | 'company'
        | 'about'
        | 'foto'
        | 'logo'
        | 'pix'
        | 'address'
        | 'phone'
        | 'whatsapp'
        | 'email'
        | 'website'
        | 'links'
        | 'redes'
        | 'verificado'
        | 'marcaLnkify'
    >;
    modelo: ModeloCartao;
    modo: 'claro' | 'escuro';
    previa?: boolean;
    acoes?: AcoesCartao;
    children?: ReactNode;
    topo?: ReactNode;
    icones?: 'tema' | 'coloridos';
}

function Iniciais({ nome, p }: { nome: string; p: PaletaCartao }) {
    const ini = nome
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('');
    return (
        <div
            className="flex size-full items-center justify-center text-4xl font-semibold"
            style={{ background: p.destaque, color: p.destaque_texto }}
        >
            {ini || '?'}
        </div>
    );
}

function Efeito({ modelo, escuro }: { modelo: ModeloCartao; escuro: boolean }) {
    if (modelo.efeito === 'aurora') {
        return (
            <div className="lk-aurora pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <span style={{ width: '70%', height: '40%', left: '-20%', top: '30%', background: escuro ? '#a21caf' : '#f9a8d4', opacity: 0.35 }} />
                <span
                    style={{
                        width: '70%',
                        height: '40%',
                        right: '-25%',
                        bottom: '0%',
                        background: escuro ? '#0369a1' : '#7dd3fc',
                        opacity: 0.35,
                        animationDelay: '-6s',
                    }}
                />
            </div>
        );
    }
    if (modelo.efeito === 'grade') {
        return (
            <div
                className="lk-grade pointer-events-none absolute inset-0"
                aria-hidden="true"
                style={{ ['--lk-linha' as string]: escuro ? 'rgba(34,211,238,.12)' : 'rgba(192,38,211,.08)' }}
            />
        );
    }
    if (modelo.efeito === 'brilho') {
        return (
            <div
                className="pointer-events-none absolute inset-x-0 top-0 h-80"
                aria-hidden="true"
                style={{
                    background: `radial-gradient(60% 100% at 50% 0%, ${escuro ? 'rgba(212,175,55,.25)' : 'rgba(184,144,47,.14)'}, transparent 70%)`,
                }}
            />
        );
    }
    return null;
}

/** Cartão de visitas virtual. Usado na página pública (instalável), na prévia do editor e no site. */
export default function CartaoVisita({ c, modelo, modo, previa = false, acoes, children, topo, icones }: Props) {
    const coloridos = icones === 'coloridos';
    const fonteTitulo = FONTES[modelo.titulo ?? modelo.fonte];
    const escuro = modo === 'escuro';
    const p = escuro ? modelo.escuro : modelo.claro;
    const vidro = modelo.efeito === 'vidro';
    const [copiado, setCopiado] = useState(false);
    const A = previa ? 'span' : 'a';
    const link = (href?: string) =>
        previa || !href ? {} : { href, target: href.startsWith('http') ? '_blank' : undefined, rel: 'noopener noreferrer' };
    const superficie: CSSProperties = {
        background: p.cartao,
        border: `1px solid ${p.borda}`,
        ...(vidro ? { backdropFilter: 'blur(16px) saturate(150%)', WebkitBackdropFilter: 'blur(16px) saturate(150%)' } : {}),
    };

    const rapidos = [
        { k: 'telefone', nome: 'Ligar', icone: Phone, href: c.links.telefone },
        { k: 'whatsapp', nome: 'WhatsApp', icone: MessageCircle, href: c.links.whatsapp },
        { k: 'email', nome: 'E-mail', icone: Mail, href: c.links.email },
        { k: 'site', nome: 'Site', icone: Globe, href: c.links.site },
    ].filter((r) => r.href || (previa && (r.k === 'telefone' ? c.phone : r.k === 'whatsapp' ? c.whatsapp : r.k === 'email' ? c.email : c.website)));

    const linhas = [
        { k: 'whatsapp', rotulo: 'WhatsApp', valor: c.whatsapp, icone: MessageCircle, href: c.links.whatsapp },
        { k: 'telefone', rotulo: 'Telefone', valor: c.phone, icone: Phone, href: c.links.telefone },
        { k: 'email', rotulo: 'E-mail', valor: c.email, icone: Mail, href: c.links.email },
        { k: 'site', rotulo: 'Site', valor: c.website?.replace(/^https?:\/\//, ''), icone: Globe, href: c.links.site },
        { k: 'endereco', rotulo: 'Endereço', valor: c.address, icone: MapPin, href: c.links.endereco },
    ].filter((l) => l.valor);

    const copiarPix = async () => {
        if (!c.pix) return;
        try {
            await navigator.clipboard.writeText(c.pix);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            /* sem permissão */
        }
    };

    const foto = (tamanho: string, anel: string) => (
        <div className={cn('relative shrink-0', tamanho)}>
            <div className="size-full overflow-hidden rounded-full" style={{ boxShadow: `0 0 0 4px ${anel}, 0 18px 40px -18px ${p.destaque}` }}>
                {c.foto ? <img src={c.foto} alt="" className="size-full object-cover" /> : <Iniciais nome={c.name} p={p} />}
            </div>
            {c.verificado && <BadgeCheck className="absolute -right-1 bottom-0 size-7" style={{ fill: p.destaque, color: p.destaque_texto }} />}
        </div>
    );

    const nomeBloco = (alinhamento: 'centro' | 'esquerda', cores?: { texto: string; suave: string }) => (
        <div className={alinhamento === 'centro' ? 'text-center' : 'min-w-0 text-left'}>
            <h1
                className={cn('leading-tight tracking-tight', modelo.titulo === 'display' ? 'text-[38px] font-normal' : 'text-[24px] font-bold')}
                style={{ color: cores?.texto, fontFamily: fonteTitulo }}
            >
                {c.name || 'Seu nome'}
            </h1>
            {c.role && (
                <p className="mt-1 text-[15px] font-medium" style={{ color: cores?.suave ?? p.suave }}>
                    {c.role}
                </p>
            )}
            {c.company && (
                <p
                    className={cn('mt-1 flex items-center gap-1.5 text-sm', alinhamento === 'centro' && 'justify-center')}
                    style={{ color: cores?.suave ?? p.suave }}
                >
                    <Building2 className="size-3.5 shrink-0" /> <span className="truncate">{c.company}</span>
                </p>
            )}
        </div>
    );

    return (
        <div
            className={cn('relative isolate flex w-full flex-col overflow-hidden', previa ? 'min-h-full' : 'min-h-svh')}
            style={{ background: p.fundo, color: p.texto, fontFamily: FONTES[modelo.fonte], colorScheme: escuro ? 'dark' : 'light' }}
        >
            <Efeito modelo={modelo} escuro={escuro} />
            {topo}

            {/* cabeçalho por layout */}
            {modelo.layout === 'capa' && (
                <>
                    <div className="relative h-36 w-full" style={{ background: p.capa, paddingTop: 'env(safe-area-inset-top)' }}>
                        {c.logo && (
                            <img src={c.logo} alt="" className="absolute top-4 left-4 h-9 max-w-[45%] rounded-md bg-white/90 object-contain p-1" />
                        )}
                    </div>
                    <div className="relative mx-auto -mt-14 flex w-full max-w-[460px] flex-col items-center px-5">
                        {foto('size-28', p.fundo.startsWith('#') ? p.fundo : p.cartao)}
                        <div className="mt-4">{nomeBloco('centro')}</div>
                    </div>
                </>
            )}
            {modelo.layout === 'centro' && (
                <div
                    className="relative mx-auto flex w-full max-w-[460px] flex-col items-center px-5"
                    style={{ paddingTop: 'calc(env(safe-area-inset-top) + 2.5rem)' }}
                >
                    {c.logo && <img src={c.logo} alt="" className="mb-5 h-10 max-w-[55%] object-contain" />}
                    {foto('size-28', escuro ? 'rgba(255,255,255,.1)' : '#ffffff')}
                    <div className="mt-4">{nomeBloco('centro')}</div>
                </div>
            )}
            {modelo.layout === 'lateral' && (
                <div className="relative mx-auto w-full max-w-[460px] px-4" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)' }}>
                    <div className="relative overflow-hidden rounded-3xl p-5 shadow-xl" style={{ background: p.capa }}>
                        {c.logo && (
                            <img src={c.logo} alt="" className="absolute top-4 right-4 h-8 max-w-[35%] rounded-md bg-white/90 object-contain p-1" />
                        )}
                        <div className="flex items-center gap-4 pt-6">
                            {foto('size-20', 'rgba(255,255,255,.35)')}
                            {nomeBloco('esquerda', { texto: '#ffffff', suave: 'rgba(255,255,255,.78)' })}
                        </div>
                        <div className="pointer-events-none absolute -right-10 -bottom-12 size-40 rounded-full bg-white/10" />
                    </div>
                </div>
            )}

            <main className="relative mx-auto flex w-full max-w-[460px] flex-1 flex-col px-5 pb-8">
                {c.about && (
                    <p className="mt-4 text-center text-[15px] leading-relaxed whitespace-pre-line" style={{ color: p.suave }}>
                        {c.about}
                    </p>
                )}

                {rapidos.length > 0 && (
                    <div className="mt-6 grid gap-2" style={{ gridTemplateColumns: `repeat(${rapidos.length}, minmax(0, 1fr))` }}>
                        {rapidos.map(({ k, nome, icone: I, href }) => (
                            <A key={k} {...link(href)} className="lk-botao flex flex-col items-center gap-1.5 text-xs font-medium">
                                <span
                                    className="flex size-14 items-center justify-center rounded-2xl shadow-sm"
                                    style={
                                        coloridos && CORES_REDES[k]
                                            ? { background: CORES_REDES[k], color: '#fff' }
                                            : { background: p.destaque, color: p.destaque_texto }
                                    }
                                >
                                    <I className="size-6" />
                                </span>
                                <span style={{ color: p.suave }}>{nome}</span>
                            </A>
                        ))}
                    </div>
                )}

                <div className="mt-6 grid grid-cols-[1fr_auto] gap-2">
                    <button
                        type="button"
                        onClick={acoes?.salvarContato}
                        className="lk-botao flex min-h-[54px] items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold"
                        style={{ background: p.destaque, color: p.destaque_texto, boxShadow: `0 14px 30px -14px ${p.destaque}` }}
                    >
                        <UserPlus className="size-5" /> Salvar contato
                    </button>
                    <button
                        type="button"
                        onClick={acoes?.compartilhar}
                        aria-label="Compartilhar"
                        className="lk-botao flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-4 text-[15px] font-semibold"
                        style={{ ...superficie, color: p.texto }}
                    >
                        <QrCode className="size-5" /> <Share2 className="size-5" />
                    </button>
                </div>

                {(linhas.length > 0 || c.pix) && (
                    <div className="mt-5 overflow-hidden rounded-2xl" style={superficie}>
                        {linhas.map(({ k, rotulo, valor, icone: I, href }, i) => (
                            <A
                                key={k}
                                {...link(href)}
                                className="flex items-center gap-3 px-4 py-3.5 transition hover:brightness-95"
                                style={{ borderTop: i ? `1px solid ${p.borda}` : undefined }}
                            >
                                <span
                                    className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                                    style={
                                        coloridos && CORES_REDES[k]
                                            ? { background: CORES_REDES[k], color: '#fff' }
                                            : { background: p.icone_fundo, color: p.destaque }
                                    }
                                >
                                    <I className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-xs" style={{ color: p.suave }}>
                                        {rotulo}
                                    </span>
                                    <span className="block truncate text-[15px] font-medium">{valor}</span>
                                </span>
                            </A>
                        ))}
                        {c.pix && (
                            <button
                                type="button"
                                onClick={copiarPix}
                                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:brightness-95"
                                style={{ borderTop: linhas.length ? `1px solid ${p.borda}` : undefined }}
                            >
                                <span
                                    className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                                    style={{ background: p.icone_fundo, color: p.destaque }}
                                >
                                    <Icone nome="pix" className="size-5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-xs" style={{ color: p.suave }}>
                                        Chave Pix
                                    </span>
                                    <span className="block truncate text-[15px] font-medium">{c.pix}</span>
                                </span>
                                <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: p.destaque }}>
                                    {copiado ? <Check className="size-4" /> : <Copy className="size-4" />} {copiado ? 'Copiado' : 'Copiar'}
                                </span>
                            </button>
                        )}
                    </div>
                )}

                {c.redes.length > 0 && (
                    <nav className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Redes sociais">
                        {c.redes.map((r) => (
                            <A
                                key={r.rede}
                                {...link(r.url)}
                                className="lk-botao flex size-12 items-center justify-center rounded-2xl"
                                style={
                                    coloridos && CORES_REDES[r.rede]
                                        ? { background: CORES_REDES[r.rede], color: '#fff' }
                                        : { ...superficie, color: p.texto }
                                }
                                aria-label={r.rede}
                            >
                                <Icone nome={r.rede} className="size-5" />
                            </A>
                        ))}
                    </nav>
                )}

                {children}

                {c.marcaLnkify && (
                    <footer className="mt-auto flex justify-center pt-8">
                        <A
                            {...link('/')}
                            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                            style={{ color: p.suave, background: escuro ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.04)' }}
                        >
                            <AppLogoIcon className="size-4" /> Crie o seu cartão grátis
                        </A>
                    </footer>
                )}
            </main>
        </div>
    );
}
