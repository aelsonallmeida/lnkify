import { Button } from '@/components/ui/button';
import { Head, Link, router } from '@inertiajs/react';
import { Ban } from 'lucide-react';

export default function Suspensa({ organizacao }: { organizacao: { id: number; name: string } }) {
    return (
        <div className="bg-background flex min-h-svh items-center justify-center p-6">
            <Head title="Organização suspensa" />
            <div className="surface max-w-md p-8 text-center">
                <span className="bg-destructive/10 text-destructive mx-auto flex size-12 items-center justify-center rounded-2xl">
                    <Ban className="size-6" />
                </span>
                <h1 className="mt-4 text-xl font-semibold">“{organizacao.name}” está suspensa</h1>
                <p className="text-muted-foreground mt-2 text-sm">
                    O acesso foi pausado pela administração da plataforma. Fale com o suporte ou troque para outra organização.
                </p>
                <div className="mt-6 flex justify-center gap-2">
                    <Button variant="secondary" onClick={() => router.post(route('logout'))}>
                        Sair
                    </Button>
                    <Button asChild>
                        <Link href={route('organizations.create')}>Nova organização</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
