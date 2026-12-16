const fmtData = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtDataHora = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const rel = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

export const data = (v?: string | null) => (v ? fmtData.format(new Date(v)) : '—');
export const dataHora = (v?: string | null) => (v ? fmtDataHora.format(new Date(v)) : '—');

export function relativo(v?: string | null) {
    if (!v) return '—';
    const s = (new Date(v).getTime() - Date.now()) / 1000;
    const a = Math.abs(s);
    if (a < 60) return 'agora';
    if (a < 3600) return rel.format(Math.round(s / 60), 'minute');
    if (a < 86400) return rel.format(Math.round(s / 3600), 'hour');
    if (a < 2592000) return rel.format(Math.round(s / 86400), 'day');
    return data(v);
}

export const numero = (n: number) => new Intl.NumberFormat('pt-BR').format(n);

export const reais = (n: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
