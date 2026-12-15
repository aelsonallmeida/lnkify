import { cn } from '@/lib/utils';

/** Logotipo em texto: "LNK" na cor do texto + "IFY" no gradiente da marca. */
export default function AppWordmark({ className }: { className?: string }) {
    return (
        <span className={cn('font-extrabold tracking-tight', className)} aria-label="LNKIFY">
            LNK<span className="text-brand">IFY</span>
        </span>
    );
}
