import { useMutation } from "@tanstack/react-query";
import { MailerServices } from "@/features/auth/api/mailer/mail.api";
import type {
  MailerParams,
  ResetPasswordSchema,
  ApiResponse,
} from "@/shared/types";

const mailerService = new MailerServices();

// Ejecuta una mutación y devuelve siempre el mismo resultado que esperan las vistas
async function runMailMutation<TArg>(
  action: (arg: TArg) => Promise<ApiResponse<null>>,
  arg: TArg,
  fallbackMessage: string,
) {
  try {
    const response = await action(arg);
    return {
      success: response.success,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : fallbackMessage;
    return { success: false, data: null, message };
  }
}

// Hook personalizado para el envio de correos
export function useMailer() {
  const welcomeMutation = useMutation({
    mutationFn: (param: MailerParams) =>
      mailerService.sendWelcomeEmail(param),
  });

  const forgotMutation = useMutation({
    mutationFn: (email: string) =>
      mailerService.sendForgotPasswordEmail(email),
  });

  const resetMutation = useMutation({
    mutationFn: (data: ResetPasswordSchema) =>
      mailerService.sendResetPasswordEmail(data),
  });

  const setPasswordMutation = useMutation({
    mutationFn: (data: ResetPasswordSchema) =>
      mailerService.sendSetPasswordEmail(data),
  });

  const sendWelcomeEmail = (param: MailerParams) =>
    runMailMutation(
      (value: MailerParams) => welcomeMutation.mutateAsync(value),
      param,
      "Error al enviar el correo de bienvenida",
    );

  const sendForgotPasswordEmail = (email: string) =>
    runMailMutation(
      (value: string) => forgotMutation.mutateAsync(value),
      email,
      "Error al enviar el correo de recuperación",
    );

  const sendResetPasswordEmail = (data: ResetPasswordSchema) =>
    runMailMutation(
      (value: ResetPasswordSchema) => resetMutation.mutateAsync(value),
      data,
      "Error al enviar el correo de reseteo de contraseña",
    );

  const sendSetPasswordEmail = (data: ResetPasswordSchema) =>
    runMailMutation(
      (value: ResetPasswordSchema) => setPasswordMutation.mutateAsync(value),
      data,
      "Error al enviar el correo de establecimiento de contraseña",
    );

  const loading =
    welcomeMutation.isPending ||
    forgotMutation.isPending ||
    resetMutation.isPending ||
    setPasswordMutation.isPending;

  const error =
    welcomeMutation.error ||
    forgotMutation.error ||
    resetMutation.error ||
    setPasswordMutation.error;

  return {
    loading,
    error:
      error instanceof Error ? error.message : error ? "Error al enviar el correo" : null,
    sendWelcomeEmail,
    sendForgotPasswordEmail,
    sendResetPasswordEmail,
    sendSetPasswordEmail,
  };
}
