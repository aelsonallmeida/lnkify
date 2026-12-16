import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { type CustomPagina, type Marca, paginaDaMarca } from '@/lib/personalizacao';
import { Link, router } from '@inertiajs/react';
import { ImagePlus, LayoutTemplate, PanelTop, RectangleVertical, RotateCcw, Square, Wand2 } from 'lucide-react';
import { useRef } from 'react';
import { Bloco, CorCampo, FonteCampo, Opcoes } from './campos';

interface Props {
    valor: CustomPagina;
    onChange: (v: CustomPagina) => void;
    marca: Marca | null;
    logo: string | null;
    fundoImagem: string | null;
    liberado: boolean;
    desabilitado?: boolean;
}

/** Personalização completa da página, aplicada por cima do tema escolhido. */
export function PainelPersonalizarPagina({ valor, onChange, marca, logo, fundoImagem, liberado, desabilitado }: Props) {
    const fundoRef = useRef<HTMLInputElement>(null);
    const set = <K extends keyof CustomPagina>(k: K, v: CustomPagina[K] | undefined) => {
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
                        Personalizar {!liberado && <Badge className="bg-brand border-0 text-white">PRO</Badge>}
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        Ajuste qualquer detalhe por cima do tema escolhido. Teste à vontade — a prévia mostra na hora.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {temMarca ? (
                        <Button
                            type="button"
                            size="sm"
                            className="bg-brand border-0 text-white"
                            disabled={desabilitado}
                            onClick={() => onChange(paginaDaMarca(marca!, valor))}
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
                            <RotateCcw className="size-4" /> Voltar ao tema
                        </Button>
                    )}
                </div>
            </div>

            <Bloco titulo="Estrutura">
                <Opcoes
                    valor={valor.layout}
                    desabilitado={desabilitado}
                    onChange={(v) => set('layout', v)}
                    opcoes={[
                        { valor: 'classico', nome: 'Clássico', icone: <RectangleVertical className="size-5" /> },
                        { valor: 'capa', nome: 'Com capa', icone: <PanelTop className="size-5" /> },
                        { valor: 'hero', nome: 'Foto grande', icone: <ImagePlus className="size-5" /> },
                        { valor: 'cartao', nome: 'Cartão', icone: <LayoutTemplate className="size-5" /> },
                    ]}
                />
            </Bloco>

            <Bloco titulo="Fundo">
                <Opcoes
                    valor={valor.fundo_tipo ?? 'tema'}
                    desabilitado={desabilitado}
                    onChange={(v) => set('fundo_tipo', v === 'tema' ? undefined : v)}
                    opcoes={[
                        { valor: 'tema', nome: 'Do tema' },
                        { valor: 'cor', nome: 'Cor' },
                        { valor: 'gradiente', nome: 'Gradiente' },
                        { valor: 'imagem', nome: 'Imagem' },
                    ]}
                />
                {(valor.fundo_tipo === 'cor' || valor.fundo_tipo === 'gradiente') && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        <CorCampo
                            rotulo={valor.fundo_tipo === 'cor' ? 'Cor do fundo' : 'Cor 1'}
                            valor={valor.fundo_cor1}
                            onChange={(v) => set('fundo_cor1', v)}
                            desabilitado={desabilitado}
                        />
                        {valor.fundo_tipo === 'gradiente' && (
                            <CorCampo rotulo="Cor 2" valor={valor.fundo_cor2} onChange={(v) => set('fundo_cor2', v)} desabilitado={desabilitado} />
                        )}
                    </div>
                )}
                {valor.fundo_tipo === 'gradiente' && (
                    <label className="block text-sm">
                        Direção: {valor.fundo_angulo ?? 160}°
                        <input
                            type="range"
                            min={0}
                            max={360}
                            step={15}
                            value={valor.fundo_angulo ?? 160}
                            disabled={desabilitado}
                            onChange={(e) => set('fundo_angulo', Number(e.target.value))}
                            className="accent-primary mt-1 w-full"
                        />
                    </label>
                )}
                {valor.fundo_tipo === 'imagem' && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div
                                className="bg-muted size-20 shrink-0 overflow-hidden rounded-xl border"
                                style={fundoImagem ? { background: `center / cover url("${fundoImagem}")` } : undefined}
                            />
                            <div className="flex flex-col gap-1.5">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={desabilitado || !liberado}
                                    onClick={() => fundoRef.current?.click()}
                                >
                                    <ImagePlus className="size-4" /> {fundoImagem ? 'Trocar imagem' : 'Enviar imagem'}
                                </Button>
                                {fundoImagem && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => router.delete(route('studio.page.background.destroy'), { preserveScroll: true })}
                                    >
                                        Remover
                                    </Button>
                                )}
                                {!liberado && <span className="text-muted-foreground text-xs">Envio de imagem nos planos pagos.</span>}
                            </div>
                            <input
                                ref={fundoRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) =>
                                    e.target.files?.[0] &&
                                    router.post(
                                        route('studio.page.background'),
                                        { fundo: e.target.files[0] },
                                        { forceFormData: true, preserveScroll: true },
                                    )
                                }
                            />
                        </div>
                        <label className="block text-sm">
                            Escurecer a imagem (para o texto aparecer): {valor.escurecer ?? 35}%
                            <input
                                type="range"
                                min={0}
                                max={85}
                                step={5}
                                value={valor.escurecer ?? 35}
                                disabled={desabilitado}
                                onChange={(e) => set('escurecer', Number(e.target.value))}
                                className="accent-primary mt-1 w-full"
                            />
                        </label>
                    </div>
                )}
                <Opcoes
                    valor={valor.efeito}
                    desabilitado={desabilitado}
                    onChange={(v) => set('efeito', v)}
                    colunas={4}
                    opcoes={[
                        { valor: 'nenhum', nome: 'Sem efeito' },
                        { valor: 'pontos', nome: 'Pontilhado' },
                        { valor: 'grade', nome: 'Grade' },
                        { valor: 'brilho', nome: 'Brilho' },
                        { valor: 'estrelas', nome: 'Estrelas' },
                        { valor: 'aurora', nome: 'Aurora' },
                        { valor: 'holografico', nome: 'Holográfico' },
                        { valor: 'synthwave', nome: 'Retrô 80' },
                    ]}
                />
            </Bloco>

            <Bloco titulo="Textos e foto">
                <div className="grid gap-4 sm:grid-cols-2">
                    <CorCampo rotulo="Cor do texto" valor={valor.texto} onChange={(v) => set('texto', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Cor secundária" valor={valor.suave} onChange={(v) => set('suave', v)} desabilitado={desabilitado} />
                </div>
                <FonteCampo rotulo="Fonte do nome" valor={valor.titulo} onChange={(v) => set('titulo', v)} desabilitado={desabilitado} />
                <FonteCampo rotulo="Fonte dos textos e botões" valor={valor.fonte} onChange={(v) => set('fonte', v)} desabilitado={desabilitado} />
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                        <span className="text-sm font-medium">Formato da foto</span>
                        <Opcoes
                            valor={valor.avatar ?? 'circulo'}
                            desabilitado={desabilitado}
                            onChange={(v) => set('avatar', v === 'circulo' ? undefined : v)}
                            colunas={2}
                            opcoes={[
                                { valor: 'circulo', nome: 'Redonda' },
                                { valor: 'quadrado', nome: 'Quadrada', icone: <Square className="size-4" /> },
                            ]}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <span className="text-sm font-medium">Logo da marca no topo</span>
                        {logo ? (
                            <Opcoes
                                valor={valor.logo ? 'sim' : 'nao'}
                                desabilitado={desabilitado}
                                onChange={(v) => set('logo', v === 'sim' ? true : undefined)}
                                colunas={2}
                                opcoes={[
                                    { valor: 'nao', nome: 'Não mostrar' },
                                    { valor: 'sim', nome: 'Mostrar' },
                                ]}
                            />
                        ) : (
                            <p className="text-muted-foreground text-xs">
                                Envie o logo em{' '}
                                <Link href={route('studio.brand')} className="underline">
                                    Identidade da marca
                                </Link>
                                .
                            </p>
                        )}
                    </div>
                </div>
            </Bloco>

            <Bloco titulo="Botões">
                <div className="grid gap-4 sm:grid-cols-3">
                    <CorCampo rotulo="Fundo do botão" valor={valor.botao_fundo} onChange={(v) => set('botao_fundo', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Texto do botão" valor={valor.botao_texto} onChange={(v) => set('botao_texto', v)} desabilitado={desabilitado} />
                    <CorCampo rotulo="Borda" valor={valor.botao_borda} onChange={(v) => set('botao_borda', v)} desabilitado={desabilitado} />
                </div>
                <CorCampo rotulo="Cor do botão em destaque" valor={valor.destaque} onChange={(v) => set('destaque', v)} desabilitado={desabilitado} />
                <Opcoes
                    valor={valor.forma}
                    desabilitado={desabilitado}
                    onChange={(v) => set('forma', v)}
                    colunas={3}
                    opcoes={[
                        { valor: 'pilula', nome: 'Pílula' },
                        { valor: 'arredondado', nome: 'Arredondado' },
                        { valor: 'quadrado', nome: 'Reto' },
                    ]}
                />
                <Opcoes
                    valor={valor.estilo}
                    desabilitado={desabilitado}
                    onChange={(v) => set('estilo', v)}
                    opcoes={[
                        { valor: 'solido', nome: 'Sólido' },
                        { valor: 'sombra', nome: 'Sombra' },
                        { valor: 'contorno', nome: 'Contorno' },
                        { valor: 'vidro', nome: 'Vidro' },
                        { valor: 'brutal', nome: 'Brutal' },
                        { valor: '3d', nome: '3D' },
                        { valor: 'neon', nome: 'Neon' },
                        { valor: 'gradiente', nome: 'Gradiente' },
                    ]}
                />
                <div className="space-y-1.5">
                    <span className="text-sm font-medium">Ícones das redes e botões</span>
                    <Opcoes
                        valor={valor.icones ?? 'tema'}
                        desabilitado={desabilitado}
                        onChange={(v) => set('icones', v === 'tema' ? undefined : v)}
                        colunas={2}
                        opcoes={[
                            { valor: 'tema', nome: 'Na cor do tema' },
                            { valor: 'coloridos', nome: 'Cor de cada rede' },
                        ]}
                    />
                </div>
            </Bloco>
        </section>
    );
}
