import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BadgeCheck,
  ChevronLeft,
  Handshake,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { AuthShell } from "@/app/layouts/LayoutAuth";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CheckBox } from "@/components/ui/CheckBox";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { PasswordField } from "@/components/ui/PasswordField";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { SweetAlert } from "@/shared/ui/SweetAlert";
import { useUserMutations } from "../hooks/auth/users/useUsers";
import { useInternalRegisterForm } from "../hooks/useRegisterForm";
import { useInvitationValidation } from "../hooks/useInvitationValidation";
import { InvitationCodeInput } from "../components/Validate/InvitationCodeInput";
import { StepIndicator } from "../components/Register/StepIndicator";
import { UserRole } from "@/shared/config/enum";
import type { CreateUserBaseDto } from "@/shared/types";
import {
  INVITATION_CODE_LENGTH,
  buildInvitationCode,
  extractInvitationCodeChars,
} from "@/shared/lib/function";
import { STEPS, toSlots } from "@/shared/config/marketing";
import { ROLE_LABEL } from "@/shared/config/common";

// Icono con el que se presenta cada rol durante el registro
const ROLE_ICONS: Record<UserRole, LucideIcon> = {
  [UserRole.Administrador]: ShieldCheck,
  [UserRole.Tecnico]: Wrench,
  [UserRole.Vendedor]: Handshake,
};

const legalLinkClass =
  "text-merlin-accent underline underline-offset-4 transition-colors duration-200 hover:text-merlin-accent-2";

const linkClass =
  "font-medium text-merlin-accent underline underline-offset-4 transition-colors duration-200 hover:text-merlin-accent-2";

export function Register() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { createBaseUser, loading: creatingUser } = useUserMutations();
  const { status, role, errorMessage, validate, reset } =
    useInvitationValidation();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [step, setStep] = useState<"code" | "data">("code");
  const [slots, setSlots] = useState<string[]>(() =>
    toSlots(extractInvitationCodeChars(searchParams.get("code") ?? "")),
  );

  // Código ya validado: habilita el paso de datos
  const [invitationCode, setInvitationCode] = useState<string | null>(null);

  const readUrlRef = useRef(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const isChecking = status === "checking";
  const isComplete = slots.every(Boolean);
  const code = buildInvitationCode(slots.join(""));
  const roleLabel = role ? (ROLE_LABEL[role] ?? role) : "Invitado";
  const RoleIcon = role ? ROLE_ICONS[role] : User;

  // El código llega en la URL: se limpia y se valida automáticamente
  useEffect(() => {
    if (readUrlRef.current) return;
    readUrlRef.current = true;

    const incoming = searchParams.get("code") ?? "";
    setSearchParams({}, { replace: true });

    const incomingChars = extractInvitationCodeChars(incoming);

    if (incomingChars.length === INVITATION_CODE_LENGTH) {
      void validate(buildInvitationCode(incomingChars.join("")));
    }
  }, [searchParams, setSearchParams, validate]);

  // Al validarse el código, se avanza al paso de datos
  useEffect(() => {
    if (status !== "success") return;

    setInvitationCode(code);
    setStep("data");
  }, [status, code]);

  // Al cambiar de paso, el foco pasa al encabezado para que el lector de
  // pantalla anuncie el cambio de sección
  useEffect(() => {
    if (step !== "data") return;

    titleRef.current?.focus();
  }, [step]);

  const handleSlotsChange = useCallback(
    (next: string[]) => {
      setSlots(next);
      if (status === "error") reset();
    },
    [status, reset],
  );

  const handleValidateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isComplete || isChecking) return;

    void validate(code);
  };

  const handleRegister = async (values: CreateUserBaseDto) => {
    setSubmitError(null);

    const result = await createBaseUser(values);

    if (!result.success) {
      const message =
        result.message ??
        "No pudimos completar tu registro. Revisa los datos e inténtalo de nuevo.";
      setSubmitError(message);
      SweetAlert.error("Error al registrar", message);
      return;
    }

    await SweetAlert.success(
      "Registro exitoso",
      "Tu cuenta fue creada correctamente. Revisa tu correo para verificar tu cuenta.",
    );
    window.location.assign("/login");
  };

  const form = useInternalRegisterForm({
    invitationCode: invitationCode ?? "",
    onSubmit: handleRegister,
  });

  const handleRegisterSubmit = (event: FormEvent<HTMLFormElement>) => {
    form.handleSubmit(event);
  };

  // Permite volver al paso del código para corregirlo
  const handleBackToCode = () => {
    setStep("code");
    setInvitationCode(null);
    reset();
  };

  return (
    <AuthShell
      showLogo
      tagline
      title="Registro de usuario interno"
      titleClassName="max-w-xl text-xl sm:text-3xl lg:text-2xl"
      subtitle="Solo el personal invitado puede crear su cuenta. Valida tu código y completa tus datos."
      subtitleClassName="text-base leading-relaxed text-merlin-muted sm:text-lg"
      background="corners"
      maxWidth="2xl"
      paddingY="md"
      className="lg:max-w-5xl"
    >
      <StepIndicator
        steps={STEPS}
        current={step === "code" ? 0 : 1}
        completed={step === "data" ? [0] : []}
      />

      {step === "code" ? (
        <Card className="w-full p-6 sm:p-8">
          <form className="flex flex-col gap-6" onSubmit={handleValidateSubmit}>
            <div className="flex flex-col items-center gap-3 text-center">
              <span
                aria-hidden="true"
                className="grid h-14 w-14 place-items-center rounded-merlin border
                border-merlin-accent/30 bg-merlin-accent-soft text-merlin-accent"
              >
                <ShieldCheck className="h-7 w-7" strokeWidth={1.5} />
              </span>

              <div className="flex flex-col gap-1">
                <h2 className="font-display text-xl font-semibold text-merlin-ink">
                  Ingresa tu código
                </h2>

                <p className="text-sm leading-relaxed text-merlin-muted">
                  Tiene el formato{" "}
                  <span className="font-mono text-xs font-semibold text-merlin-ink">
                    MLN-XXXX-XXXX
                  </span>
                  . Puedes escribirlo o pegar el código completo.
                </p>
              </div>
            </div>

            <InvitationCodeInput
              chars={slots}
              onChange={handleSlotsChange}
              disabled={isChecking}
              invalid={status === "error"}
            />

            {status === "error" && errorMessage && (
              <p
                role="alert"
                className="rounded-merlin border border-merlin-danger/30 bg-merlin-danger-soft
                px-3.5 py-2.5 text-center text-sm leading-relaxed text-merlin-danger"
              >
                {errorMessage}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              disabled={!isComplete}
              isLoading={isChecking}
              loadingLabel="Validando…"
            >
              Validar código
            </Button>

            <p className="text-center text-sm text-merlin-muted">
              ¿No tienes un código?{" "}
              <Link to="/login" className={linkClass}>
                Ir a iniciar sesión
              </Link>
            </p>
          </form>
        </Card>
      ) : (
        <Card className="w-full p-4 sm:p-8">
          <form onSubmit={handleRegisterSubmit} noValidate className="flex flex-col gap-6">
            {/* Contexto de la invitación: el rol lo define el código */}
            <div className="flex items-center gap-4 rounded-merlin border border-merlin-accent/30 bg-merlin-accent-soft px-4 py-3">
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-merlin bg-merlin-accent text-merlin-surface"
              >
                <RoleIcon className="h-5 w-5" strokeWidth={1.75} />
              </span>

              <div className="flex min-w-0 flex-col">
                <p className="text-xs uppercase tracking-wide text-merlin-muted">
                  Tu invitación es para el rol
                </p>
                <p className="font-display text-base font-semibold text-merlin-ink">
                  {roleLabel}
                </p>
              </div>

              <BadgeCheck
                aria-hidden="true"
                className="ml-auto h-5 w-5 shrink-0 text-merlin-accent"
                strokeWidth={1.75}
              />
            </div>

            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h2
                  ref={titleRef}
                  tabIndex={-1}
                  className="font-display text-lg font-semibold text-merlin-ink outline-none"
                >
                  Tus datos
                </h2>

                <p className="text-sm leading-relaxed text-merlin-muted lg:text-base">
                  Usa el mismo correo corporativo con el que trabajarás en
                  MerlinNet. El código de invitación ya fue validado.
                </p>
              </div>

              {/* Nombre y apellido en línea; el resto de campos apilados */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-2">
                <Field
                  label="Nombre"
                  htmlFor="firstName"
                  error={form.errors.firstName}
                  required
                >
                  <Input
                    id="firstName"
                    name="firstName"
                    autoComplete="given-name"
                    placeholder="Tu nombre"
                    value={form.form.firstName}
                    onChange={(e) => form.update("firstName", e.target.value)}
                    invalid={Boolean(form.errors.firstName)}
                    startIcon={
                      <User
                        aria-hidden="true"
                        className="h-4 w-4 text-merlin-faint"
                        strokeWidth={1.75}
                      />
                    }
                  />
                </Field>

                <Field
                  label="Apellido"
                  htmlFor="lastName"
                  error={form.errors.lastName}
                  required
                >
                  <Input
                    id="lastName"
                    name="lastName"
                    autoComplete="family-name"
                    placeholder="Tu apellido"
                    value={form.form.lastName}
                    onChange={(e) => form.update("lastName", e.target.value)}
                    invalid={Boolean(form.errors.lastName)}
                  />
                </Field>
              </div>

              {/* Correo y teléfono comparten fila */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-x-2">
                <Field
                  label="Correo electrónico"
                  htmlFor="email"
                  error={form.errors.email}
                  required
                >
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="tu@merlinnet.com.ve"
                    value={form.form.email}
                    onChange={(e) => form.update("email", e.target.value)}
                    invalid={Boolean(form.errors.email)}
                    startIcon={
                      <Mail
                        aria-hidden="true"
                        className="h-4 w-4 text-merlin-faint"
                        strokeWidth={1.75}
                      />
                    }
                  />
                </Field>

                <Field
                  label="Número de teléfono"
                  htmlFor="phone"
                  error={form.errors.phone}
                  hint="Opcional. Nos ayuda a contactarte si hay novedades."
                >
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+58 414 000 0000"
                    value={form.form.phone}
                    onChange={(e) => form.update("phone", e.target.value)}
                    invalid={Boolean(form.errors.phone)}
                    startIcon={
                      <Phone
                        aria-hidden="true"
                        className="h-4 w-4 text-merlin-faint"
                        strokeWidth={1.75}
                      />
                    }
                  />
                </Field>
              </div>

              {/* Contraseña y confirmación comparten fila; la fuerza queda bajo la primera */}
              <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 sm:gap-x-2">
                <div className="flex min-w-0 flex-col gap-3">
                  <PasswordField
                    id="password"
                    name="password"
                    label="Contraseña"
                    autoComplete="new-password"
                    placeholder="Elige tu contraseña"
                    maxLength={form.maxLength}
                    required
                    value={form.form.password}
                    onChange={(e) => form.update("password", e.target.value)}
                    error={form.errors.password}
                    invalid={Boolean(form.errors.password)}
                  />

                  <PasswordStrength
                    bars={form.strengthBars}
                    label={form.strengthLabel}
                  />
                </div>

                <PasswordField
                  id="confirmPassword"
                  name="confirmPassword"
                  label="Repetir contraseña"
                  autoComplete="new-password"
                  placeholder="Repite tu contraseña"
                  maxLength={form.maxLength}
                  required
                  value={form.form.confirmPassword}
                  onChange={(e) => form.update("confirmPassword", e.target.value)}
                  error={form.errors.confirmPassword}
                  invalid={Boolean(form.errors.confirmPassword)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-5 border-t border-merlin-line pt-6">
              <label
                htmlFor="terms"
                className="flex cursor-pointer items-start justify-center gap-3
                text-sm leading-relaxed text-merlin-muted"
              >
                <span className="pt-0.5">
                  <CheckBox
                    id="terms"
                    name="terms"
                    checked={form.form.acceptsTerms}
                    onChange={(e) => form.update("acceptsTerms", e.target.checked)}
                    invalid={Boolean(form.errors.acceptsTerms)}
                  />
                </span>

                <span>
                  Acepto los{" "}
                  <Link to="/terminos" className={legalLinkClass}>
                    Términos y condiciones
                  </Link>{" "}
                  y la{" "}
                  <Link to="/politicas" className={legalLinkClass}>
                    Política de privacidad
                  </Link>{" "}
                  de MerlinNet.
                </span>
              </label>

              {form.errors.acceptsTerms && (
                <p role="alert" className="text-center text-xs text-merlin-danger">
                  {form.errors.acceptsTerms}
                </p>
              )}

              <div className="flex flex-col gap-4">
                {form.attempted && Object.keys(form.errors).length > 0 && (
                  <p
                    role="alert"
                    className="rounded-merlin bg-merlin-danger-soft px-4 py-3
                    text-center text-sm text-merlin-danger"
                  >
                    Revisa los campos marcados en rojo para continuar.
                  </p>
                )}

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-merlin bg-merlin-danger-soft px-4 py-3
                    text-center text-sm text-merlin-danger"
                  >
                    {submitError}
                  </p>
                )}

                <p className="text-center text-sm text-merlin-muted">
                  ¿Ya tienes una cuenta?{" "}
                  <Link
                    to="/login"
                    className="font-medium text-merlin-accent underline underline-offset-4
                    transition-colors duration-200 hover:text-merlin-accent-2"
                  >
                    Inicia sesión
                  </Link>
                </p>

                <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-center">
                  <Button
                    type="submit"
                    size="lg"
                    fullWidth
                    isLoading={creatingUser}
                    loadingLabel="Registrando…"
                  >
                    Crear mi cuenta
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="lg"
                    fullWidth
                    onClick={handleBackToCode}
                    startIcon={
                      <ChevronLeft
                        aria-hidden="true"
                        className="h-5 w-5"
                        strokeWidth={1.75}
                      />
                    }
                  >
                    Cambiar el código
                  </Button>
                </div>
              </div>
            </div>
          </form>
        </Card>
      )}
    </AuthShell>
  );
}
