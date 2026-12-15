import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';

/** Permissões do usuário na organização atual (vindas do servidor; o servidor também valida cada ação). */
export function useCan() {
    const { organizacao } = usePage<SharedData>().props;
    return (permissao: string) => !!organizacao?.permissoes.includes(permissao);
}
