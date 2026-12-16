import { useCallback, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { InvitationService } from "../api/auth/invitations/invitation.api";
import type { ValidateInvitationResponse } from "@/shared/types";
import type { UserRole } from "@/shared/config/enum";

const invitationService = new InvitationService();

export type InvitationValidationStatus = "idle" | "checking" | "success" | "error";

const REASON_MESSAGES: Record<
    NonNullable<ValidateInvitationResponse["reason"]>,
    string
> = {
    inexistente: "No encontramos este código. Revisa que esté bien escrito.",
    usado: "Este código ya fue utilizado para crear una cuenta.",
    revocado: "Un administrador revocó este código, ya no sirve.",
    expirado: "Este código venció. Pide uno nuevo a un administrador.",
};

// Hook que valida el código de invitación contra el endpoint público
export function useInvitationValidation() {
    const [status, setStatus] = useState<InvitationValidationStatus>("idle");
    const [role, setRole] = useState<UserRole | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const validateMutation = useMutation({
        mutationFn: (code: string) =>
            invitationService.validateInvitation(code),
    });
    const { mutateAsync } = validateMutation;

    const validate = useCallback(async (code: string) => {
        setStatus("checking");
        setErrorMessage(null);

        try {
            const response = await mutateAsync(code);
            const result = response.data;

            if (!response.success || !result) {
                setStatus("error");
                setErrorMessage(
                    "No pudimos validar el código. Revisa tu conexión e inténtalo de nuevo.",
                );
                return false;
            }

            if (result.valid) {
                setRole(result.role ?? null);
                setStatus("success");
                return true;
            }

            setStatus("error");
            setErrorMessage(
                result.reason
                    ? REASON_MESSAGES[result.reason]
                    : "El código no es válido. Revisa que esté bien escrito.",
            );
            return false;
        } catch {
            setStatus("error");
            setErrorMessage(
                "No pudimos validar el código. Revisa tu conexión e inténtalo de nuevo.",
            );
            return false;
        }
    }, [mutateAsync]);

    // Vuelve al formulario para corregir el código
    const reset = useCallback(() => {
        setStatus("idle");
        setRole(null);
        setErrorMessage(null);
    }, []);

    return { status, role, errorMessage, validate, reset };
}
