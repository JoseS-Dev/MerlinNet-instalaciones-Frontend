import { AuthShell } from "@/app/layouts/LayoutAuth"
import { Link } from "react-router-dom"
import { useState } from "react"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { useAuth } from "@/app/providers/AuthProvider"
import type { LoginUserType } from "@/shared/types/auth"
import { PasswordField } from "@/components/ui/PasswordField"
import { validateLoginUser } from "@/shared/validate/loginValidation"
import { hasValidationErrors } from "@/shared/validate/registerValidation"
import type { validationError } from "@/shared/validate/registerValidation"

const linkClass =
  "text-sm text-merlin-accent underline underline-offset-4 transition-colors duration-200 hover:text-merlin-accent-2"

export function Login(){
    const { login } = useAuth()
    const [errors, setErrors] = useState<validationError<LoginUserType>>({})
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    // Limpia el error de un campo en cuanto el usuario lo corrige
    const clearError = (field: keyof LoginUserType) => {
      setErrors((current: any) => {
        if (!current[field]) return current

        const next = { ...current }
        delete next[field]
        return next
      })
    }

    // Handle para hacer el inicio de sesión
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      setSubmitError(null)

      const formData = new FormData(event.currentTarget)
      const email = formData.get("email") as string
      const password = formData.get("password") as string

      const payyload: LoginUserType = { email, password }
      const validationErrors = validateLoginUser(payyload)
      setErrors(validationErrors)

      if (hasValidationErrors(validationErrors)) return

      setSubmitting(true)
      try{
        const response = await login(payyload)
        if(!response.success){
          const message = response.message ?? "No pudimos iniciar sesión. Revisa tus credenciales e inténtalo de nuevo."
          setSubmitError(message)
          SweetAlert.error("Error al iniciar sesión", message)
          return;
        }
        await SweetAlert.success("Inicio de sesión exitoso", "Has iniciado sesión correctamente. Redirigiendo...")
      }
      finally{
        setSubmitting(false)
      }
    }

    return (
        <AuthShell
            showLogo
            logoClassName="h-20 w-auto sm:h-32 md:h-44"
            tagline
            subtitle="Inicia sesión para reportar tus instalaciones"
            subtitleClassName="text-center text-base italic text-merlin-muted sm:text-lg lg:text-2xl"
            background="lines"
            maxWidth="lg"
        >
            <Card className="w-full p-7 sm:p-10">
                <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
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
                      invalid={Boolean(errors.email)}
                      onChange={() => clearError("email")}
                    />
                  </Field>

                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <label htmlFor="password" className="text-sm text-merlin-muted">
                        Contraseña
                        <span aria-hidden="true" className="ml-0.5 text-merlin-danger">
                          *
                        </span>
                      </label>

                      <Link to="/recuperar-contraseña" className={linkClass}>
                        ¿Olvidaste tu contraseña?
                      </Link>
                    </div>

                    <PasswordField
                      id="password"
                      name="password"
                      autoComplete="current-password"
                      placeholder="Tu contraseña"
                      error={errors.password}
                      invalid={Boolean(errors.password)}
                      onChange={() => clearError("password")}
                    />
                  </div>

                  <div className="flex flex-col gap-4">
                    {submitError && (
                      <p
                        role="alert"
                        className="rounded-merlin border border-merlin-danger/40
                        bg-merlin-danger-soft px-4 py-3 text-sm leading-relaxed
                        text-merlin-danger"
                      >
                        {submitError}
                      </p>
                    )}

                    <p className="text-center text-sm text-merlin-muted">
                      ¿No tienes una cuenta para reportar?{" "}
                      <Link
                        to="/registro"
                        className="font-medium text-merlin-accent underline underline-offset-4 transition-colors 
                        duration-200 hover:text-merlin-accent-2"
                      >
                        Regístrate
                      </Link>
                    </p>

                    <Button
                      type="submit"
                      size="lg"
                      fullWidth
                      isLoading={submitting}
                      loadingLabel="Iniciando sesión…"
                    >
                      Iniciar sesión
                    </Button>
                  </div>
                </form>
                </Card>
        </AuthShell>
    )
}