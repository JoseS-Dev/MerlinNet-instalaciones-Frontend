import { EMAIL_REGEX } from "./registerValidation";
import type { validationError } from "./registerValidation";

export const validateForgotPassword = (data: { email: string }): validationError<{ email: string }> => {
  const errors: validationError<{ email: string }> = {};

  if (!data.email) {
    errors.email = "El correo electrónico es obligatorio";
  } else if (!EMAIL_REGEX.test(data.email)) {
    errors.email = "El correo electrónico no es válido";
  }

  return errors;
};