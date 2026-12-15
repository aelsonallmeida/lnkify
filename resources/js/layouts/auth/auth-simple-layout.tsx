import AppLogoIcon from '@/components/app-logo-icon';
import AppWordmark from '@/components/app-wordmark';
import { FlashToaster } from '@/components/flash-toaster';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    const { name } = usePage<SharedData>().props;
    return (
        <div className="bg-background relative flex min-h-svh flex-col items-center justify-center overflow-hidden p-6 md:p-10">
            <div className="bg-brand pointer-events-none absolute -top-56 left-1/2 size-[620px] -translate-x-1/2 rounded-full opacity-[0.14] blur-3xl" />
            <div className="relative w-full max-w-sm">
                <div className="flex flex-col gap-8">
                    <div className="flex flex-col items-center gap-5">
                        <Link href={route('home')} className="flex flex-col items-center gap-2 font-medium" aria-label={name}>
                            <AppLogoIcon className="size-12" />
                            <AppWordmark className="text-xl" />
                        </Link>
                        <div className="space-y-2 text-center">
                            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                            <p className="text-muted-foreground text-center text-sm">{description}</p>
                        </div>
                    </div>
                    <div className="surface p-6 sm:p-7">{children}</div>
                </div>
            </div>
            <FlashToaster />
        </div>
    );
}
