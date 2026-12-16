import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

/** QR Code gerado no próprio navegador (nenhum serviço externo). */
export function useQr(texto: string, cor = '#0f172a', fundo = '#ffffff', largura = 720) {
    const [url, setUrl] = useState<string | null>(null);
    useEffect(() => {
        let vivo = true;
        QRCode.toDataURL(texto, { width: largura, margin: 2, errorCorrectionLevel: 'M', color: { dark: cor, light: fundo } })
            .then((u) => vivo && setUrl(u))
            .catch(() => vivo && setUrl(null));
        return () => {
            vivo = false;
        };
    }, [texto, cor, fundo, largura]);
    return url;
}

export function Qr({ texto, cor, fundo, className }: { texto: string; cor?: string; fundo?: string; className?: string }) {
    const url = useQr(texto, cor, fundo);
    return url ? <img src={url} alt="QR Code" className={className} /> : <div className={className} />;
}

/** Garante uma cor sólida (o QR não aceita gradiente). */
export function corSolida(v: string, padrao: string) {
    return /^#[0-9a-f]{6}$/i.test(v) ? v : padrao;
}
