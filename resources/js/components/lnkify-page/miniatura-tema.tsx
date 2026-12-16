import type { BotaoPagina, RedePagina, TemaPagina } from '@/types';
import { useEffect, useRef, useState } from 'react';
import PaginaTema from './pagina-tema';

const LARGURA = 390;
const ALTURA = 560;

/** Miniatura fiel de um tema: a página de verdade, reduzida. */
export default function MiniaturaTema({
    tema,
    modo,
    titulo,
    subtitulo,
    avatar,
    capa,
    accent,
    botoes,
    redes = [],
}: {
    tema: TemaPagina;
    modo: 'claro' | 'escuro';
    titulo: string;
    subtitulo?: string | null;
    avatar?: string | null;
    capa?: string | null;
    accent?: string | null;
    botoes: BotaoPagina[];
    redes?: RedePagina[];
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [escala, setEscala] = useState(0.38);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const obs = new ResizeObserver(([e]) => setEscala(e.contentRect.width / LARGURA));
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    return (
        <div
            ref={ref}
            className="lk-estatico pointer-events-none relative w-full overflow-hidden"
            style={{ aspectRatio: `${LARGURA} / ${ALTURA}` }}
            aria-hidden="true"
        >
            <div className="absolute top-0 left-0 origin-top-left" style={{ width: LARGURA, height: ALTURA, transform: `scale(${escala})` }}>
                <PaginaTema
                    previa
                    tema={tema}
                    modo={modo}
                    titulo={titulo}
                    subtitulo={subtitulo}
                    avatar={avatar}
                    capa={capa}
                    accent={accent}
                    botoes={botoes.slice(0, 3)}
                    redes={redes.slice(0, 4)}
                    marcaLnkify={false}
                    className="h-full"
                />
            </div>
        </div>
    );
}
