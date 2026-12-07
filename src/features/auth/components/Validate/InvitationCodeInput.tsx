import { useRef } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { cn } from "@/shared/lib/cn";
import {
    INVITATION_CODE_LENGTH,
    extractInvitationCodeChars,
} from "@/shared/lib/function";


const CODE_GROUPS = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
];

interface InvitationCodeInputProps {
    chars: string[];
    onChange: (chars: string[]) => void;
    disabled?: boolean;
    invalid?: boolean;
}

// Casillas del código de invitación (MLN-XXXX-XXXX)
export function InvitationCodeInput({
    chars,
    onChange,
    disabled = false,
    invalid = false,
}: InvitationCodeInputProps) {
    const inputs = useRef<Array<HTMLInputElement | null>>([]);
    const slots = Array.from(
        { length: INVITATION_CODE_LENGTH },
        (_, index) => chars[index] ?? "",
    );

    const focusSlot = (index: number) => {
        const target = inputs.current[Math.max(0, Math.min(index, INVITATION_CODE_LENGTH - 1))];
        target?.focus();
        target?.select();
    };

    // Escribe uno o varios caracteres desde la posición actual
    const fillFrom = (index: number, raw: string) => {
        const value = raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
        const next = [...slots];

        if (!value) {
            next[index] = "";
            onChange(next);
            return;
        }

        for (let offset = 0; offset < value.length; offset++) {
            const position = index + offset;
            if (position >= INVITATION_CODE_LENGTH) break;
            next[position] = value[offset];
        }

        onChange(next);
        focusSlot(index + value.length);
    };

    const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Backspace" && !slots[index] && index > 0) {
            event.preventDefault();
            const next = [...slots];
            next[index - 1] = "";
            onChange(next);
            focusSlot(index - 1);
            return;
        }

        if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault();
            focusSlot(index - 1);
        }

        if (event.key === "ArrowRight" && index < INVITATION_CODE_LENGTH - 1) {
            event.preventDefault();
            focusSlot(index + 1);
        }
    };

    // Al pegar, se acepta el código completo (con o sin prefijo y guiones)
    const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
        const pasted = event.clipboardData.getData("text");

        if (!pasted.trim()) return;

        event.preventDefault();

        const cleaned = extractInvitationCodeChars(pasted);

        if (cleaned.length === 0) return;

        const next = [...slots];

        cleaned.forEach((char, offset) => {
            const position = index + offset;
            if (position >= INVITATION_CODE_LENGTH) return;
            next[position] = char;
        });

        onChange(next);
        focusSlot(index + cleaned.length);
    };

    return (
        <div className="flex flex-col items-center gap-2">
            <div
                role="group"
                aria-label="Código de invitación"
                className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 sm:flex-nowrap sm:gap-x-2"
            >
                {/* Prefijo fijo del código */}
                <span
                    aria-hidden="true"
                    className="flex h-12 items-center rounded-merlin border border-merlin-line 
                    bg-merlin-surface-alt px-2.5 font-mono text-sm font-semibold text-merlin-muted 
                    sm:h-14 sm:px-3"
                >
                    MLN
                </span>

                {CODE_GROUPS.map((group, groupIndex) => (
                    <div
                        key={groupIndex}
                        className={cn(
                            "flex items-center gap-1.5",
                            // En pantallas pequeñas cada grupo va en su propia fila
                            groupIndex === 0
                                ? "sm:before:px-0.5 sm:before:text-merlin-faint sm:before:content-['-']"
                                : "basis-full justify-center sm:basis-auto sm:before:px-0.5 sm:before:text-merlin-faint sm:before:content-['-']",
                        )}
                    >
                        {group.map((index) => (
                            <input
                                key={index}
                                ref={(element) => {
                                    inputs.current[index] = element;
                                }}
                                value={slots[index]}
                                onChange={(event) => fillFrom(index, event.target.value)}
                                onKeyDown={(event) => handleKeyDown(index, event)}
                                onPaste={(event) => handlePaste(index, event)}
                                onFocus={(event) => event.currentTarget.select()}
                                disabled={disabled}
                                autoComplete={index === 0 ? "one-time-code" : "off"}
                                autoCapitalize="characters"
                                autoCorrect="off"
                                spellCheck={false}
                                aria-label={`Carácter ${index + 1} de ${INVITATION_CODE_LENGTH}`}
                                aria-invalid={invalid || undefined}
                                className={cn(
                                    "h-12 w-9 rounded-merlin border bg-merlin-surface text-center",
                                    "font-mono text-lg font-semibold uppercase text-merlin-ink",
                                    "caret-merlin-accent transition-colors duration-150 sm:h-14 sm:w-10 sm:text-xl",
                                    "focus:outline-none focus:ring-2",
                                    invalid
                                        ? "border-merlin-danger focus:border-merlin-danger focus:ring-merlin-danger/30"
                                        : "border-merlin-line focus:border-merlin-accent focus:ring-merlin-accent/30",
                                    disabled && "cursor-not-allowed opacity-60",
                                )}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}