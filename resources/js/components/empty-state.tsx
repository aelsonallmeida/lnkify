import { cn } from '@/lib/utils';
import { type LucideIcon } from 'lucide-react';

export function EmptyState({
    icon: Icon,
    titulo,
    texto,
    children,
    className,
}: {
    icon: LucideIcon;
    titulo: string;
    texto?: string;
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center', className)}>
            <div className="bg-accent text-accent-foreground mb-4 flex size-12 items-center justify-center rounded-2xl">
                <Icon className="size-6" />
            </div>
            <h3 className="text-base font-semibold">{titulo}</h3>
            {texto && <p className="text-muted-foreground mt-1 max-w-sm text-sm leading-relaxed">{texto}</p>}
            {children && <div className="mt-5">{children}</div>}
        </div>
    );
}
