import CartaoVisita from '@/components/cartao/cartao-visita';
import { corSolida, Qr } from '@/components/cartao/qr';
import { MolduraPublica } from '@/components/moldura-publica';
import { aplicarCustomCartao, type CustomCartao } from '@/lib/personalizacao';
import type { CartaoDados, ModeloCartao, SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Check, Copy, Download, MessageCircle, Moon, Plus, Share, Smartphone, Sun, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface Props {
    cartao: CartaoDados;
    modelo: ModeloCartao;
}

interface EventoInstalacao extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const ehStandalone = () =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
const ehIos = () => typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);

function registrar(slug: string, tipo: 'install' | 'share') {
    try {
        const corpo = new Blob([JSON.stringify({ tipo })], { type: 'application/json' });
        if (!navigator.sendBeacon?.(`/c/${slug}/evento`, corpo)) {
            fetch(`/c/${slug}/evento`, {
                method: 'POST',
                body: JSON.stringify({ tipo }),
                headers: { 'Content-Type': 'application/json' },
                keepalive: true,
            });
        }
    } catch {
        /* contador não é essencial */
    }
}

function guardado(chave: string): string | null {
    try {
        return localStorage.getItem(chave);
    } catch {
        return null;
    }
}
function guardar(chave: string, valor: string) {
    try {
        localStorage.setItem(chave, valor);
    } catch {
        /* sem armazenamento */
    }
}

/** Cartão de visitas público: abre em tela cheia quando instalado na tela inicial. */
export default function CartaoPublico({ cartao, modelo: modeloBase }: Props) {
    const { modelo, coresFixas, icones } = useMemo(
        () => aplicarCustomCartao(modeloBase, cartao.custom as CustomCartao | null),
        [modeloBase, cartao.custom],
    );
    const { flash } = usePage<SharedData>().props;
    const [modo, setModo] = useState<'claro' | 'escuro'>(() => {
        const salvo = guardado(`lk-cartao-modo-${cartao.slug}`);
        if (salvo === 'claro' || salvo === 'escuro') return salvo;
        if (cartao.mode === 'claro' || cartao.mode === 'escuro') return cartao.mode;
        return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
    });
    const [instalado, setInstalado] = useState(false);
    const [eventoInstalar, setEventoInstalar] = useState<EventoInstalacao | null>(null);
    const [guiaIos, setGuiaIos] = useState(false);
    const [compartilhar, setCompartilhar] = useState(false);
    const [faixaFechada, setFaixaFechada] = useState(() => guardado(`lk-cartao-faixa-${cartao.slug}`) === '1');
    const [copiado, setCopiado] = useState(false);
    const [formAberto, setFormAberto] = useState(false);
    const p = modo === 'escuro' ? modelo.escuro : modelo.claro;

    useEffect(() => {
        setInstalado(ehStandalone());
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register(`/c/${cartao.slug}/sw.js`, { scope: `/c/${cartao.slug}` }).catch(() => undefined);
        }
        if (ehStandalone() && !guardado(`lk-cartao-inst-${cartao.slug}`)) {
            guardar(`lk-cartao-inst-${cartao.slug}`, '1');
            registrar(cartao.slug, 'install');
        }
        const antes = (e: Event) => {
            e.preventDefault();
            setEventoInstalar(e as EventoInstalacao);
        };
        const depois = () => {
            setInstalado(true);
            setEventoInstalar(null);
            if (!guardado(`lk-cartao-inst-${cartao.slug}`)) {
                guardar(`lk-cartao-inst-${cartao.slug}`, '1');
                registrar(cartao.slug, 'install');
            }
        };
        window.addEventListener('beforeinstallprompt', antes);
        window.addEventListener('appinstalled', depois);
        return () => {
            window.removeEventListener('beforeinstallprompt', antes);
            window.removeEventListener('appinstalled', depois);
        };
    }, [cartao.slug]);

    useEffect(() => {
        if (flash?.sucesso) setFormAberto(false);
    }, [flash?.sucesso]);

    const instalar = async () => {
        if (eventoInstalar) {
            await eventoInstalar.prompt();
            await eventoInstalar.userChoice.catch(() => undefined);
            setEventoInstalar(null);
        } else {
            setGuiaIos(true);
        }
    };

    const alternarModo = () => {
        const novo = modo === 'escuro' ? 'claro' : 'escuro';
        setModo(novo);
        guardar(`lk-cartao-modo-${cartao.slug}`, novo);
    };

    const compartilharNativo = async () => {
        const dados = {
            title: cartao.name,
            text: `${cartao.name}${cartao.role ? ' · ' + cartao.role : ''} — meu cartão de visitas`,
            url: cartao.url,
        };
        if (navigator.share) {
            try {
                await navigator.share(dados);
                registrar(cartao.slug, 'share');
            } catch {
                /* cancelou */
            }
        } else {
            copiar();
        }
    };

    const copiar = async () => {
        try {
            await navigator.clipboard.writeText(cartao.url);
            setCopiado(true);
            registrar(cartao.slug, 'share');
            setTimeout(() => setCopiado(false), 1800);
        } catch {
            /* sem permissão */
        }
    };

    const podeInstalar = !instalado && (eventoInstalar !== null || ehIos());
    const mostrarFaixa = podeInstalar && !faixaFechada;

    const topo = coresFixas ? null : (
        <div className="absolute top-0 right-0 z-20 flex gap-2 p-3" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}>
            <button
                type="button"
                onClick={alternarModo}
                aria-label={modo === 'escuro' ? 'Modo claro' : 'Modo escuro'}
                className="flex size-10 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-md"
            >
                {modo === 'escuro' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </button>
        </div>
    );

    return (
        <>
            <Head title={cartao.name} />
            <MolduraPublica fundo={p.fundo}>
                <CartaoVisita
                    icones={icones}
                    c={cartao}
                    modelo={modelo}
                    modo={modo}
                    topo={topo}
                    acoes={{
                        salvarContato: () => (window.location.href = `/c/${cartao.slug}/contato.vcf`),
                        compartilhar: () => setCompartilhar(true),
                    }}
                >
                    {podeInstalar && (
                        <button
                            type="button"
                            onClick={instalar}
                            className="lk-botao mt-5 flex items-center gap-3 rounded-2xl p-4 text-left"
                            style={{ background: p.cartao, border: `1px dashed ${p.destaque}` }}
                        >
                            <span
                                className="flex size-11 shrink-0 items-center justify-center rounded-xl"
                                style={{ background: p.destaque, color: p.destaque_texto }}
                            >
                                <Smartphone className="size-5" />
                            </span>
                            <span className="flex-1">
                                <strong className="block text-[15px]">Instalar na tela do celular</strong>
                                <span className="text-sm" style={{ color: p.suave }}>
                                    Fica como um app: abre em tela cheia, até sem internet.
                                </span>
                            </span>
                        </button>
                    )}

                    {flash?.sucesso && (
                        <p
                            className="mt-5 flex items-center gap-2 rounded-2xl p-4 text-sm font-medium"
                            style={{ background: p.icone_fundo, color: p.texto }}
                        >
                            <Check className="size-5 shrink-0" style={{ color: p.destaque }} /> {flash.sucesso}
                        </p>
                    )}

                    {cartao.leadForm && !flash?.sucesso && (
                        <FormContato cartao={cartao} p={p} aberto={formAberto} abrir={() => setFormAberto(true)} />
                    )}
                </CartaoVisita>
            </MolduraPublica>

            {/* faixa de instalação (estilo app) */}
            {mostrarFaixa && (
                <div className="fixed inset-x-0 bottom-0 z-40 p-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.75rem)' }}>
                    <div
                        className="mx-auto flex max-w-[460px] items-center gap-3 rounded-2xl p-3 shadow-2xl backdrop-blur-xl"
                        style={{ background: p.cartao, border: `1px solid ${p.borda}`, color: p.texto }}
                    >
                        <div
                            className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-sm font-bold"
                            style={{ background: p.destaque, color: p.destaque_texto }}
                        >
                            {cartao.foto ? (
                                <img src={cartao.foto} alt="" className="size-full object-cover" />
                            ) : (
                                cartao.name
                                    .split(/\s+/)
                                    .slice(0, 2)
                                    .map((s) => s[0])
                                    .join('')
                                    .toUpperCase()
                            )}
                        </div>
                        <div className="min-w-0 flex-1 text-sm">
                            <strong className="block truncate">{cartao.name}</strong>
                            <span style={{ color: p.suave }}>Salve este cartão na tela inicial</span>
                        </div>
                        <button
                            type="button"
                            onClick={instalar}
                            className="rounded-full px-4 py-2 text-sm font-semibold"
                            style={{ background: p.destaque, color: p.destaque_texto }}
                        >
                            Instalar
                        </button>
                        <button
                            type="button"
                            aria-label="Fechar"
                            onClick={() => {
                                setFaixaFechada(true);
                                guardar(`lk-cartao-faixa-${cartao.slug}`, '1');
                            }}
                            className="p-1"
                            style={{ color: p.suave }}
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* guia do iPhone */}
            {guiaIos && (
                <div className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm" onClick={() => setGuiaIos(false)}>
                    <div
                        className="w-full rounded-t-3xl bg-white p-6 pb-10 text-slate-900"
                        onClick={(e) => e.stopPropagation()}
                        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 2rem)' }}
                    >
                        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-slate-300" />
                        <h2 className="text-lg font-bold">Instalar na tela de início</h2>
                        <ol className="mt-4 space-y-4 text-[15px]">
                            <li className="flex items-center gap-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                                    <Share className="size-5 text-blue-600" />
                                </span>
                                Toque em <strong>Compartilhar</strong> na barra do Safari
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                                    <Plus className="size-5" />
                                </span>
                                Escolha <strong>Adicionar à Tela de Início</strong>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                                    <Check className="size-5 text-green-600" />
                                </span>
                                Toque em <strong>Adicionar</strong>. Pronto!
                            </li>
                        </ol>
                        {!ehIos() && (
                            <p className="mt-4 text-sm text-slate-500">
                                No Android: menu ⋮ do navegador → “Instalar app” ou “Adicionar à tela inicial”.
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={() => setGuiaIos(false)}
                            className="mt-6 w-full rounded-2xl bg-slate-900 py-3 font-semibold text-white"
                        >
                            Entendi
                        </button>
                    </div>
                </div>
            )}

            {/* compartilhar: QR grande para mostrar pessoalmente */}
            {compartilhar && (
                <div
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6"
                    style={{ background: p.fundo.startsWith('#') ? p.fundo : modelo.escuro.cartao }}
                >
                    <button
                        type="button"
                        onClick={() => setCompartilhar(false)}
                        aria-label="Fechar"
                        className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full"
                        style={{ background: p.icone_fundo, color: p.texto, marginTop: 'env(safe-area-inset-top)' }}
                    >
                        <X className="size-5" />
                    </button>
                    <p className="text-center text-sm font-medium" style={{ color: p.suave }}>
                        Aponte a câmera do celular
                    </p>
                    <div className="mt-4 rounded-3xl bg-white p-4 shadow-2xl">
                        <Qr texto={cartao.url} cor={corSolida(modelo.claro.destaque, '#0f172a')} className="size-64" />
                    </div>
                    <p className="mt-4 text-center text-lg font-semibold" style={{ color: p.texto }}>
                        {cartao.name}
                    </p>
                    <p className="font-mono text-sm" style={{ color: p.suave }}>
                        {cartao.url.replace(/^https?:\/\//, '')}
                    </p>
                    <div className="mt-8 grid w-full max-w-sm grid-cols-3 gap-2">
                        <button
                            type="button"
                            onClick={compartilharNativo}
                            className="flex flex-col items-center gap-1.5 rounded-2xl p-3 text-xs font-medium"
                            style={{ background: p.destaque, color: p.destaque_texto }}
                        >
                            <Share className="size-5" /> Enviar
                        </button>
                        <a
                            href={`https://wa.me/?text=${encodeURIComponent(`Meu cartão de visitas: ${cartao.url}`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => registrar(cartao.slug, 'share')}
                            className="flex flex-col items-center gap-1.5 rounded-2xl p-3 text-xs font-medium"
                            style={{ background: p.icone_fundo, color: p.texto }}
                        >
                            <MessageCircle className="size-5" /> WhatsApp
                        </a>
                        <button
                            type="button"
                            onClick={copiar}
                            className="flex flex-col items-center gap-1.5 rounded-2xl p-3 text-xs font-medium"
                            style={{ background: p.icone_fundo, color: p.texto }}
                        >
                            {copiado ? <Check className="size-5" /> : <Copy className="size-5" />} {copiado ? 'Copiado' : 'Copiar link'}
                        </button>
                    </div>
                    <a href={`/c/${cartao.slug}/contato.vcf`} className="mt-4 flex items-center gap-2 text-sm font-medium" style={{ color: p.suave }}>
                        <Download className="size-4" /> Baixar contato (.vcf)
                    </a>
                </div>
            )}
        </>
    );
}

function FormContato({ cartao, p, aberto, abrir }: { cartao: CartaoDados; p: ModeloCartao['claro']; aberto: boolean; abrir: () => void }) {
    const form = useForm<{ name: string; phone: string; email: string; message: string; consent: boolean; site: string }>({
        name: '',
        phone: '',
        email: '',
        message: '',
        consent: false,
        site: '',
    });
    const campo = 'w-full rounded-xl px-3.5 py-3 text-[15px] outline-none';
    const estilo = { background: p.icone_fundo, color: p.texto, border: `1px solid ${p.borda}` };
    const primeiro = cartao.name.split(' ')[0];

    if (!aberto) {
        return (
            <button
                type="button"
                onClick={abrir}
                className="lk-botao mt-5 w-full rounded-2xl p-4 text-[15px] font-semibold"
                style={{ background: p.cartao, border: `1px solid ${p.borda}`, color: p.texto }}
            >
                Deixe seu contato para {primeiro}
            </button>
        );
    }
    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                form.post(`/c/${cartao.slug}/contato`, { preserveScroll: true });
            }}
            className="mt-5 space-y-3 rounded-2xl p-4"
            style={{ background: p.cartao, border: `1px solid ${p.borda}` }}
        >
            <p className="font-semibold">Deixe seu contato</p>
            <p className="-mt-2 text-sm" style={{ color: p.suave }}>
                {primeiro} recebe seus dados e fala com você.
            </p>
            <input
                className={campo}
                style={estilo}
                placeholder="Seu nome"
                value={form.data.name}
                onChange={(e) => form.setData('name', e.target.value)}
                maxLength={100}
            />
            {form.errors.name && <p className="text-sm text-red-500">{form.errors.name}</p>}
            <input
                className={campo}
                style={estilo}
                placeholder="WhatsApp ou telefone"
                inputMode="tel"
                value={form.data.phone}
                onChange={(e) => form.setData('phone', e.target.value)}
                maxLength={30}
            />
            {form.errors.phone && <p className="text-sm text-red-500">{form.errors.phone}</p>}
            <input
                className={campo}
                style={estilo}
                placeholder="E-mail (opcional)"
                type="email"
                value={form.data.email}
                onChange={(e) => form.setData('email', e.target.value)}
                maxLength={150}
            />
            {form.errors.email && <p className="text-sm text-red-500">{form.errors.email}</p>}
            <textarea
                className={campo}
                style={estilo}
                placeholder="Mensagem (opcional)"
                rows={2}
                value={form.data.message}
                onChange={(e) => form.setData('message', e.target.value)}
                maxLength={500}
            />
            <input
                type="text"
                name="site"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                value={form.data.site}
                onChange={(e) => form.setData('site', e.target.value)}
                aria-hidden="true"
            />
            <label className="flex items-start gap-2 text-sm" style={{ color: p.suave }}>
                <input
                    type="checkbox"
                    className="mt-0.5 size-4"
                    checked={form.data.consent}
                    onChange={(e) => form.setData('consent', e.target.checked)}
                />
                Autorizo enviar meus dados para {cartao.name} entrar em contato.
            </label>
            {form.errors.consent && <p className="text-sm text-red-500">{form.errors.consent}</p>}
            <button
                type="submit"
                disabled={form.processing}
                className="w-full rounded-xl py-3 font-semibold disabled:opacity-60"
                style={{ background: p.destaque, color: p.destaque_texto }}
            >
                Enviar contato
            </button>
        </form>
    );
}
