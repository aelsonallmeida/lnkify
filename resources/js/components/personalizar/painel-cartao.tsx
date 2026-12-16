import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cartaoDaMarca, type CustomCartao, type Marca } from '@/lib/personalizacao';
import { Link } from '@inertiajs/react';
import { Columns2, PanelTop, RotateCcw, SquareUser, Wand2 } from 'lucide-react';
import { Bloco, CorCampo, FonteCampo, Opcoes } from './campos';

interface Props {
    valor: CustomCartao;
    onChange: (v: CustomCartao) => void;
    marca: Marca | null;
    temLogoMarca: boolean;
    liberado: boolean;
    desabilitado?: boolean;
}

/** Personalização do cartão de visitas, por cima do modelo escolhido. */
export function PainelPersonalizarCartao({ valor, onChange, marca, temLogoMarca, liberado, desabilitado }: Props) {
    const set = <K extends keyof CustomCartao>(k: K, v: CustomCartao[K] | undefined) => {
        const novo = { ...valor };
        if (v === undefined || v === '') delete novo[k];
        else novo[k] = v;
        onChange(novo);
    };
    const temMarca = !!marca && Object.keys(marca).length > 0;

    return (
        <section className="surface space-y-5 p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="flex items-center gap-2 font-semibold">
                        Personalizar cartão {!liberado && <Badge className="bg-brand border-0 text-white">PRO</Badge>}
                    </h2>
                    <p className="text-muted-foreground text-sm">Deixe o cartão com a cara da sua loja: cores, fontes, logo e estrutura.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {temMarca ? (
                        <Button
                            type="button"
                            size="sm"
                            className="bg-brand border-0 text-white"
                            disabled={desabilitado}
                            onClick={() => onChange(cartaoDaMarca(marca!, valor))}
                        >
                            <Wand2 className="size-4" /> Aplicar minha identidade
                        </Button>
                    ) : (
                        <Button type="button" size="sm" variant="outline" asChild>
                            <Link href={route('studio.brand')}>
                                <Wand2 className="size-4" /> Cadastrar identidade da marca
                            </Link>
                        </Button>
                    )}
                    {Object.keys(valor).length > 0 && (
                        <Button type="button" size="sm" variant="ghost" disabled={desabilitado} onClick={() => onChange({})}>
                            <RotateCcw className="size-4" /> Voltar ao modelo
                        </Button>
                    )}
                </div>
            </div>

            <Bloco titulo="Estrutura">
                <Opcoes
                    valor={valor.layout}
                    desabilitado={desabilitado}
                    onChange={(v) => set('layout', v)}
                    colunas={3}
                    opcoes={[
                        { valor: 'capa', nome: 'Com faixa', icone: <PanelTop className="size-5" /> },
                        { valor: 'centro', nome: 'Centralizado', icone: <SquareUser className="size-5" /> },
                        { valor: 'lateral', nome: 'Clássico', icone: <Columns2 className="size-5" /> },
                    ]}
                />
                <div className="space-y-1.5">
                    <span className="text-sm font-medium">Logo da marca</span>
                    {temLogoMarca ? (
                        <Opcoes
                            valor={valor.logo ? 'sim' : 'nao'}
                            desabilitado={desabilitado}
                            onChange={(v) => set('logo', v === 'sim' ? true : undefined)}
                            colunas={2}
                            opcoes={[
                                { valor: 'nao', nome: 'Só o logo do cartão' },
                                { valor: 'sim', nome: 'Usar o logo da marca' },
                            ]}
                        />
                    ) : (
                        <p className="text-muted-foreground text-xs">
                            Envie o logo em{' '}
                            <Link href={route('studio.brand')} className="underline">
                                Identidade da marca
                            </Link>{' '}
                            ou na aba Dados.
                        </p>
                    )}
                </div>
            </Bloco>

            <Bloco titulo="Cores">
                <div className="grid gap-4 sm:grid-cols-2">
                    <CorCampo rotulo="Faixa do topo (cor 1)" valor={valor.capa1} onChange={(v) => set('capa1', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Faixa do topo (cor 2)" valor={valor.capa2} onChange={(v) => set('capa2', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Fundo da tela" valor={valor.fundo} onChange={(v) => set('fundo', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Fundo dos blocos" valor={valor.cartao} onChange={(v) => set('cartao', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Texto" valor={valor.texto} onChange={(v) => set('texto', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Texto secundário" valor={valor.suave} onChange={(v) => set('suave', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Botões e destaque" valor={valor.destaque} onChange={(v) => set('destaque', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Bordas" valor={valor.borda} onChange={(v) => set('borda', v)} desabilitado={desabilitado} />
                </div>
            </Bloco>

            <Bloco titulo="Fontes e ícones">
                <FonteCampo rotulo="Fonte do nome" valor={valor.titulo} onChange={(v) => set('titulo', v)} desabilitado={desabilitado} />
                <FonteCampo rotulo="Fonte dos textos" valor={valor.fonte} onChange={(v) => set('fonte', v)} desabilitado={desabilitado} />
                <Opcoes
                    valor={valor.icones ?? 'tema'}
                    desabilitado={desabilitado}
                    onChange={(v) => set('icones', v === 'tema' ? undefined : v)}
                    colunas={2}
                    opcoes={[
                        { valor: 'tema', nome: 'Ícones na cor do cartão' },
                        { valor: 'coloridos', nome: 'Cor de cada rede' },
                    ]}
                />
            </Bloco>
        </section>
    );
}
