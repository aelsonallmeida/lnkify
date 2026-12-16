import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { PlanoInfo } from '@/types';
import { Sparkles } from 'lucide-react';
import { CartoesPlanos } from './cartoes-planos';

/** Sugestão de pagamento: aparece quando o cliente tenta APLICAR algo de um plano pago. */
export function ModalUpgrade({
    aberto,
    fechar,
    planos,
    recomendado,
    titulo = 'Gostou? Esse recurso é dos planos pagos',
    texto,
    podePagar = true,
    pagamentoDisponivel = true,
}: {
    aberto: boolean;
    fechar: () => void;
    planos: PlanoInfo[];
    recomendado?: string | null;
    titulo?: string;
    texto?: string;
    podePagar?: boolean;
    pagamentoDisponivel?: boolean;
}) {
    return (
        <Dialog open={aberto} onOpenChange={(v) => !v && fechar()}>
            <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-5xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Sparkles className="text-primary size-5" /> {titulo}
                    </DialogTitle>
                    <DialogDescription>
                        {texto ?? 'Você pode testar à vontade. Para aplicar na sua página, escolha um plano — a liberação é na hora.'}
                    </DialogDescription>
                </DialogHeader>
                <CartoesPlanos
                    planos={planos}
                    recomendado={recomendado}
                    mostrarGratis={false}
                    compacto
                    podePagar={podePagar}
                    pagamentoDisponivel={pagamentoDisponivel}
                />
            </DialogContent>
        </Dialog>
    );
}
