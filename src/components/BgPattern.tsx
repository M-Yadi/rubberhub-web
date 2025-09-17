export default function BgPattern() {
    return (
        <div className="fixed inset-0 -z-10 bg-neutral-950">
            {/* soft red glow gradients */}
            <div className="absolute inset-0 bg-[radial-gradient(1000px_600px_at_80%_-10%,rgba(239,68,68,0.18),transparent),radial-gradient(800px_420px_at_20%_110%,rgba(239,68,68,0.12),transparent)]" />

            {/* subtle grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:24px_24px]" />

            {/* math overlay – denser, smaller, dimmer */}
            <svg
                className="absolute inset-0 pointer-events-none select-none opacity-30"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <g fill="white" fontSize="1" opacity="0.1">
                    <text x="5" y="10">σ = F / A</text>
                    <text x="20" y="18">ε = ΔL / L₀</text>
                    <text x="40" y="8">E = σ / ε</text>
                    <text x="60" y="15">τ = F / A</text>
                    <text x="80" y="12">G = τ / γ</text>
                    <text x="10" y="30">k = ΔF / Δx</text>
                    <text x="30" y="28">ω = 2πf</text>
                    <text x="50" y="25">∇·σ + f = 0</text>
                    <text x="70" y="30">μN ≥ Fₜ</text>
                    <text x="90" y="20">∫σ dA</text>
                    <text x="15" y="45">∂u/∂x</text>
                    <text x="35" y="42">σ_yield</text>
                    <text x="55" y="40">π r²</text>
                    <text x="75" y="45">ΔP · V = nRT</text>
                    <text x="95" y="38">Mohr’s Circle</text>
                    <text x="25" y="60">ΣF = 0</text>
                    <text x="45" y="58">ΣM = 0</text>
                    <text x="65" y="55">σ_max</text>
                    <text x="85" y="60">ε_plastic</text>
                    <text x="5" y="75">dσ/dε</text>
                    <text x="28" y="70">τ_max</text>
                    <text x="48" y="72">f = kx</text>
                    <text x="68" y="75">ΔE = qV</text>
                    <text x="88" y="72">σ_eq</text>
                </g>
            </svg>

            {/* corner technical drawing */}
            <svg
                className="absolute bottom-0 right-0 pointer-events-none select-none
                   w-[480px] md:w-[720px] lg:w-[820px]
                   translate-x-6 translate-y-6
                   opacity-40
                   [filter:brightness(160%)]
                   [mask-image:linear-gradient(to_top_left,black,transparent_65%)]"
                viewBox="0 0 800 600"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                <g stroke="white" strokeOpacity="0.95" strokeWidth="2">
                    {/* shaft */}
                    <rect x="460" y="250" width="250" height="40" rx="8" />
                    <circle cx="460" cy="270" r="28" />

                    {/* big gear */}
                    <circle cx="380" cy="270" r="90" />
                    {Array.from({ length: 24 }).map((_, i) => {
                        const a = (i / 24) * Math.PI * 2;
                        const R1 = 90,
                            R2 = 106;
                        const x1 = 380 + R1 * Math.cos(a),
                            y1 = 270 + R1 * Math.sin(a);
                        const x2 = 380 + R2 * Math.cos(a),
                            y2 = 270 + R2 * Math.sin(a);
                        return <line key={`g1-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
                    })}
                    <circle cx="380" cy="270" r="35" />

                    {/* small gear */}
                    <circle cx="540" cy="270" r="55" />
                    {Array.from({ length: 18 }).map((_, i) => {
                        const a = (i / 18) * Math.PI * 2;
                        const R1 = 55,
                            R2 = 70;
                        const x1 = 540 + R1 * Math.cos(a),
                            y1 = 270 + R1 * Math.sin(a);
                        const x2 = 540 + R2 * Math.cos(a),
                            y2 = 270 + R2 * Math.sin(a);
                        return <line key={`g2-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} />;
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
        </div>
    );
}
