export function LogoCenter(){
    return (
        <div className="relative z-10 hidden flex-1 items-center justify-center py-14 lg:flex">
          <div className="relative grid place-items-center">
            {/* Halo suave detrás del logo */}
            <div
              aria-hidden="true"
              className="absolute size-64 rounded-full bg-merlin-accent/20 blur-3xl"
            />

            {/* Anillo exterior punteado, girando lentamente */}
            <div
              aria-hidden="true"
              className="absolute size-72 rounded-full border border-dashed
              border-merlin-surface/15 animate-[spin_32s_linear_infinite]
              motion-reduce:animate-none"
            />

            {/* Anillo intermedio */}
            <div
              aria-hidden="true"
              className="absolute size-64 rounded-full border
              border-merlin-surface/15"
            />

            {/* Placa del logo */}
            <div
              className="relative grid place-items-center rounded-2xl
            bg-transparent p-10 transition-transform duration-500 hover:scale-105"
            >
              <img
                loading="lazy"
                src="/Logo.svg"
                alt="MerlinNet"
                draggable={false}
                className="h-26 w-auto brightness-0 invert"
              />
            </div>
          </div>
        </div>
    )
}