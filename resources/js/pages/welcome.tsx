import AppLogoIcon from '@/components/app-logo-icon';
import AppWordmark from '@/components/app-wordmark';
import { Button } from '@/components/ui/button';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    BarChart3,
    ChevronRight,
    CloudUpload,
    Gem,
    Globe,
    Headset,
    Instagram,
    Link2,
    Linkedin,
    Mail,
    MessageCircle,
    QrCode,
    Rocket,
    ShieldCheck,
    Star,
    Youtube,
    Zap,
} from 'lucide-react';

const recursos = [
    { icone: Rocket, titulo: 'Crie sua página profissional' },
    { icone: Link2, titulo: 'Compartilhe seus links' },
    { icone: BarChart3, titulo: 'Acompanhe suas visitas' },
    { icone: QrCode, titulo: 'Seu QR Code personalizado' },
    { icone: Gem, titulo: 'Destaque sua marca' },
];

const garantias = [
    { icone: ShieldCheck, titulo: 'Seguro e confiável' },
    { icone: Zap, titulo: 'Rápido e fácil' },
    { icone: CloudUpload, titulo: 'Acesso em qualquer lugar' },
    { icone: Headset, titulo: 'Suporte especializado' },
];

const botoesDemo = [
    { icone: Globe, texto: 'Meu Site Profissional', cor: 'text-sky-300' },
    { icone: MessageCircle, texto: 'Fale Comigo no WhatsApp', cor: 'text-emerald-400' },
    { icone: Instagram, texto: 'Me Siga no Instagram', cor: 'text-pink-400' },
    { icone: Youtube, texto: 'Meu Canal no YouTube', cor: 'text-red-400' },
    { icone: Star, texto: 'Meus Serviços', cor: 'text-amber-300' },
];

/** Entrada da marca. O site institucional completo é a Fase 2. Sempre no tema escuro, como a identidade. */
export default function Welcome() {
    return (
        <div className="dark">
            <div className="bg-background text-foreground relative flex min-h-svh flex-col overflow-hidden">
                <Head title="Sua identidade digital em um só lugar" />
                {/* luzes de fundo da marca */}
                <div className="pointer-events-none absolute -top-40 -left-40 size-[620px] rounded-full bg-[#2E7BFF] opacity-25 blur-[120px]" />
                <div className="pointer-events-none absolute top-1/3 -right-40 size-[560px] rounded-full bg-[#8B5CF6] opacity-25 blur-[120px]" />

                <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between p-6">
                    <Link href={route('home')} className="flex items-center gap-2.5" aria-label="LNKIFY">
                        <AppLogoIcon className="size-9" />
                        <AppWordmark className="text-xl" />
                    </Link>
                    <nav className="flex gap-2">
                        <Button variant="ghost" asChild>
                            <Link href={route('login')}>Entrar</Link>
                        </Button>
                        <Button asChild>
                            <Link href={route('register')}>Criar conta</Link>
                        </Button>
                    </nav>
                </header>

                <main className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-14 px-6 pt-6 pb-12 lg:grid-cols-[1.2fr_1fr]">
                    <section className="text-center lg:text-left">
                        <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight md:text-6xl">
                            Sua identidade digital
                            <br />
                            <span className="text-brand font-bold italic">em um só lugar.</span>
                        </h1>
                        <div className="bg-brand mx-auto mt-5 h-1 w-48 rounded-full opacity-80 lg:mx-0" />
                        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-lg lg:mx-0">
                            Conecte. Apresente. Cresça. Página de links, mini site, cartão digital, formulários e vendas — com a sua marca, no seu
                            endereço.
                        </p>

                        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                            {recursos.map(({ icone: Icone, titulo }) => (
                                <li key={titulo} className="flex items-center gap-3 text-left">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#4F7BFF]/50 bg-[#1a2470]/40 shadow-[0_0_18px_-6px_rgba(99,102,241,.8)]">
                                        <Icone className="size-5 text-[#7DD3FC]" strokeWidth={1.75} />
                                    </span>
                                    <span className="text-foreground/90 font-medium">{titulo}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-9 flex justify-center gap-3 lg:justify-start">
                            <Button size="lg" className="bg-brand glow rounded-full px-7 text-base font-semibold text-white hover:opacity-90" asChild>
                                <Link href={route('register')}>
                                    Comece agora! <ArrowRight className="size-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" className="rounded-full" asChild>
                                <Link href={route('login')}>Já tenho conta</Link>
                            </Button>
                        </div>
                    </section>

                    {/* celular de demonstração */}
                    <section aria-hidden="true" className="mx-auto w-full max-w-[310px]">
                        <div className="rounded-[2.6rem] border border-white/15 bg-gradient-to-b from-[#1b2257] to-[#0a0e2a] p-3 shadow-[0_30px_80px_-20px_rgba(76,92,255,.55)]">
                            <div className="relative overflow-hidden rounded-[2.1rem] bg-gradient-to-b from-[#121845] via-[#0b1030] to-[#1a0f45] px-5 pt-10 pb-6">
                                <div className="absolute top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-black/80" />
                                <div className="flex flex-col items-center">
                                    <AppLogoIcon className="size-12" />
                                    <AppWordmark className="mt-1 text-xl" />
                                    <p className="mt-1 text-[11px] text-white/75">Conecte. Apresente. Cresça.</p>
                                    <div className="relative mt-4">
                                        <div className="bg-brand flex size-16 items-center justify-center rounded-full p-[2px]">
                                            <div className="flex size-full items-center justify-center rounded-full bg-[#141a4a] text-lg font-semibold text-white">
                                                SN
                                            </div>
                                        </div>
                                        <BadgeCheck className="absolute -right-1 -bottom-1 size-5 fill-[#2F7BFF] text-white" />
                                    </div>
                                    <p className="mt-2 text-sm font-semibold text-white">Seu Nome</p>
                                    <p className="text-[11px] text-white/70">Sua profissão</p>
                                </div>
                                <div className="mt-4 space-y-2">
                                    {botoesDemo.map(({ icone: Icone, texto, cor }) => (
                                        <div
                                            key={texto}
                                            className="flex items-center gap-3 rounded-xl border border-[#4F7BFF]/35 bg-[#1a2470]/55 px-3 py-2 text-[12px] text-white/90"
                                        >
                                            <Icone className={`size-4 ${cor}`} />
                                            <span className="flex-1">{texto}</span>
                                            <ChevronRight className="size-3.5 text-white/60" />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 flex justify-center gap-4 text-white/70">
                                    <Instagram className="size-4" />
                                    <Linkedin className="size-4" />
                                    <Mail className="size-4" />
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <section className="relative mx-auto w-full max-w-5xl px-6 pb-8">
                    <ul className="grid grid-cols-2 gap-6 border-t border-white/10 pt-8 md:grid-cols-4">
                        {garantias.map(({ icone: Icone, titulo }) => (
                            <li key={titulo} className="flex flex-col items-center gap-2 text-center text-sm text-white/85">
                                <Icone className="size-7 text-white/90" strokeWidth={1.5} />
                                {titulo}
                            </li>
                        ))}
                    </ul>
                </section>

                <footer className="relative pb-8 text-center">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#4F7BFF]/50 px-5 py-2 text-xs font-semibold tracking-[0.2em] text-white/90">
                        <Globe className="size-4" /> LNKIFY.APP
                    </span>
                </footer>
            </div>
        </div>
    );
}
