import AppLogoIcon from './app-logo-icon';
import AppWordmark from './app-wordmark';

export default function AppLogo() {
    return (
        <>
            <AppLogoIcon className="!size-8 shrink-0" />
            <div className="ml-1 grid flex-1 text-left">
                <AppWordmark className="truncate text-[17px] leading-none" />
            </div>
        </>
    );
}
