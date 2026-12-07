import { Link } from "react-router-dom"
import {
  CheckCircle2,
  LogIn,
  MailCheck,
  RefreshCw,
  XCircle,
} from "lucide-react"
import { useState } from "react"
import { AuthShell } from "@/app/layouts/LayoutAuth"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/shared/ui/buttonVariants"
import { Card } from "@/components/ui/Card"
import { Spinner } from "@/shared/ui/Spinner"
import { useMailer } from "@/features/auth/hooks/mailer/useMailer"
import { useSearchParams } from "react-router-dom"
import { useEffect, useRef } from "react"


type VerifyStatus = "checking" | "success" | "error";

const iconBox =
  "grid h-24 w-24 place-items-center rounded-merlin border border-merlin-line bg-merlin-bg"

export function Verify() {
  const { sendWelcomeEmail } = useMailer();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState<VerifyStatus>("checking");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [credentials, setCredentials] = useState<{ email: string; token: string } | null>(null);
  const ranRef = useRef(false);
  const runVerification = async (mail: string, code: string) => {
      setVerifying(true);
      setErrorMessage(null);
      const result = await sendWelcomeEmail({
          email: mail,
          token: code
      });
      if (result.success) {
          setStatus("success");
      } else {
          setStatus("error");
          setErrorMessage("Ocurrió un error al verificar el correo.");
      }
      setVerifying(false);
  }
  useEffect(() => {
      // Evita ejecutar la verificación dos veces (StrictMode en desarrollo)
      if (ranRef.current) return
      ranRef.current = true
      // Lee los parámetros que envía el backend desde la URL
      const email = searchParams.get("email") ?? ""
      const token = searchParams.get("token") ?? ""
      // Elimina los parámetros sensibles (email y token) de la URL por seguridad
      setSearchParams({}, { replace: true })
      if (!email || !token) {
          setStatus("error")
          setErrorMessage("El enlace de verificación es inválido o ha expirado. Solicita uno nuevo.")
          return
      }
      setCredentials({ email, token })
      runVerification(email, token)
  }, [])

  return (
    <AuthShell
      showLogo
      logoClassName="h-20 w-auto sm:h-32 md:h-44"    
      title="Verificación de correo"
      subtitle="Confirmamos tu dirección de correo electrónico."
      subtitleClassName="text-base leading-relaxed text-merlin-muted sm:text-lg"
      headerAlign="start"
      background="lines"
      maxWidth="xl"
      paddingY="md"
    >
      {status === "checking" && (
        <Card
          as="article"
          className="flex flex-col items-center gap-2 p-8 text-center"
        >
          <span className={`${iconBox} relative`}>
            <MailCheck
              aria-hidden="true"
              className="h-12 w-12 text-merlin-accent"
              strokeWidth={1.5}
            />

            <Spinner
              size="md"
              className="absolute -bottom-1 -right-1"
            />
          </span>

          <h2 className="font-display text-xl font-semibold text-merlin-ink">
            Verificando tu correo…
          </h2>

          <p className="text-base leading-relaxed text-merlin-muted">
            Esto tomará solo unos segundos.
          </p>
        </Card>
      )}

      {status === "success" && (
        <Card
          as="article"
          className="flex flex-col items-center gap-2 border-merlin-accent/40 p-8 text-center"
        >
          <span className={iconBox}>
            <CheckCircle2
              aria-hidden="true"
              className="h-12 w-12 text-merlin-accent"
              strokeWidth={1.5}
            />
          </span>

          <h2 className="font-display text-2xl font-semibold text-merlin-ink">
            ¡Correo verificado!
          </h2>

          <p className="text-base leading-relaxed text-merlin-muted">
            Tu correo electrónico ha sido verificado correctamente. Ya puedes
            iniciar sesión y reportar tus incidencias con MerlinNet.
          </p>

          <Link
            to="/login"
            className={`${buttonVariants({ size: "lg", fullWidth: true })} mt-4`}
          >
            <LogIn
              aria-hidden="true"
              className="h-5 w-5"
              strokeWidth={1.75}
            />
            Ir a iniciar sesión
          </Link>
        </Card>
      )}

      {status === "error" && (
        <Card
          as="article"
          className="flex flex-col items-center gap-2 border-merlin-danger/30 p-8 text-center"
        >
          <span className={`${iconBox} border-merlin-danger/30`}>
            <XCircle
              aria-hidden="true"
              className="h-12 w-12 text-merlin-danger"
              strokeWidth={1.5}
            />
          </span>

          <h2 className="font-display text-xl font-semibold text-merlin-ink">
            No pudimos verificar tu correo
          </h2>

          <p role="alert" className="text-base leading-relaxed text-merlin-danger">
            {errorMessage || "Ocurrió un error al verificar tu correo electrónico."}
          </p>

          <div className="mt-4 flex w-full flex-col gap-3">
            {credentials && (
              <Button
                type="button"
                size="lg"
                fullWidth
                disabled={verifying}
                startIcon={
                  <RefreshCw
                    aria-hidden="true"
                    className="h-5 w-5"
                    strokeWidth={1.75}
                  />
                }
              >
                Reintentar verificación
              </Button>
            )}

            <Link
              to="/login"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                fullWidth: true,
              })}
            >
              <LogIn
                aria-hidden="true"
                className="h-5 w-5"
                strokeWidth={1.75}
              />
              Ir a iniciar sesión
            </Link>
          </div>
        </Card>
      )}
    </AuthShell>
  )
}