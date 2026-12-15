import {
    CalendarDays,
    Facebook,
    Github,
    Globe,
    Instagram,
    Link2,
    Linkedin,
    type LucideIcon,
    Mail,
    MapPin,
    MessageCircle,
    Music,
    Music2,
    Phone,
    QrCode,
    ShoppingBag,
    Star,
    Twitter,
    Youtube,
} from 'lucide-react';

/** Ícones disponíveis para os botões e redes da Lnkify Page. */
export const ICONES: Record<string, { icone: LucideIcon; nome: string }> = {
    link: { icone: Link2, nome: 'Link' },
    site: { icone: Globe, nome: 'Site' },
    whatsapp: { icone: MessageCircle, nome: 'WhatsApp' },
    instagram: { icone: Instagram, nome: 'Instagram' },
    youtube: { icone: Youtube, nome: 'YouTube' },
    tiktok: { icone: Music2, nome: 'TikTok' },
    linkedin: { icone: Linkedin, nome: 'LinkedIn' },
    facebook: { icone: Facebook, nome: 'Facebook' },
    x: { icone: Twitter, nome: 'X (Twitter)' },
    email: { icone: Mail, nome: 'E-mail' },
    telefone: { icone: Phone, nome: 'Telefone' },
    loja: { icone: ShoppingBag, nome: 'Loja' },
    agenda: { icone: CalendarDays, nome: 'Agenda' },
    musica: { icone: Music, nome: 'Música' },
    estrela: { icone: Star, nome: 'Destaque' },
    localizacao: { icone: MapPin, nome: 'Localização' },
    github: { icone: Github, nome: 'GitHub' },
    pix: { icone: QrCode, nome: 'Pix' },
};

export function Icone({ nome, className, style }: { nome: string; className?: string; style?: React.CSSProperties }) {
    const I = (ICONES[nome] ?? ICONES.link).icone;
    return <I className={className} style={style} aria-hidden="true" />;
}

export const NOMES_REDES: Record<string, string> = {
    instagram: 'Instagram',
    whatsapp: 'WhatsApp',
    tiktok: 'TikTok',
    youtube: 'YouTube',
    linkedin: 'LinkedIn',
    facebook: 'Facebook',
    x: 'X (Twitter)',
    email: 'E-mail',
};
