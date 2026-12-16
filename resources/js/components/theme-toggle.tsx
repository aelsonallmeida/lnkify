import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
    const { appearance, updateAppearance } = useAppearance();
    const escuro =
        appearance === 'dark' ||
        (appearance === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    return (
        <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
            onClick={() => updateAppearance(escuro ? 'light' : 'dark')}
        >
            {escuro ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </Button>
    );
}
