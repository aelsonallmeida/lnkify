import { FONTES } from '@/components/lnkify-page/pagina-tema';
import { cn } from '@/lib/utils';
import type { FonteTema } from '@/types';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

const SUGESTOES = [
    '#ffffff',
    '#f5f5f4',
    '#111827',
    '#0b0b0f',
    '#2f7bff',
    '#8b5cf6',
    '#e11d48',
    '#f97316',
    '#eab308',
    '#16a34a',
    '#0d9488',
    '#b8902f',
];

/** Campo de cor: amostras rápidas, seletor livre e código #hex. Vazio = usa a cor do tema. */
export function CorCampo({
    rotulo,
    valor,
    onChange,
    desabilitado,
}: {
    rotulo: string;
    valor?: string;
    onChange: (v: string | undefined) => void;
    desabilitado?: boolean;
}) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{rotulo}</span>
                {valor && (
                    <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground flex items-center gap-0.5 text-xs"
                        onClick={() => onChange(undefined)}
                        disabled={desabilitado}
                    >
                        <X className="size-3" /> tema
                    </button>
                )}
            </div>
            <div className="flex items-center gap-2">
                <label
                    className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-lg border shadow-sm"
                    style={{ background: valor || 'repeating-conic-gradient(#d4d4d8 0% 25%, #ffffff 0% 50%) 50% / 12px 12px' }}
                    title="Escolher cor"
                >
                    <input
                        type="color"
                        className="absolute inset-0 cursor-pointer opacity-0"
                        value={valor || '#2f7bff'}
                        disabled={desabilitado}
                        onChange={(e) => onChange(e.target.value)}
                    />
                </label>
                <input
                    value={valor ?? ''}
                    placeholder="do tema"
                    maxLength={7}
                    disabled={desabilitado}
                    onChange={(e) => {
                        const v = e.target.value.trim();
                        if (v === '') onChange(undefined);
                        else if (/^#[0-9a-f]{0,6}$/i.test(v)) onChange(v.length === 7 ? v.toLowerCase() : v);
                    }}
                    className="border-input bg-background h-9 w-24 rounded-md border px-2 font-mono text-xs"
                />
                <div className="flex flex-wrap gap-1">
                    {SUGESTOES.slice(0, 6).map((c) => (
                        <button
                            key={c}
                            type="button"
                            disabled={desabilitado}
                            onClick={() => onChange(c)}
                            className="size-5 rounded-full border"
                            style={{ background: c }}
                            aria-label={c}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

/** Grupo de opções em botões. */
export function Opcoes<T extends string>({
    valor,
    opcoes,
    onChange,
    desabilitado,
    colunas = 4,
}: {
    valor?: T;
    opcoes: { valor: T; nome: string; icone?: ReactNode }[];
    onChange: (v: T) => void;
    desabilitado?: boolean;
    colunas?: number;
}) {
    return (
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))` }}>
            {opcoes.map((o) => (
                <button
                    key={o.valor}
                    type="button"
                    disabled={desabilitado}
                    onClick={() => onChange(o.valor)}
                    className={cn(
                        'flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-medium transition',
                        valor === o.valor ? 'border-primary bg-accent ring-primary/25 ring-2' : 'hover:bg-muted',
                    )}
                >
                    {o.icone}
                    {o.nome}
                </button>
            ))}
        </div>
    );
}

export const NOMES_FONTES: Record<FonteTema, string> = {
    sans: 'Inter',
    moderna: 'Outfit',
    grotesca: 'Space Grotesk',
    elegante: 'Playfair',
    serif: 'Georgia',
    mono: 'Mono',
    display: 'BEBAS',
};

export function FonteCampo({
    rotulo,
    valor,
    onChange,
    desabilitado,
}: {
    rotulo: string;
    valor?: FonteTema;
    onChange: (v: FonteTema) => void;
    desabilitado?: boolean;
}) {
    return (
        <div className="space-y-1.5">
            <span className="text-sm font-medium">{rotulo}</span>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                {(Object.keys(NOMES_FONTES) as FonteTema[]).map((f) => (
                    <button
                        key={f}
                        type="button"
                        disabled={desabilitado}
                        onClick={() => onChange(f)}
                        className={cn(
                            'rounded-lg border px-1 py-2 text-center',
                            valor === f ? 'border-primary bg-accent ring-primary/25 ring-2' : 'hover:bg-muted',
                        )}
                    >
                        <span className="block text-lg leading-none" style={{ fontFamily: FONTES[f] }}>
                            Aa
                        </span>
                        <span className="text-muted-foreground mt-1 block truncate text-[10px]">{NOMES_FONTES[f]}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

export function Bloco({ titulo, children, acao }: { titulo: string; children: ReactNode; acao?: ReactNode }) {
    return (
        <div className="space-y-3 border-t pt-5 first:border-t-0 first:pt-0">
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-wide uppercase">{titulo}</h3>
                {acao}
            </div>
            {children}
        </div>
    );
}
