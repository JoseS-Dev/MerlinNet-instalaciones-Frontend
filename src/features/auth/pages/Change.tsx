import { Link } from "react-router-dom"
import { CheckCircle2 } from "lucide-react"
import { AuthShell } from "@/app/layouts/LayoutAuth"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/shared/ui/buttonVariants"
import { Card } from "@/components/ui/Card"
import { usePasswordForm } from "@/features/auth/hooks/usePasswordForm"
import { PasswordField } from "@/components/ui/PasswordField"
import { PasswordStrength } from "@/components/ui/PasswordStrength"

export function Change() {
  const form = usePasswordForm({
    method: "sendResetPasswordEmail",
    invalidLinkMessage:
      "El enlace es inválido o ha expirado. Solicita uno nuevo desde la recuperación de contraseña.",
    submitErrorMessage:
      "Ocurrió un error al restablecer la contraseña. Vuelve a intentarlo.",
  })

  return (
    <AuthShell
      showLogo
      logoClassName="h-20 w-auto sm:h-32 md:h-44"
      tagline
      title="Restablecer contraseña"
      subtitle="Crea una nueva contraseña para tu cuenta."
      subtitleClassName="text-base leading-relaxed text-merlin-muted sm:text-lg"
      headerAlign="center"
      background="corners"
      maxWidth="lg"
    >
      {!form.done && (
        <Card className="w-full p-6 sm:p-8">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-lg font-semibold text-merlin-ink">
                Elige tu nueva contraseña
              </h2>

              <p className="text-base leading-relaxed text-merlin-muted">
                Crea una contraseña segura. Debe tener al menos{" "}
                <span className="font-semibold text-merlin-ink">8 caracteres</span>{" "}
                e incluir mayúsculas, números y símbolos para ser robusta.
              </p>
            </div>

            {!form.hasCredentials && (
              <p
                role="alert"
                className="rounded-merlin border border-merlin-danger/40 bg-merlin-danger-soft px-4 py-3 text-sm leading-relaxed text-merlin-danger"
              >
                El enlace es inválido o ha expirado. Solicita uno nuevo desde la
                recuperación de contraseña.
              </p>
            )}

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
                id="password"
                label="Nueva contraseña"
                autoComplete="new-password"
                placeholder="Tu nueva contraseña"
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
                id="confirmPassword"
                label="Confirmar contraseña"
                autoComplete="new-password"
                placeholder="Repite tu contraseña"
                value={form.confirm}
                onChange={(e) => form.setConfirm(e.target.value)}
                error={form.matchError ? "Las contraseñas no coinciden." : undefined}
              />

              <Button
                type="submit"
                size="lg"
                fullWidth
                disabled={!form.canSubmit}
              >
                {form.loading ? "Restableciendo..." : "Restablecer contraseña"}
              </Button>
            </form>

            <p className="text-center text-sm text-merlin-muted">
              ¿Cambiaste de opinión?{" "}
              <Link
                to="/login"
                className="font-medium text-merlin-accent underline underline-offset-4 transition-colors 
                duration-200 hover:text-merlin-accent-2"
              >
                Volver a iniciar sesión
              </Link>
            </p>
          </div>
        </Card>
      )}

      {form.done && (
        <Card className="flex w-full flex-col items-center gap-5 border-merlin-accent/40 p-6 text-center sm:p-8">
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
            <h2 className="font-display text-xl font-semibold text-merlin-ink">
              Contraseña actualizada
            </h2>

            <p className="text-base leading-relaxed text-merlin-muted">
              Tu nueva contraseña ya está activa. Ya puedes iniciar sesión con
              ella.
            </p>
          </div>

          <Link
            to="/login"
            className={buttonVariants({ size: "lg", fullWidth: true })}
          >
            Iniciar sesión
          </Link>
        </Card>
      )}
    </AuthShell>
  )
}