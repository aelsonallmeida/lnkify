import { cn } from '@/lib/utils';
import { type LucideIcon } from 'lucide-react';

export function StatCard({
    rotulo,
    valor,
    icone: Icon,
    detalhe,
    destaque,
}: {
    rotulo: string;
    valor: React.ReactNode;
    icone: LucideIcon;
    detalhe?: string;
    destaque?: boolean;
}) {
    return (
        <div className={cn('surface relative overflow-hidden p-5', destaque && 'border-primary/30')}>
            {destaque && <div className="bg-brand absolute inset-x-0 top-0 h-0.5" />}
            <div className="flex items-start justify-between gap-3">
                <p className="text-muted-foreground text-sm font-medium">{rotulo}</p>
                <span className="bg-accent text-accent-foreground flex size-9 items-center justify-center rounded-xl">
                    <Icon className="size-[18px]" />
                </span>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{valor}</p>
            {detalhe && <p className="text-muted-foreground mt-1 text-xs">{detalhe}</p>}
        </div>
    );
}
