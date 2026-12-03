type ButtonScrollProps = {
  targetName: string
}

export function ButtonScroll({ targetName }: ButtonScrollProps) {
  const scrollToTarget = () => {
    document
      .getElementById(targetName)
      ?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <button
      type="button"
      onClick={scrollToTarget}
      aria-label={`Desplazar a la sección ${targetName}`}
      className="group absolute bottom-6 left-1/2 hidden -translate-x-1/2 cursor-pointer flex-col items-center gap-2 text-merlin-muted transition-colors duration-200 hover:text-merlin-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-merlin-accent-2 md:flex"
    >
      <span className="text-sm transition-transform duration-300 group-hover:-translate-y-1 md:text-base">
        Desliza hacia abajo
      </span>
      <svg
        aria-hidden="true"
        className="animate-[scroll-cue_2.4s_ease-in-out_infinite] h-6 w-6 motion-reduce:animate-none"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </button>
  )
}
