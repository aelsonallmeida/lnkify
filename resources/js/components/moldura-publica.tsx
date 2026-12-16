import type { ReactNode } from 'react';

/**
 * No computador, a página pública fica numa moldura centralizada (bordas e sombra), sobre o fundo do tema
 * escurecido. No celular ocupa a tela inteira, como um app.
 */
export function MolduraPublica({ fundo, children }: { fundo: string; children: ReactNode }) {
    return (
        <div className="relative min-h-svh sm:flex sm:justify-center sm:px-4 sm:py-10" style={{ background: fundo }}>
            <div className="pointer-events-none absolute inset-0 hidden bg-black/45 backdrop-blur-sm sm:block" aria-hidden="true" />
            <div className="relative w-full sm:max-w-[460px] sm:self-start sm:overflow-hidden sm:rounded-[36px] sm:border sm:border-white/15 sm:shadow-[0_40px_120px_-30px_rgba(0,0,0,.75)]">
                {children}
            </div>
        </div>
    );
}
