import { Link } from "react-router-dom"
import { CheckCircle2, LogIn, MailWarning } from "lucide-react"
import { AuthShell } from "@/app/layouts/LayoutAuth"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/shared/ui/buttonVariants"
import { Card } from "@/components/ui/Card"
import { PasswordField } from "@/components/ui/PasswordField"
import { PasswordStrength } from "@/components/ui/PasswordStrength"
import { usePasswordForm } from "@/features/auth/hooks/usePasswordForm"

// Oculta parte del correo para que el usuario sepa de qué cuenta se trata
function maskEmail(email: string) {
  const [name, domain] = email.split("@")
  if (!domain) return email
  return `${name.slice(0, 1)}${"*".repeat(Math.max(name.length - 1, 2))}@${domain}`
}

export function Set() {
  const form = usePasswordForm({
    method: "sendSetPasswordEmail",
    invalidLinkMessage:
      "El enlace no es válido o ya expiró. Pide a tu administrador que te envíe un enlace nuevo.",
    submitErrorMessage:
      "Ocurrió un error al establecer la contraseña. Vuelve a intentarlo.",
  })

  return (
    <AuthShell
      showLogo
      logoClassName="h-20 w-auto sm:h-32 md:h-44"
      tagline
      title="Crea tu contraseña"
      subtitle="Tu cuenta fue creada por un administrador. Elige la contraseña con la que vas a entrar."
      subtitleClassName="text-base leading-relaxed text-merlin-muted sm:text-lg"
      headerAlign="center"
      background="lines"
      maxWidth="lg"
    >
      {!form.hasCredentials && (
        <Card
          as="article"
          className="flex w-full flex-col items-center gap-5 p-6 text-center sm:p-8"
        >
          <span className="grid h-16 w-16 place-items-center rounded-merlin border border-merlin-danger/30 bg-merlin-bg">
            <MailWarning
              aria-hidden="true"
              className="h-8 w-8 text-merlin-danger"
              strokeWidth={1.5}
            />
          </span>

          <div className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold text-merlin-ink">
              Enlace inválido
            </h2>

            <p className="text-base leading-relaxed text-merlin-muted">
              Este enlace no es válido o ya expiró. Pide a tu administrador que
              te envíe uno nuevo.
            </p>
          </div>

          <Link
            to="/login"
            className={buttonVariants({ variant: "outline", size: "lg", fullWidth: true })}
          >
            Ir a iniciar sesión
          </Link>
        </Card>
      )}

      {form.hasCredentials && form.done && (
        <Card
          as="article"
          className="flex w-full flex-col items-center gap-5 border-merlin-accent/40 p-6 text-center sm:p-8"
        >
          <span className="grid h-16 w-16 place-items-center rounded-merlin border border-merlin-line bg-merlin-bg">
            <CheckCircle2
              aria-hidden="true"
              className="h-8 w-8 text-merlin-accent"
              strokeWidth={1.5}
            />
          </span>

          <div className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold text-merlin-ink">
              Contraseña establecida
            </h2>

            <p className="text-base leading-relaxed text-merlin-muted">
              Tu contraseña ya está activa. Falta confirmar tu correo: abre el
              mensaje de verificación que te enviamos para poder iniciar
              sesión.
            </p>
          </div>

          <Link
            to="/login"
            className={buttonVariants({ size: "lg", fullWidth: true })}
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

      {form.hasCredentials && !form.done && (
        <Card className="w-full p-6 sm:p-8">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <p className="text-sm text-merlin-muted">
                Vas a establecer la contraseña de{" "}

                <span className="font-medium text-merlin-ink">
                  {maskEmail(form.email)}
                </span>
              </p>
            </div>

            {form.error && (
              <p
                role="alert"
                className="rounded-merlin border border-merlin-danger/40 bg-merlin-danger-soft px-4 py-3 text-sm leading-relaxed text-merlin-danger"
              >
                {form.error}
              </p>
            )}

            <form className="flex flex-col gap-6" onSubmit={form.handleSubmit}>
              <PasswordField
                id="set-password"
                label="Contraseña"
                autoComplete="new-password"
                placeholder="Elige tu contraseña"
                maxLength={form.maxLength}
                value={form.password}
                onChange={(e) => form.setPassword(e.target.value)}
                error={
                  form.lengthError
                    ? `La contraseña debe tener entre ${form.minLength} y ${form.maxLength} caracteres.`
                    : undefined
                }
              />

              <PasswordStrength
                bars={form.strengthBars}
                label={form.strengthLabel}
              />

              <PasswordField
                id="set-confirm-password"
                label="Confirmar contraseña"
                autoComplete="new-password"
                placeholder="Repite tu contraseña"
                maxLength={form.maxLength}
                value={form.confirm}
                onChange={(e) => form.setConfirm(e.target.value)}
                error={form.matchError ? "Las contraseñas no coinciden." : undefined}
              />

              <Button
                type="submit"
                size="lg"
                fullWidth
                disabled={!form.canSubmit}
                isLoading={form.loading}
                loadingLabel="Guardando..."
              >
                Establecer contraseña
              </Button>
            </form>

            <p className="text-center text-sm text-merlin-muted">
              ¿Ya tienes una cuenta?{" "}
              <Link
                to="/login"
                className="font-medium text-merlin-accent underline underline-offset-4 transition-colors duration-200 hover:text-merlin-accent-2"
              >
                Iniciar sesión
              </Link>
            </p>
          </div>
        </Card>
      )}
    </AuthShell>
  )
}