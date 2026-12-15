import AppLogoIcon from './app-logo-icon';
import AppWordmark from './app-wordmark';

export default function AppLogo() {
    return (
        <>
            <AppLogoIcon className="!size-8 shrink-0" />
            <div className="ml-1 grid flex-1 text-left">
                <AppWordmark className="truncate text-[17px] leading-none" />
                <span className="text-muted-foreground mt-0.5 text-[10px] font-semibold tracking-[0.22em] uppercase">Studio</span>
            </div>
        </>
    );
}
