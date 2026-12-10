import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/shared/lib/cn";

const navButtonBase =
  "inline-flex h-14 items-center justify-center gap-2 rounded-merlin px-5 " +
  "text-md font-semibold transition-colors duration-200 cursor-pointer " +
  "focus-visible:outline-2 focus-visible:outline-offset-4"

export function NewInstallationsFooter({ navigate }: { navigate: (delta: number) => void }) {
    return (
        <>
            <footer className="relative z-10 flex flex-col gap-3 sm:flex-row">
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
                Ir a la landing
                <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </Link>
            </footer>
        </>
        
    )
}