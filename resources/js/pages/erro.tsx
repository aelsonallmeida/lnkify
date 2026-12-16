import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { Head, Link } from '@inertiajs/react';

const TEXTOS: Record<number, [string, string]> = {
    403: ['Acesso negado', 'Você não tem permissão para ver esta página.'],
    404: ['Página não encontrada', 'O endereço pode ter mudado ou não existe mais.'],
    419: ['Sessão expirada', 'A página ficou aberta por muito tempo. Recarregue e tente de novo.'],
    429: ['Muitas tentativas', 'Aguarde um pouco antes de tentar novamente.'],
    500: ['Algo deu errado', 'Já registramos o problema. Tente novamente em instantes.'],
    503: ['Em manutenção', 'Voltamos em instantes.'],
};

export default function Erro({ status, mensagem }: { status: number; mensagem?: string | null }) {
    const [titulo, texto] = TEXTOS[status] ?? TEXTOS[500];
    return (
        <div className="bg-background flex min-h-svh items-center justify-center p-6">
            <Head title={titulo} />
            <div className="max-w-md text-center">
                <AppLogoIcon className="mx-auto size-10" />
                <p className="text-brand mt-8 text-6xl font-bold tracking-tight">{status}</p>
                <h1 className="mt-3 text-xl font-semibold">{titulo}</h1>
                <p className="text-muted-foreground mt-2 text-sm">{mensagem || texto}</p>
                <Button asChild className="mt-6">
                    <Link href={route('home')}>Voltar ao início</Link>
                </Button>
            </div>
        </div>
    );
}
