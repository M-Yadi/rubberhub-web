export default function TechCorner() {
    // Minimal white line-art: gears, shaft, rings (CAD-ish vibe)
    return (
        <svg
            className="absolute bottom-0 right-0 pointer-events-none select-none
                 opacity-15 w-[460px] md:w-[680px] lg:w-[780px]
                 translate-x-6 translate-y-6
                 [mask-image:linear-gradient(to_top_left,black,transparent_65%)]"
            viewBox="0 0 800 600"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <g stroke="white" strokeOpacity="0.9" strokeWidth="2">
                {/* shaft */}
                <rect x="460" y="250" width="250" height="40" rx="8" />
                <circle cx="460" cy="270" r="28" />
                {/* big gear */}
                <circle cx="380" cy="270" r="90" />
                {Array.from({ length: 24 }).map((_, i) => {
                    const a = (i / 24) * Math.PI * 2;
                    const R1 = 90, R2 = 105;
                    const x1 = 380 + R1 * Math.cos(a), y1 = 270 + R1 * Math.sin(a);
                    const x2 = 380 + R2 * Math.cos(a), y2 = 270 + R2 * Math.sin(a);
                    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
                })}
                <circle cx="380" cy="270" r="35" />

                {/* small gear */}
                <circle cx="540" cy="270" r="55" />
                {Array.from({ length: 18 }).map((_, i) => {
                    const a = (i / 18) * Math.PI * 2;
                    const R1 = 55, R2 = 68;
                    const x1 = 540 + R1 * Math.cos(a), y1 = 270 + R1 * Math.sin(a);
                    const x2 = 540 + R2 * Math.cos(a), y2 = 270 + R2 * Math.sin(a);
                    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
                })}
                <circle cx="540" cy="270" r="20" />

                {/* exploded rings */}
                <circle cx="655" cy="270" r="28" />
                <circle cx="705" cy="270" r="22" />
                <circle cx="740" cy="270" r="16" />

                {/* base block */}
                <rect x="140" y="340" width="360" height="90" rx="10" />
                <rect x="160" y="430" width="320" height="22" rx="6" />
                <line x1="140" y1="365" x2="500" y2="365" />
                <line x1="140" y1="390" x2="500" y2="390" />

                {/* leader lines */}
                <line x1="655" y1="270" x2="655" y2="210" />
                <line x1="705" y1="270" x2="750" y2="230" />
                <line x1="740" y1="270" x2="780" y2="255" />
            </g>
        </svg>
    );
}
