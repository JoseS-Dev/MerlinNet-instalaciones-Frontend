export function NewInstallationsHeader() {
    return (
       <header className="relative z-10 flex flex-col gap-3">
          <h1 className="font-display text-3xl font-semibold leading-tight text-merlin-surface sm:text-6xl">
            Nueva Instalación
          </h1>

          <p className="max-w-xl text-justify text-md leading-relaxed text-merlin-surface/70">
            Registra los datos del cliente, la dirección, los datos técnicos y
            los archivos de la nueva instalación en un mismo lugar.
          </p>
        </header> 
    )
}