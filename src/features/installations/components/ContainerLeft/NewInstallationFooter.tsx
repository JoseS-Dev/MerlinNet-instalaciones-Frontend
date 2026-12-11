import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/shared/lib/cn";

const navButtonBase =
  "inline-flex h-12 items-center justify-center gap-2 rounded-merlin px-4 " +
  "text-sm font-semibold transition-colors duration-200 cursor-pointer " +
  "focus-visible:outline-2 focus-visible:outline-offset-4 " +
  "sm:h-14 sm:px-5 sm:text-md"

export function NewInstallationsFooter({ navigate }: { navigate: (delta: number) => void }) {
    return (
        <>
            <footer className="relative z-10 grid grid-cols-2 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className={cn(
                  navButtonBase,
                  "flex-1 border border-merlin-surface/20 bg-merlin-surface/5",
                  "text-merlin-surface hover:bg-merlin-surface/10",
                  "focus-visible:outline-merlin-surface/70",
                )}
              >
                <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
                Volver
              </button>

              <Link
                to="/"
                className={cn(
                  navButtonBase,
                  "flex-1 bg-merlin-accent-2 text-merlin-ink",
                  "hover:bg-merlin-accent hover:text-merlin-surface",
                  "focus-visible:outline-merlin-gold-bright",
                )}
              >
                <span className="sm:hidden">Inicio</span>
                <span className="hidden sm:inline">Ir a la landing</span>
                <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </Link>
            </footer>
        </>
        
    )
}