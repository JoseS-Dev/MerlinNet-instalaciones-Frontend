import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { CreateUserBaseDto } from "@/shared/types";
import { getPasswordStrength } from "@/shared/lib/function";
import { strengthLabels, strengthBarColors } from "@/shared/config/common";
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "@/shared/config/constant";


export interface InternalRegisterFormState {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    /** El usuario acepta los términos y condiciones. */
    acceptsTerms: boolean;
}

export type InternalRegisterFormErrors = Partial<
    Record<keyof InternalRegisterFormState, string>
>;

interface InternalRegisterFormOptions {
    /** Código de invitación validado: es el que habilita el registro. */
    invitationCode: string;
    onSubmit: (values: CreateUserBaseDto) => void;
}

// Hook que administra el formulario de registro del personal interno
export function useInternalRegisterForm({
    invitationCode,
    onSubmit,
}: InternalRegisterFormOptions) {
    const [form, setForm] = useState<InternalRegisterFormState>({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        acceptsTerms: false,
    });
    // Los errores solo se muestran después de intentar enviar
    const [attempted, setAttempted] = useState(false);

    const update = <K extends keyof InternalRegisterFormState>(
        field: K,
        value: InternalRegisterFormState[K],
    ) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());

    const errors: InternalRegisterFormErrors = useMemo(() => {
        if (!attempted) return {};

        const current: InternalRegisterFormErrors = {};

        if (form.firstName.trim() === "") current.firstName = "Escribe tu nombre.";
        if (form.lastName.trim() === "") current.lastName = "Escribe tu apellido.";
        if (form.email.trim() === "") {
            current.email = "Escribe tu correo electrónico.";
        } else if (!isValidEmail) {
            current.email = "Introduce un correo válido.";
        }
        if (form.phone.trim() !== "" && !/^[+\d][\d\s-]{6,19}$/.test(form.phone.trim())) {
            current.phone = "Introduce un teléfono válido.";
        }
        if (
            form.password.length < PASSWORD_MIN_LENGTH ||
            form.password.length > PASSWORD_MAX_LENGTH
        ) {
            current.password = `La contraseña debe tener entre ${PASSWORD_MIN_LENGTH} y ${PASSWORD_MAX_LENGTH} caracteres.`;
        }
        if (form.password !== form.confirmPassword) {
            current.confirmPassword = "Las contraseñas no coinciden.";
        }
        if (!form.acceptsTerms) {
            current.acceptsTerms = "Debes aceptar los términos y condiciones.";
        }

        return current;
    }, [attempted, form, isValidEmail]);

    const hasErrors = Object.keys(errors).length > 0;
    const canSubmit = !hasErrors && invitationCode !== "";

    const strength = getPasswordStrength(form.password) as 0 | keyof typeof strengthBarColors;
    const strengthBars = [1, 2, 3, 4].map((step) =>
        step <= strength
            ? strengthBarColors[strength as keyof typeof strengthBarColors]
            : "bg-merlin-line",
    );

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setAttempted(true);

        if (hasErrors || invitationCode === "") return;

        onSubmit({
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim() || null,
            password: form.password,
            invitationCode,
        });
    };

    return {
        form,
        errors,
        attempted,
        update,
        handleSubmit,
        canSubmit,
        strengthBars,
        strengthLabel: strengthLabels[strength],
        minLength: PASSWORD_MIN_LENGTH,
        maxLength: PASSWORD_MAX_LENGTH,
    };
}