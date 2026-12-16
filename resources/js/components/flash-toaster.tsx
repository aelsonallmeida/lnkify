import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { CircleCheck, TriangleAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';

type Aviso = { id: number; tipo: 'sucesso' | 'erro'; texto: string };

/** Mostra as mensagens de sucesso/erro enviadas pelo servidor (feedback de todas as ações). */
export function FlashToaster() {
    const { flash } = usePage<SharedData>().props;
    const [avisos, setAvisos] = useState<Aviso[]>([]);

    useEffect(() => {
        const novos: Aviso[] = [];
        if (flash?.sucesso) novos.push({ id: Date.now(), tipo: 'sucesso', texto: flash.sucesso });
        if (flash?.erro) novos.push({ id: Date.now() + 1, tipo: 'erro', texto: flash.erro });
        if (!novos.length) return;
        setAvisos((a) => [...a, ...novos]);
        const t = setTimeout(() => setAvisos((a) => a.filter((x) => !novos.includes(x))), 6000);
        return () => clearTimeout(t);
    }, [flash]);

    return (
        <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(420px,calc(100vw-2rem))] flex-col gap-2">
            {avisos.map((a) => (
                <div
                    key={a.id}
                    role={a.tipo === 'erro' ? 'alert' : 'status'}
                    className="surface animate-in slide-in-from-bottom-2 fade-in pointer-events-auto flex items-start gap-3 p-4 text-sm"
                >
                    {a.tipo === 'sucesso' ? (
                        <CircleCheck className="text-success mt-0.5 size-5 shrink-0" />
                    ) : (
                        <TriangleAlert className="text-destructive mt-0.5 size-5 shrink-0" />
                    )}
                    <p className="flex-1 leading-relaxed">{a.texto}</p>
                    <button
                        type="button"
                        aria-label="Fechar aviso"
                        className="text-muted-foreground hover:text-foreground"
                        onClick={() => setAvisos((x) => x.filter((y) => y.id !== a.id))}
                    >
                        <X className="size-4" />
                    </button>
                </div>
            ))}
        </div>
    );
}
