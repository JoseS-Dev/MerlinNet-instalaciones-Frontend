import sweetAlert from "sweetalert2";

const merlinColors = {
    surface: '#FFFFFF', // --color-merlin-surface
    ink: '#0B2436', // --color-merlin-ink
    accent: '#1E7F8C', // --color-merlin-accent
    success: '#2E7D5B', // --color-merlin-success
    danger: '#B3261E', // --color-merlin-danger
    gold: '#B8912F', // --color-merlin-gold
}

// Los botones replican `buttonVariants` (variantes danger y secondary) del sistema de diseño.
const confirmButtonClasses =
    'inline-flex h-11 cursor-pointer items-center justify-center rounded-merlin border border-merlin-danger/40 bg-merlin-surface px-5 text-sm font-semibold text-merlin-danger transition-colors duration-200 hover:bg-merlin-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-danger';

const cancelButtonClasses =
    'inline-flex h-11 cursor-pointer items-center justify-center rounded-merlin border border-merlin-line bg-merlin-surface px-4 text-sm font-semibold text-merlin-ink transition-colors duration-200 hover:border-merlin-accent hover:text-merlin-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-accent';

// Modal base adaptado a los estilos de MerlinNet
const CustomSweet = sweetAlert.mixin({
    background: merlinColors.surface,
    color: merlinColors.ink,
    // Desactiva el estilo propio de los botones para usar las clases del proyecto
    buttonsStyling: false,
    // El `!` es necesario: SweetAlert inyecta su CSS después de Tailwind.
    backdrop: 'bg-merlin-ink/55!',
    customClass: {
        popup: 'rounded-merlin border border-merlin-line bg-merlin-surface font-sans shadow-merlin-lg',
        title: 'font-display text-xl! font-semibold! text-merlin-ink!',
        htmlContainer: 'text-sm! leading-relaxed! text-merlin-muted!',
        confirmButton: confirmButtonClasses,
        cancelButton: cancelButtonClasses,
    },
});

// Opciones del diálogo de confirmación
type SweetAlertConfirmOptions = {
    /** Texto del botón de confirmación (por defecto "Sí, eliminar"). */
    confirmButtonText?: string;
    /** Texto del botón de cancelación. */
    cancelButtonText?: string;
    /** Icono del diálogo. */
    icon?: 'warning' | 'question' | 'info' | 'success' | 'error';
};

// Modal para mostrar un mensaje de éxito al completar una acción
export const SweetAlert = {
    success: (title: string, text: string) => {
        return CustomSweet.fire({
            title: title,
            text: text,
            icon: 'success',
            iconColor: merlinColors.success,
            timer: 2500,
            showConfirmButton: false,
        });
    },
    error: (title: string, text: string) => {
        return CustomSweet.fire({
            title: title,
            text: text,
            icon: 'error',
            iconColor: merlinColors.danger,
            timer: 2500,
            showConfirmButton: false,
        });
    },
    info: (title: string, text: string) => {
        return CustomSweet.fire({
            title: title,
            text: text,
            icon: 'info',
            iconColor: merlinColors.accent,
            timer: 2500,
            showConfirmButton: false,
        });
    },
    confirm: (
        title: string,
        text: string,
        options: SweetAlertConfirmOptions = {},
    ) => {
        return CustomSweet.fire({
            title: title,
            text: text,
            icon: options.icon ?? 'warning',
            iconColor: merlinColors.gold,
            showCancelButton: true,
            confirmButtonText: options.confirmButtonText ?? 'Sí, eliminar',
            cancelButtonText: options.cancelButtonText ?? 'Cancelar',
        });
    },
};