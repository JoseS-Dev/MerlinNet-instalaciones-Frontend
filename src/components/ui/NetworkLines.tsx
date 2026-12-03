export function NetworkLines() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <g
        stroke="var(--color-merlin-accent)"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="animate-network-flow motion-reduce:animate-none"
      >
        <path
          strokeOpacity="0.16"
          strokeDasharray="7 12"
          d="M-40 160 C 160 240 310 70 520 215 S 800 400 1240 255"
        />
        <path
          strokeOpacity="0.14"
          strokeDasharray="6 14"
          d="M-40 430 C 180 330 350 545 560 425 S 840 285 1240 445"
        />
        <path
          strokeOpacity="0.18"
          strokeDasharray="8 11"
          d="M-40 690 C 220 555 400 765 640 615 S 940 465 1240 605"
        />
      </g>

      <g
        stroke="var(--color-merlin-accent-2)"
        strokeWidth="1"
        strokeLinecap="round"
        className="animate-network-flow-slow motion-reduce:animate-none"
      >
        <path
          strokeOpacity="0.12"
          strokeDasharray="5 15"
          d="M160 -30 C 220 180 100 340 275 500 S 440 710 380 830"
        />
        <path
          strokeOpacity="0.12"
          strokeDasharray="5 15"
          d="M1020 -30 C 960 200 1090 360 920 530 S 780 740 860 830"
        />
      </g>

      <g
        className="animate-node-pulse motion-reduce:animate-none"
        fill="var(--color-merlin-accent)"
      >
        <circle cx="520" cy="215" r="3.5" />
        <circle cx="560" cy="425" r="3.5" />
        <circle cx="640" cy="615" r="3.5" />
        <circle cx="275" cy="500" r="3" />
        <circle cx="920" cy="530" r="3" />
      </g>

      <g
        className="animate-node-pulse motion-reduce:animate-none"
        style={{ animationDelay: "1.6s" }}
        fill="var(--color-merlin-gold)"
      >
        <circle cx="310" cy="70" r="2.5" />
        <circle cx="840" cy="285" r="2.5" />
        <circle cx="400" cy="765" r="2.5" />
      </g>
    </svg>
  )
}