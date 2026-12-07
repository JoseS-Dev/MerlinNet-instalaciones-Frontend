import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { useMailer } from "./mailer/useMailer";
import { getPasswordStrength } from "@/shared/lib/function";
import { strengthLabels, strengthBarColors } from "@/shared/config/common";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "@/shared/config/constant";
import type { PasswordFormOptions, PasswordStrength } from "@/shared/config/common";

// Hook que administra el estado y el envío de un formulario de contraseña
// con credenciales de enlace (restablecer o establecer contraseña por primera vez)
export function usePasswordForm({
    method,
    invalidLinkMessage,
    submitErrorMessage,
    minLength = PASSWORD_MIN_LENGTH,
    maxLength = PASSWORD_MAX_LENGTH,
}: PasswordFormOptions) {
    const [searchParams, setSearchParams] = useSearchParams();
    const mailer = useMailer();
    const { loading } = mailer;
    const submitPassword = mailer[method];

    // El email y el token llegan por la URL del enlace enviado por correo
    const [credentials] = useState(() => ({
        email: searchParams.get("email") ?? "",
        token: searchParams.get("token") ?? "",
    }));

    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [attempted, setAttempted] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Evita enviar dos veces si se presiona el botón repetidamente
    const submittingRef = useRef(false);
    const cleanedRef = useRef(false);

    // Elimina los parámetros sensibles (email y token) de la URL por seguridad
    useEffect(() => {
        if (cleanedRef.current) return;
        cleanedRef.current = true;
        setSearchParams({}, { replace: true });
    }, [setSearchParams]);

    // Sin email y token el enlace no sirve para establecer la contraseña
    const hasCredentials = credentials.email !== "" && credentials.token !== "";

    const strength = getPasswordStrength(password);
    const strengthLabel = strengthLabels[strength];
    const strengthBars = [1, 2, 3, 4].map((step) =>
        step <= strength
            ? strengthBarColors[strength as Exclude<PasswordStrength, 0>]
            : "bg-merlin-line",
    );

    // Los errores de campo solo se muestran después de intentar enviar
    const lengthError =
        attempted &&
        password.length > 0 &&
        (password.length < minLength || password.length > maxLength);
    const matchError = attempted && password !== confirm;
    const canSubmit = hasCredentials && !loading;

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAttempted(true);
        setError(null);

        if (
            password.length < minLength ||
            password.length > maxLength ||
            password !== confirm
        )
            return;
        if (submittingRef.current) return;

        if (!hasCredentials) {
            setError(invalidLinkMessage);
            return;
        }

        submittingRef.current = true;

        const result = await submitPassword({
            email: credentials.email,
            token: credentials.token,
            newPassword: password,
        });

        submittingRef.current = false;

        if (result.success) {
            setDone(true);
            setPassword("");
            setConfirm("");
            return;
        }

        setError(result.message ?? submitErrorMessage);
    };

    return {
        password,
        confirm,
        attempted,
        done,
        error,
        loading,
        strength,
        strengthLabel,
        strengthBars,
        lengthError,
        matchError,
        canSubmit,
        hasCredentials,
        email: credentials.email,
        minLength,
        maxLength,
        handleSubmit,
        setPassword,
        setConfirm,
    };
}