type NetworkCornerProps = {
  corner: "bottom-left" | "top-right" | "bottom-right" | "top-left"
}

export function NetworkCorner({ corner }: NetworkCornerProps) {
  let position = ""
  switch (corner) {
    case "bottom-left":
      position = "bottom-0 left-0"
      break
    case "top-right":
      position = "top-0 right-0 -rotate-180"
      break 
    case "bottom-right":
      position = "bottom-0 right-0 rotate-260"
      break
    case "top-left":
      position = "top-0 left-0 -rotate-285"
      break
  }

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute h-auto w-[min(60vw,440px)] ${position}`}
      viewBox="0 0 440 340"
      preserveAspectRatio="xMinYMax meet"
      fill="none"
    >
      <g
        stroke="var(--color-merlin-accent-2)"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="animate-network-flow motion-reduce:animate-none"
      >
        <path
          strokeOpacity="0.28"
          strokeDasharray="6 13"
          d="M20 340 C 50 250 80 180 140 120 S 220 30 250 0"
        />
        <path
          strokeOpacity="0.22"
          strokeDasharray="7 12"
          d="M0 320 C 120 300 180 230 270 195 S 380 140 440 90"
        />
        <path
          strokeOpacity="0.26"
          strokeDasharray="5 15"
          d="M0 335 C 140 320 240 280 340 250 S 420 220 440 205"
        />
      </g>

      <g
        className="animate-node-pulse motion-reduce:animate-none"
        fill="var(--color-merlin-accent-2)"
      >
        <circle cx="140" cy="120" r="3.5" />
        <circle cx="270" cy="195" r="3" />
        <circle cx="340" cy="250" r="3" />
      </g>

      <g
        className="animate-node-pulse motion-reduce:animate-none"
        style={{ animationDelay: "1.4s" }}
        fill="var(--color-merlin-gold-bright)"
      >
        <circle cx="80" cy="230" r="2.5" />
      </g>
    </svg>
  )
}