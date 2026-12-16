import PaginaTema from '@/components/lnkify-page/pagina-tema';
import { MolduraPublica } from '@/components/moldura-publica';
import { aplicarCustomPagina, type CustomPagina } from '@/lib/personalizacao';
import type { BotaoPagina, DadosPagina, RedePagina, TemaPagina } from '@/types';
import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

interface Props {
    pagina: DadosPagina;
    tema: TemaPagina;
    botoes: BotaoPagina[];
    redes: RedePagina[];
    cartao: { url: string } | null;
}

function modoInicial(pagina: DadosPagina): 'claro' | 'escuro' {
    try {
        const salvo = localStorage.getItem(`lk-modo-${pagina.slug}`);
        if (salvo === 'claro' || salvo === 'escuro') return salvo;
    } catch {
        /* navegador sem armazenamento: segue o padrão */
    }
    if (pagina.mode === 'claro' || pagina.mode === 'escuro') return pagina.mode;
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
}

/** Lnkify Page pública: feita primeiro para o celular. */
export default function PaginaPublica({ pagina, tema, botoes, redes, cartao }: Props) {
    const [modo, setModo] = useState<'claro' | 'escuro'>(() => modoInicial(pagina));
    const { tema: temaFinal, extras } = useMemo(
        () => aplicarCustomPagina(tema, pagina.custom as CustomPagina | null, pagina.fundoImagem, pagina.logo),
        [tema, pagina.custom, pagina.fundoImagem, pagina.logo],
    );

    useEffect(() => {
        const cor = (modo === 'escuro' ? temaFinal.escuro : temaFinal.claro).fundo;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta && cor.startsWith('#')) meta.setAttribute('content', cor);
    }, [modo, temaFinal]);

    const alternar = () => {
        const novo = modo === 'escuro' ? 'claro' : 'escuro';
        setModo(novo);
        try {
            localStorage.setItem(`lk-modo-${pagina.slug}`, novo);
        } catch {
            /* ignora */
        }
    };

    return (
        <>
            <Head title={pagina.title} />
            <MolduraPublica fundo={(modo === 'escuro' ? temaFinal.escuro : temaFinal.claro).fundo}>
                <PaginaTema
                    tema={temaFinal}
                    extras={extras}
                    className="sm:min-h-[calc(100svh-5rem)]"
                    modo={modo}
                    titulo={pagina.title}
                    subtitulo={pagina.subtitle}
                    bio={pagina.bio}
                    avatar={pagina.avatar}
                    capa={pagina.capa}
                    accent={pagina.accent}
                    botoes={botoes}
                    redes={redes}
                    marcaLnkify={pagina.marcaLnkify}
                    verificado={pagina.verificado}
                    cartaoUrl={cartao?.url}
                    onAlternarModo={extras.coresFixas ? undefined : alternar}
                />
            </MolduraPublica>
        </>
    );
}
