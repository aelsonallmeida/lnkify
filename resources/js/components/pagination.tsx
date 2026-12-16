import { cn } from '@/lib/utils';
import { type Paginado } from '@/types';
import { Link } from '@inertiajs/react';

export function Pagination<T>({ p }: { p: Paginado<T> }) {
    if (p.last_page <= 1) return null;
    return (
        <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm">
            <p className="text-muted-foreground">
                {p.from}–{p.to} de {p.total}
            </p>
            <div className="flex flex-wrap gap-1">
                {p.links.map((l, i) => (
                    <Link
                        key={i}
                        href={l.url ?? '#'}
                        preserveScroll
                        aria-current={l.active ? 'page' : undefined}
                        className={cn(
                            'min-w-9 rounded-lg border px-3 py-1.5 text-center',
                            l.active ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-accent',
                            !l.url && 'pointer-events-none opacity-40',
                        )}
                        dangerouslySetInnerHTML={{ __html: l.label }}
                    />
                ))}
            </div>
        </nav>
    );
}
