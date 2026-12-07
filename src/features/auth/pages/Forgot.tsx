import { Link } from "react-router-dom"
import { CheckCircle2 } from "lucide-react"
import { AuthShell } from "@/app/layouts/LayoutAuth"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { useState } from "react"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { useMailer } from "../hooks/mailer/useMailer"
import type { validationError } from "@/shared/validate/registerValidation"
import { hasValidationErrors } from "@/shared/validate/registerValidation"
import { validateForgotPassword } from "@/shared/validate/forgotValidation"

type ForgotForm = { email: string }

export function Forgot() {
  const [email, setEmail] = useState("")
  const [errors, setErrors] = useState<validationError<ForgotForm>>({})
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { sendForgotPasswordEmail } = useMailer()

  // Se envia el correo con el código de recuperación de contraseña
  const sendCode = async (): Promise<boolean> => {
    setError(null)

    const validatedErrors = validateForgotPassword({ email: email.trim() })
    setErrors(validatedErrors)
    if (hasValidationErrors(validatedErrors)) return false

    setLoading(true)

    try {
      const response = await sendForgotPasswordEmail(email.trim())
      if (!response.success) {
        throw new Error("Error al enviar el correo de recuperación")
      }
      return true
    } catch {
      setError(
        "No pudimos enviar el correo de recuperación. Verifica tu conexión e inténtalo de nuevo.",
      )
      return false
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const success = await sendCode()
    if (!success) return

    setSent(true)
    SweetAlert.success(
      "Correo enviado",
      "Se ha enviado un correo con el enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.",
    )
  }

  const handleResend = async () => {
    const success = await sendCode()
    if (!success) return

    SweetAlert.success(
      "Correo reenviado",
      "Se ha reenviado un correo con el enlace para restablecer tu contraseña. Revisa tu bandeja de entrada.",
    )
  }

  return (
    <AuthShell showLogo tagline background="lines" maxWidth="md">
      <Card className="w-full p-6 sm:p-8">
        {!sent && (
          <form
            className="flex flex-col gap-5"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="flex flex-col gap-2">
              <h1 className="font-serif text-2xl italic text-merlin-ink sm:text-3xl">
                Recupera tu contraseña
              </h1>

              <p className="text-base leading-relaxed text-merlin-muted">
                Escribe el correo con el que registraste tu cuenta y te
                enviaremos un enlace para crear una nueva contraseña.
              </p>
            </div>

            <Field
              label="Correo electrónico"
              htmlFor="email"
              error={errors.email}
              required
            >
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                className="h-11"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setErrors({})
                }}
                invalid={Boolean(errors.email)}
              />
            </Field>

            {error && (
              <p
                role="alert"
                className="rounded-merlin border border-merlin-danger/40 bg-merlin-danger-soft px-4 py-3 text-sm leading-relaxed text-merlin-danger"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="md"
              fullWidth
              className="mt-1"
              isLoading={loading}
              loadingLabel="Enviando…"
            >
              Enviar correo
            </Button>
          </form>
        )}

        {sent && (
          <div className="flex flex-col items-center gap-5 text-center">
            <span
              className="grid h-16 w-16 place-items-center rounded-merlin border
              border-merlin-line bg-merlin-bg"
            >
              <CheckCircle2
                aria-hidden="true"
                className="h-8 w-8 text-merlin-accent"
                strokeWidth={1.5}
              />
            </span>

            <div className="flex flex-col gap-2">
              <h1 className="font-serif text-2xl italic text-merlin-ink sm:text-3xl">
                Revisa tu correo
              </h1>

              <p className="text-base leading-relaxed text-merlin-muted">
                Si{" "}
                <span className="font-medium text-merlin-ink">
                  {email.trim()}
                </span>{" "}
                está registrado, recibirás un enlace para crear una nueva
                contraseña. Revisa también tu carpeta de spam.
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="w-full rounded-merlin border border-merlin-danger/40 bg-merlin-danger-soft px-4 py-3 text-sm leading-relaxed text-merlin-danger"
              >
                {error}
              </p>
            )}

            <div className="flex w-full flex-col gap-3">
              <Button
                type="button"
                variant="secondary"
                size="md"
                fullWidth
                isLoading={loading}
                loadingLabel="Reenviando…"
                onClick={handleResend}
              >
                Reenviar correo
              </Button>

              <Link
                to="/login"
                className="text-sm text-merlin-accent underline underline-offset-4 transition-colors duration-200 hover:text-merlin-accent-2"
              >
                Volver a iniciar sesión
              </Link>
            </div>
          </div>
        )}
      </Card>
    </AuthShell>
  )
}