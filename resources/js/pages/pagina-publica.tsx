import PaginaTema from '@/components/lnkify-page/pagina-tema';
import type { BotaoPagina, DadosPagina, RedePagina, TemaPagina } from '@/types';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';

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

    useEffect(() => {
        const cor = (modo === 'escuro' ? tema.escuro : tema.claro).fundo;
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta && cor.startsWith('#')) meta.setAttribute('content', cor);
    }, [modo, tema]);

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
            <PaginaTema
                tema={tema}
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
                onAlternarModo={alternar}
            />
        </>
    );
}
