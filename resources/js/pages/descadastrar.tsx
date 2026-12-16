import AppLogoIcon from '@/components/app-logo-icon';
import AppWordmark from '@/components/app-wordmark';
import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';

/** Página do link "não quero mais receber" dos e-mails de campanha. */
export default function Descadastrar({ email, jaSaiu, acao }: { email: string; jaSaiu: boolean; acao: string }) {
    const { flash } = usePage<SharedData>().props;
    const feito = jaSaiu || !!flash?.sucesso;
    return (
        <div className="bg-muted/40 flex min-h-svh items-center justify-center p-6">
            <Head title="Descadastrar" />
            <div className="surface w-full max-w-md p-8 text-center">
                <div className="flex items-center justify-center gap-2">
                    <AppLogoIcon className="size-9" />
                    <AppWordmark className="text-xl" />
                </div>
                {feito ? (
                    <>
                        <CheckCircle2 className="text-success mx-auto mt-8 size-12" />
                        <h1 className="mt-4 text-xl font-semibold">Pronto, você saiu da lista</h1>
                        <p className="text-muted-foreground mt-2 text-sm">
                            {email} não vai mais receber nossas campanhas. Avisos importantes da sua conta (senha, pagamentos) continuam chegando.
                        </p>
                    </>
                ) : (
                    <>
                        <h1 className="mt-8 text-xl font-semibold">Não quer mais receber novidades?</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Vamos parar de enviar campanhas para {email}.</p>
                        <Button className="mt-6 w-full" onClick={() => router.post(acao)}>
                            Confirmar descadastro
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
