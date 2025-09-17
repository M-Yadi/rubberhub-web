export default function MathOverlay() {
    // lightweight SVG with repeated equations at various positions/rotations
    const items = [
        { t: "σ = F / A", x: 8, y: 12, r: -12, s: 1.0 },
        { t: "ε = ΔL / L₀", x: 38, y: 22, r: 8, s: 0.95 },
        { t: "E = σ / ε", x: 68, y: 14, r: -6, s: 1.05 },
        { t: "τ = F / A", x: 18, y: 58, r: -18, s: 0.9 },
        { t: "G = τ / γ", x: 46, y: 72, r: 10, s: 0.95 },
        { t: "k = ΔF / Δx", x: 74, y: 64, r: -8, s: 1.0 },
        { t: "ω = 2πf", x: 12, y: 82, r: 6, s: 0.9 },
        { t: "∇·σ + f = 0", x: 56, y: 38, r: -14, s: 1.05 },
        { t: "μ N ≥ Fₜ", x: 82, y: 28, r: 12, s: 0.9 },
    ];
    return (
        <svg
            className="absolute inset-0 pointer-events-none select-none opacity-20"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <g fill="white">
                {items.map((it, i) => (
                    <text
                        key={i}
                        x={it.x}
                        y={it.y}
                        transform={`rotate(${it.r} ${it.x} ${it.y}) scale(${it.s})`}
                        fontSize="4"
                        fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace"
                        opacity="0.35"
                    >
                        {it.t}
                    </text>
                ))}
            </g>
            {/* soft mask so equations fade out toward edges */}
            <defs>
                <linearGradient id="fade" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="black" />
                    <stop offset="70%" stopColor="black" />
                    <stop offset="100%" stopColor="white" />
                </linearGradient>
            </defs>
            <rect x="0" y="0" width="100" height="100" fill="url(#fade)" opacity="0.0" />
        </svg>
    );
}
