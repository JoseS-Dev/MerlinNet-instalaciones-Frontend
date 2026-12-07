type SignalSearchProps = {
  className?: string
}

/**
 * Icono de señal buscando conexión: los arcos se encienden en cascada
 * hacia afuera mientras el punto emisor late en el centro.
 */
export function SignalSearch({ className }: SignalSearchProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 120 120"
      fill="none"
    >
      {/* Ondas expansivas: el dispositivo sigue buscando */}
      <g stroke="var(--color-merlin-accent-2)" strokeWidth="1.25">
        <circle
          cx="60"
          cy="78"
          r="26"
          strokeOpacity="0.35"
          className="animate-signal-ping motion-reduce:animate-none"
          style={{ transformOrigin: "60px 78px" }}
        />
        <circle
          cx="60"
          cy="78"
          r="26"
          strokeOpacity="0.35"
          className="animate-signal-ping motion-reduce:animate-none"
          style={{ transformOrigin: "60px 78px", animationDelay: "1.7s" }}
        />
      </g>

      {/* Arcos: se encienden de dentro hacia fuera */}
      <g
        stroke="var(--color-merlin-accent-2)"
        strokeWidth="4"
        strokeLinecap="round"
        className="animate-signal-arc motion-reduce:animate-none"
        style={{ transformOrigin: "60px 78px" }}
      >
        <path d="M42 66 A 24 24 0 0 1 78 66" strokeOpacity="0.9" />
      </g>

      <g
        stroke="var(--color-merlin-accent-2)"
        strokeWidth="4"
        strokeLinecap="round"
        className="animate-signal-arc motion-reduce:animate-none"
        style={{ transformOrigin: "60px 78px", animationDelay: "0.7s" }}
      >
        <path d="M32 56 A 36 36 0 0 1 88 56" strokeOpacity="0.7" />
      </g>

      <g
        stroke="var(--color-merlin-accent-2)"
        strokeWidth="4"
        strokeLinecap="round"
        className="animate-signal-arc motion-reduce:animate-none"
        style={{ transformOrigin: "60px 78px", animationDelay: "1.4s" }}
      >
        <path d="M22 46 A 48 48 0 0 1 98 46" strokeOpacity="0.5" />
      </g>

      {/* Punto emisor */}
      <circle
        cx="60"
        cy="78"
        r="6"
        fill="var(--color-merlin-gold-bright)"
        className="animate-signal-pulse motion-reduce:animate-none"
        style={{ transformOrigin: "60px 78px" }}
      />
    </svg>
  )
}