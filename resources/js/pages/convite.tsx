import AppLogoIcon from '@/components/app-logo-icon';
import { FlashToaster } from '@/components/flash-toaster';
import { Button } from '@/components/ui/button';
import { dataHora } from '@/lib/formatar';
import { type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { MailX, UserPlus } from 'lucide-react';

interface Props {
    token: string;
    convite: { organizacao: string; papel: string; email: string; por: string | null; expira: string } | null;
    emailConfere: boolean | null;
    existeConta: boolean;
}

export default function Convite({ token, convite, emailConfere, existeConta }: Props) {
    const { auth } = usePage<SharedData>().props;
    return (
        <div className="bg-background relative flex min-h-svh items-center justify-center overflow-hidden p-6">
            <Head title="Convite" />
            <div className="bg-brand pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full opacity-15 blur-3xl" />
            <div className="surface relative w-full max-w-md p-8 text-center">
                <AppLogoIcon className="mx-auto size-11" />
                {!convite ? (
                    <>
                        <MailX className="text-muted-foreground mx-auto mt-6 size-8" />
                        <h1 className="mt-3 text-xl font-semibold">Convite inválido ou expirado</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Peça a quem convidou você para enviar um novo convite.</p>
                        <Button asChild className="mt-6">
                            <Link href={route('home')}>Ir para o início</Link>
                        </Button>
                    </>
                ) : (
                    <>
                        <span className="bg-accent text-accent-foreground mx-auto mt-6 flex size-12 items-center justify-center rounded-2xl">
                            <UserPlus className="size-6" />
                        </span>
                        <h1 className="mt-4 text-xl font-semibold">Você foi convidado para {convite.organizacao}</h1>
                        <p className="text-muted-foreground mt-2 text-sm">
                            {convite.por ? `${convite.por} convidou` : 'Convite para'} <b className="text-foreground">{convite.email}</b> como{' '}
                            <b className="text-foreground">{convite.papel}</b>. Válido até {dataHora(convite.expira)}.
                        </p>
                        <div className="mt-6 flex flex-col gap-2">
                            {!auth.user ? (
                                <>
                                    <Button asChild>
                                        <Link href={route(existeConta ? 'login' : 'register')}>
                                            {existeConta ? 'Entrar para aceitar' : 'Criar conta para aceitar'}
                                        </Link>
                                    </Button>
                                    <p className="text-muted-foreground text-xs">
                                        Depois de {existeConta ? 'entrar' : 'criar a conta'}, abra de novo o link do e-mail.
                                    </p>
                                </>
                            ) : emailConfere ? (
                                <Button onClick={() => router.post(route('invitations.accept', token))}>Aceitar e entrar na equipe</Button>
                            ) : (
                                <>
                                    <p className="text-destructive text-sm">
                                        Você está conectado como {auth.user.email}. Este convite é para {convite.email}.
                                    </p>
                                    <Button variant="secondary" onClick={() => router.post(route('logout'))}>
                                        Sair e entrar com a outra conta
                                    </Button>
                                </>
                            )}
                        </div>
                    </>
                )}
            </div>
            <FlashToaster />
        </div>
    );
}
