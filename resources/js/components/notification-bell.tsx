import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { relativo } from '@/lib/formatar';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell, BellOff } from 'lucide-react';

export function NotificationBell() {
    const { notificacoes } = usePage<SharedData>().props;
    if (!notificacoes) return null;
    const { naoLidas, recentes } = notificacoes;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative rounded-full"
                    aria-label={naoLidas ? `${naoLidas} notificações não lidas` : 'Notificações'}
                >
                    <Bell className="size-5" />
                    {naoLidas > 0 && (
                        <span className="bg-primary text-primary-foreground absolute -top-0.5 -right-0.5 flex min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] leading-[18px] font-semibold">
                            {naoLidas > 9 ? '9+' : naoLidas}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(380px,calc(100vw-1.5rem))] rounded-xl p-0">
                <div className="flex items-center justify-between border-b px-4 py-3">
                    <p className="text-sm font-semibold">Notificações</p>
                    {naoLidas > 0 && (
                        <button
                            type="button"
                            className="text-primary text-xs font-medium hover:underline"
                            onClick={() => router.post(route('notifications.readAll'), {}, { preserveScroll: true })}
                        >
                            Marcar todas como lidas
                        </button>
                    )}
                </div>
                {recentes.length === 0 ? (
                    <div className="text-muted-foreground flex flex-col items-center gap-2 px-4 py-10 text-sm">
                        <BellOff className="size-6" />
                        Nenhuma notificação por enquanto.
                    </div>
                ) : (
                    <ul className="max-h-[60vh] overflow-auto">
                        {recentes.map((n) => (
                            <li key={n.id}>
                                <button
                                    type="button"
                                    onClick={() => router.post(route('notifications.read', n.id), {}, { preserveScroll: true })}
                                    className={cn('hover:bg-accent flex w-full gap-3 px-4 py-3 text-left', !n.lida && 'bg-accent/40')}
                                >
                                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.lida ? 'bg-transparent' : 'bg-primary')} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-medium">{n.dados.titulo}</span>
                                        {n.dados.texto && (
                                            <span className="text-muted-foreground mt-0.5 block text-xs leading-relaxed">{n.dados.texto}</span>
                                        )}
                                        <span className="text-muted-foreground mt-1 block text-[11px]">{relativo(n.quando)}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <div className="border-t p-2">
                    <Link href={route('notifications.index')} className="hover:bg-accent block rounded-lg px-3 py-2 text-center text-sm font-medium">
                        Ver todas
                    </Link>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
