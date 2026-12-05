import { cn } from "@/shared/lib/cn"

export type SpinnerSize = "sm" | "md" | "lg"

export type SpinnerProps = {
  size?: SpinnerSize
  label?: string
  className?: string
}

const spinnerSizes: Record<SpinnerSize, string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function Spinner({ size = "md", label, className }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={cn(
          "animate-spin text-merlin-accent motion-reduce:animate-none",
          spinnerSizes[size],
        )}
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="3"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {label && <span className="text-sm text-merlin-muted">{label}</span>}
    </span>
  )
}