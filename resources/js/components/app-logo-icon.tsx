import { SVGAttributes, useId } from 'react';

/** Símbolo LNKIFY: monograma "LF" em itálico — L em azul → ciano, F em violeta. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    const id = useId().replace(/:/g, '');
    const [a, b, ca, cb] = ['a', 'b', 'ca', 'cb'].map((k) => `lk-${k}-${id}`);
    return (
        <svg viewBox="40 -35 470 470" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
            <defs>
                <linearGradient id={a} x1="60" y1="330" x2="480" y2="60" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#1D4ED8" />
                    <stop offset=".45" stopColor="#2F7BFF" />
                    <stop offset="1" stopColor="#22D3EE" />
                </linearGradient>
                <linearGradient id={b} x1="250" y1="390" x2="470" y2="190" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#C026D3" />
                    <stop offset=".55" stopColor="#8B5CF6" />
                    <stop offset="1" stopColor="#A78BFA" />
                </linearGradient>
                <clipPath id={ca}>
                    <polygon points="0,22 514,22 400,400 0,400" />
                </clipPath>
                <clipPath id={cb}>
                    <polygon points="0,0 541,0 434,388 0,388" />
                </clipPath>
            </defs>
            <g fill="none" strokeLinejoin="round">
                <path
                    clipPath={`url(#${ca})`}
                    d="M186 -8 L118 232 Q105 290 165 290 L212 290 Q246 290 260 255 L300 150 Q318 108 365 108 L540 108"
                    stroke={`url(#${a})`}
                    strokeWidth="80"
                />
                <path clipPath={`url(#${cb})`} d="M540 222 L342 222 Q302 222 292 258 L254 420" stroke={`url(#${b})`} strokeWidth="62" />
            </g>
        </svg>
    );
}
