import { PageHeader } from '@/components/page-header';
import { ModalUpgrade } from '@/components/planos/modal-upgrade';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { PlanoInfo, SituacaoPlano } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Baby,
    Book,
    Briefcase,
    Cake,
    CalendarDays,
    Camera,
    Car,
    Church,
    Coffee,
    Crown,
    Dog,
    Download,
    Dumbbell,
    Film,
    Flower2,
    Gem,
    Gift,
    GraduationCap,
    Heart,
    Info,
    Laptop,
    Leaf,
    Lightbulb,
    Lock,
    type LucideIcon,
    Mail,
    MapPin,
    Megaphone,
    MessageCircle,
    Mic,
    Music,
    Newspaper,
    Palette,
    PartyPopper,
    Phone,
    Pizza,
    Plane,
    Rocket,
    Scissors,
    Shirt,
    ShoppingBag,
    ShoppingCart,
    Smile,
    Sparkles,
    Star,
    Stethoscope,
    Sun,
    Tag,
    Trophy,
    Users,
    UtensilsCrossed,
    Video,
    Wallet,
    Wine,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

/* ---------- ícones ---------- */
const ICONES: { chave: string; nome: string; icone: LucideIcon; grupo: string }[] = [
    { chave: 'heart', nome: 'Amor', icone: Heart, grupo: 'Pessoal' },
    { chave: 'star', nome: 'Favoritos', icone: Star, grupo: 'Pessoal' },
    { chave: 'smile', nome: 'Sobre mim', icone: Smile, grupo: 'Pessoal' },
    { chave: 'camera', nome: 'Fotos', icone: Camera, grupo: 'Pessoal' },
    { chave: 'plane', nome: 'Viagens', icone: Plane, grupo: 'Pessoal' },
    { chave: 'music', nome: 'Música', icone: Music, grupo: 'Pessoal' },
    { chave: 'coffee', nome: 'Café', icone: Coffee, grupo: 'Pessoal' },
    { chave: 'dog', nome: 'Pet', icone: Dog, grupo: 'Pessoal' },
    { chave: 'baby', nome: 'Família', icone: Baby, grupo: 'Pessoal' },
    { chave: 'church', nome: 'Fé', icone: Church, grupo: 'Pessoal' },
    { chave: 'party', nome: 'Festa', icone: PartyPopper, grupo: 'Pessoal' },
    { chave: 'sun', nome: 'Dia a dia', icone: Sun, grupo: 'Pessoal' },
    { chave: 'bag', nome: 'Loja', icone: ShoppingBag, grupo: 'Negócio' },
    { chave: 'cart', nome: 'Pedidos', icone: ShoppingCart, grupo: 'Negócio' },
    { chave: 'tag', nome: 'Preços', icone: Tag, grupo: 'Negócio' },
    { chave: 'gift', nome: 'Promoções', icone: Gift, grupo: 'Negócio' },
    { chave: 'wallet', nome: 'Pagamento', icone: Wallet, grupo: 'Negócio' },
    { chave: 'calendar', nome: 'Agenda', icone: CalendarDays, grupo: 'Negócio' },
    { chave: 'map', nome: 'Endereço', icone: MapPin, grupo: 'Negócio' },
    { chave: 'phone', nome: 'Contato', icone: Phone, grupo: 'Negócio' },
    { chave: 'chat', nome: 'Depoimentos', icone: MessageCircle, grupo: 'Negócio' },
    { chave: 'mail', nome: 'E-mail', icone: Mail, grupo: 'Negócio' },
    { chave: 'info', nome: 'Informações', icone: Info, grupo: 'Negócio' },
    { chave: 'megaphone', nome: 'Novidades', icone: Megaphone, grupo: 'Negócio' },
    { chave: 'users', nome: 'Equipe', icone: Users, grupo: 'Negócio' },
    { chave: 'briefcase', nome: 'Serviços', icone: Briefcase, grupo: 'Negócio' },
    { chave: 'trophy', nome: 'Resultados', icone: Trophy, grupo: 'Negócio' },
    { chave: 'rocket', nome: 'Lançamentos', icone: Rocket, grupo: 'Negócio' },
    { chave: 'idea', nome: 'Dicas', icone: Lightbulb, grupo: 'Conteúdo' },
    { chave: 'video', nome: 'Vídeos', icone: Video, grupo: 'Conteúdo' },
    { chave: 'film', nome: 'Bastidores', icone: Film, grupo: 'Conteúdo' },
    { chave: 'mic', nome: 'Podcast', icone: Mic, grupo: 'Conteúdo' },
    { chave: 'book', nome: 'Leituras', icone: Book, grupo: 'Conteúdo' },
    { chave: 'news', nome: 'Notícias', icone: Newspaper, grupo: 'Conteúdo' },
    { chave: 'course', nome: 'Cursos', icone: GraduationCap, grupo: 'Conteúdo' },
    { chave: 'sparkles', nome: 'Destaques', icone: Sparkles, grupo: 'Conteúdo' },
    { chave: 'food', nome: 'Cardápio', icone: UtensilsCrossed, grupo: 'Segmentos' },
    { chave: 'pizza', nome: 'Pizza', icone: Pizza, grupo: 'Segmentos' },
    { chave: 'cake', nome: 'Doces', icone: Cake, grupo: 'Segmentos' },
    { chave: 'wine', nome: 'Bebidas', icone: Wine, grupo: 'Segmentos' },
    { chave: 'gym', nome: 'Treinos', icone: Dumbbell, grupo: 'Segmentos' },
    { chave: 'health', nome: 'Saúde', icone: Stethoscope, grupo: 'Segmentos' },
    { chave: 'beauty', nome: 'Beleza', icone: Scissors, grupo: 'Segmentos' },
    { chave: 'fashion', nome: 'Moda', icone: Shirt, grupo: 'Segmentos' },
    { chave: 'jewel', nome: 'Joias', icone: Gem, grupo: 'Segmentos' },
    { chave: 'flower', nome: 'Flores', icone: Flower2, grupo: 'Segmentos' },
    { chave: 'nature', nome: 'Natural', icone: Leaf, grupo: 'Segmentos' },
    { chave: 'art', nome: 'Arte', icone: Palette, grupo: 'Segmentos' },
    { chave: 'tech', nome: 'Tecnologia', icone: Laptop, grupo: 'Segmentos' },
    { chave: 'car', nome: 'Automóveis', icone: Car, grupo: 'Segmentos' },
];

/* ---------- estilos ---------- */
interface Estilo {
    chave: string;
    nome: string;
    pro: boolean;
    fundo: string[]; // 1 cor = sólido; 2+ = gradiente diagonal
    icone: string;
    texto: string;
    brilho?: string;
    anel?: string;
    serif?: boolean;
}

const ESTILOS: Estilo[] = [
    { chave: 'marca', nome: 'Lnkify', pro: false, fundo: ['#22D3EE', '#2F7BFF', '#8B5CF6'], icone: '#ffffff', texto: '#ffffff' },
    { chave: 'branco', nome: 'Clean', pro: false, fundo: ['#ffffff'], icone: '#111827', texto: '#111827', anel: '#e5e7eb' },
    { chave: 'preto', nome: 'Noite', pro: false, fundo: ['#0b0b0f'], icone: '#ffffff', texto: '#ffffff' },
    { chave: 'rosa', nome: 'Pastel', pro: false, fundo: ['#fce7f3'], icone: '#9d174d', texto: '#9d174d' },
    {
        chave: 'ouro',
        nome: 'Ouro',
        pro: true,
        fundo: ['#1a1408', '#0a0906'],
        icone: '#e9c766',
        texto: '#e9c766',
        brilho: 'rgba(233,199,102,.55)',
        anel: '#d4af37',
        serif: true,
    },
    { chave: 'neon', nome: 'Neon', pro: true, fundo: ['#0a0220', '#05010f'], icone: '#67f4ff', texto: '#67f4ff', brilho: '#22d3ee', anel: '#ff2bd6' },
    {
        chave: 'aurora',
        nome: 'Aurora',
        pro: true,
        fundo: ['#0ea5e9', '#6366f1', '#c026d3'],
        icone: '#ffffff',
        texto: '#ffffff',
        brilho: 'rgba(255,255,255,.6)',
    },
    { chave: 'sol', nome: 'Pôr do sol', pro: true, fundo: ['#fb923c', '#f43f5e', '#8b5cf6'], icone: '#ffffff', texto: '#ffffff' },
    { chave: 'areia', nome: 'Areia', pro: true, fundo: ['#f3ebe0', '#e7d8c3'], icone: '#7a5c3e', texto: '#7a5c3e', anel: '#c9ae8c', serif: true },
    { chave: 'salvia', nome: 'Sálvia', pro: true, fundo: ['#dfe8dc', '#c5d4bf'], icone: '#3f5a3a', texto: '#3f5a3a' },
    { chave: 'oceano', nome: 'Oceano', pro: true, fundo: ['#0c4a6e', '#0284c7'], icone: '#e0f2fe', texto: '#e0f2fe' },
    { chave: 'vinho', nome: 'Vinho', pro: true, fundo: ['#4c0519', '#881337'], icone: '#fecdd3', texto: '#fecdd3', serif: true },
];

const TAM = 1080;

function cssFundo(e: Estilo) {
    return e.fundo.length === 1 ? e.fundo[0] : `linear-gradient(135deg, ${e.fundo.join(', ')})`;
}

/** Desenha a figurinha num canvas 1080×1080 e devolve o PNG. */
async function gerarPng(estilo: Estilo, svg: SVGSVGElement, texto: string): Promise<Blob> {
    const c = document.createElement('canvas');
    c.width = TAM;
    c.height = TAM;
    const ctx = c.getContext('2d')!;
    if (estilo.fundo.length === 1) {
        ctx.fillStyle = estilo.fundo[0];
    } else {
        const g = ctx.createLinearGradient(0, 0, TAM, TAM);
        estilo.fundo.forEach((cor, i) => g.addColorStop(i / (estilo.fundo.length - 1), cor));
        ctx.fillStyle = g;
    }
    ctx.fillRect(0, 0, TAM, TAM);
    if (estilo.anel) {
        ctx.strokeStyle = estilo.anel;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(TAM / 2, TAM / 2, TAM / 2 - 70, 0, Math.PI * 2);
        ctx.stroke();
    }

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('width', '420');
    clone.setAttribute('height', '420');
    clone.setAttribute('stroke', estilo.icone);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const img = new Image();
    await new Promise<void>((ok, erro) => {
        img.onload = () => ok();
        img.onerror = () => erro(new Error('Falha ao desenhar o ícone'));
        img.src = url;
    });
    const y = texto ? TAM / 2 - 300 : TAM / 2 - 210;
    if (estilo.brilho) {
        ctx.shadowColor = estilo.brilho;
        ctx.shadowBlur = 60;
    }
    ctx.drawImage(img, TAM / 2 - 210, y, 420, 420);
    ctx.shadowBlur = 0;
    URL.revokeObjectURL(url);

    if (texto) {
        ctx.fillStyle = estilo.texto;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `${estilo.serif ? '600' : '700'} 96px ${estilo.serif ? 'Georgia, serif' : 'Inter, system-ui, sans-serif'}`;
        if (estilo.brilho) {
            ctx.shadowColor = estilo.brilho;
            ctx.shadowBlur = 30;
        }
        ctx.fillText(texto.toUpperCase(), TAM / 2, TAM / 2 + 250, TAM - 220);
    }
    return new Promise((ok) => c.toBlob((b) => ok(b!), 'image/png'));
}

function Figurinha({ estilo, icone: I, texto, tamanho = 'g' }: { estilo: Estilo; icone: LucideIcon; texto?: string; tamanho?: 'g' | 'p' }) {
    const g = tamanho === 'g';
    return (
        <div
            className={cn('relative flex flex-col items-center justify-center overflow-hidden rounded-full', g ? 'size-64 gap-3' : 'size-16 gap-0.5')}
            style={{ background: cssFundo(estilo) }}
        >
            {estilo.anel && <div className="absolute rounded-full" style={{ inset: g ? 16 : 4, border: `${g ? 3 : 1.5}px solid ${estilo.anel}` }} />}
            <I
                className={g ? 'size-24' : 'size-6'}
                style={{ color: estilo.icone, filter: estilo.brilho ? `drop-shadow(0 0 ${g ? 14 : 4}px ${estilo.brilho})` : undefined }}
                strokeWidth={1.6}
            />
            {texto && g && (
                <span
                    className="max-w-[75%] truncate text-xl font-bold tracking-wide uppercase"
                    style={{
                        color: estilo.texto,
                        fontFamily: estilo.serif ? 'Georgia, serif' : undefined,
                        textShadow: estilo.brilho ? `0 0 12px ${estilo.brilho}` : undefined,
                    }}
                >
                    {texto}
                </span>
            )}
        </div>
    );
}

export default function Figurinhas({
    liberadoPro,
    planos,
    plano,
    pagamentoDisponivel,
    podePagar,
}: {
    liberadoPro: boolean;
    planos: PlanoInfo[];
    plano: SituacaoPlano;
    pagamentoDisponivel: boolean;
    podePagar: boolean;
}) {
    const [estiloChave, setEstiloChave] = useState('marca');
    const [iconeChave, setIconeChave] = useState('heart');
    const [texto, setTexto] = useState('');
    const [busca, setBusca] = useState('');
    const [upgrade, setUpgrade] = useState(false);
    const [baixando, setBaixando] = useState(false);
    const svgRef = useRef<HTMLDivElement>(null);

    const estilo = ESTILOS.find((e) => e.chave === estiloChave)!;
    const icone = ICONES.find((i) => i.chave === iconeChave)!;
    const filtrados = useMemo(() => ICONES.filter((i) => i.nome.toLowerCase().includes(busca.toLowerCase())), [busca]);
    const grupos = [...new Set(filtrados.map((i) => i.grupo))];

    useEffect(() => setTexto(''), [iconeChave]);

    const baixar = async () => {
        if (estilo.pro && !liberadoPro) {
            setUpgrade(true);
            return;
        }
        const svg = svgRef.current?.querySelector('svg');
        if (!svg) return;
        setBaixando(true);
        try {
            const png = await gerarPng(estilo, svg, texto.trim());
            const a = document.createElement('a');
            a.href = URL.createObjectURL(png);
            a.download = `destaque-${icone.chave}-${estilo.chave}.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } finally {
            setBaixando(false);
        }
    };

    const vizinhos = ['star', 'bag', 'calendar', 'chat', 'map'].filter((k) => k !== iconeChave).slice(0, 3);

    return (
        <AppLayout breadcrumbs={[{ title: 'Figurinhas', href: route('studio.stickers') }]}>
            <Head title="Figurinhas para destaques" />
            <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
                <PageHeader
                    titulo="Figurinhas para destaques"
                    descricao="Capas para os destaques do Instagram, no estilo da sua página. Escolha, personalize e baixe em alta (1080×1080)."
                />

                <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="space-y-6">
                        <section className="surface p-5 md:p-6">
                            <div className="flex items-center justify-between">
                                <h2 className="font-semibold">Estilo</h2>
                                {!liberadoPro && (
                                    <span className="text-muted-foreground text-xs">Teste todos. Os Pro são baixados nos planos pagos.</span>
                                )}
                            </div>
                            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 xl:grid-cols-6">
                                {ESTILOS.map((e) => (
                                    <button
                                        key={e.chave}
                                        type="button"
                                        onClick={() => setEstiloChave(e.chave)}
                                        className={cn(
                                            'flex flex-col items-center gap-2 rounded-xl border p-3 transition',
                                            estiloChave === e.chave ? 'border-primary ring-primary/30 ring-2' : 'hover:border-primary/40',
                                        )}
                                    >
                                        <span className="relative">
                                            <Figurinha estilo={e} icone={icone.icone} tamanho="p" />
                                            {e.pro && (
                                                <span className="bg-brand absolute -top-1 -right-2 flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white">
                                                    {liberadoPro ? <Crown className="size-2.5" /> : <Lock className="size-2.5" />} PRO
                                                </span>
                                            )}
                                        </span>
                                        <span className="text-xs font-medium">{e.nome}</span>
                                    </button>
                                ))}
                            </div>
                        </section>

                        <section className="surface p-5 md:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h2 className="font-semibold">Ícone</h2>
                                <Input
                                    placeholder="Buscar: agenda, loja, café…"
                                    value={busca}
                                    onChange={(e) => setBusca(e.target.value)}
                                    className="sm:max-w-64"
                                />
                            </div>
                            {grupos.map((g) => (
                                <div key={g} className="mt-5">
                                    <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">{g}</p>
                                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-8">
                                        {filtrados
                                            .filter((i) => i.grupo === g)
                                            .map(({ chave, nome, icone: I }) => (
                                                <button
                                                    key={chave}
                                                    type="button"
                                                    onClick={() => setIconeChave(chave)}
                                                    className={cn(
                                                        'flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-[11px] transition',
                                                        iconeChave === chave ? 'border-primary bg-accent' : 'hover:bg-muted',
                                                    )}
                                                >
                                                    <I className="size-5" /> <span className="truncate">{nome}</span>
                                                </button>
                                            ))}
                                    </div>
                                </div>
                            ))}
                        </section>
                    </div>

                    <aside>
                        <div className="surface sticky top-20 space-y-5 p-6">
                            <div className="flex justify-center">
                                <Figurinha estilo={estilo} icone={icone.icone} texto={texto.trim()} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="texto">Texto (opcional)</Label>
                                <Input id="texto" value={texto} maxLength={12} placeholder={icone.nome} onChange={(e) => setTexto(e.target.value)} />
                            </div>
                            <Button className="bg-brand w-full border-0 text-white" size="lg" onClick={baixar} disabled={baixando}>
                                {estilo.pro && !liberadoPro ? <Lock className="size-4" /> : <Download className="size-4" />} Baixar PNG
                            </Button>
                            <div>
                                <p className="text-muted-foreground mb-3 text-xs font-medium">Como fica no seu perfil</p>
                                <div className="flex justify-between gap-1">
                                    {[iconeChave, ...vizinhos].map((k, i) => {
                                        const it = ICONES.find((x) => x.chave === k)!;
                                        return (
                                            <div key={k} className="flex flex-col items-center gap-1">
                                                <div className={cn('rounded-full p-[3px]', i === 0 ? 'bg-brand' : 'bg-border')}>
                                                    <div className="bg-background rounded-full p-[2px]">
                                                        <Figurinha estilo={estilo} icone={it.icone} tamanho="p" />
                                                    </div>
                                                </div>
                                                <span className="text-muted-foreground w-16 truncate text-center text-[10px]">
                                                    {i === 0 ? texto || it.nome : it.nome}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <p className="text-muted-foreground text-xs">
                                No Instagram: abra o destaque → Editar destaque → Editar capa → escolha a imagem baixada.
                            </p>
                        </div>
                    </aside>
                </div>

                {/* ícone em alta para o PNG (fica escondido) */}
                <div ref={svgRef} className="hidden" aria-hidden="true">
                    <icone.icone size={420} strokeWidth={1.6} />
                </div>
            </div>
            <ModalUpgrade
                aberto={upgrade}
                fechar={() => setUpgrade(false)}
                planos={planos}
                recomendado="start"
                titulo={`O estilo ${estilo.nome} é Pro`}
                texto={`Você está no plano ${plano.nome}. Assine a partir do Start para baixar todos os estilos — ou escolha um estilo grátis.`}
                podePagar={podePagar}
                pagamentoDisponivel={pagamentoDisponivel}
            />
        </AppLayout>
    );
}
