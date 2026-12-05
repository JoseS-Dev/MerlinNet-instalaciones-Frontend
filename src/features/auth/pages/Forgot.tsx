import { AuthShell } from "@/app/layouts/LayoutAuth"

export function Forgot(){
    return (
        <AuthShell
            showLogo
            logoClassName="h-20 w-auto sm:h-32 md:h-44"
            tagline
            subtitle="Solicitud de recuperación de contraseña"
            subtitleClassName="text-center text-base italic text-merlin-muted sm:text-lg lg:text-2xl"
            background="lines"
            maxWidth="lg"
        >
            <section>Hola</section>
        </AuthShell>
    )
}