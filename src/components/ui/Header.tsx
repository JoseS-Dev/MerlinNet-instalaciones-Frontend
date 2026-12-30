import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { LogIn, Menu, X, ArrowRight, UserRound } from "lucide-react"
import { NavBar } from "./NavBar"
import { useAuth } from "@/app/providers/AuthProvider"
import { TICKETS_URL } from "@/shared/config/constant"
import { landingLinks, loginPath, ROLE_PATHS } from "@/shared/config/navigation"

// Iniciales del usuario a partir del nombre y el apellido
function getInitials(firstName?: string, lastName?: string) {
  return `${firstName?.charAt(0) ?? ""}${lastName?.charAt(0) ?? ""}`.toUpperCase()
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()

  const fullName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    : ""
  const initials = user ? getInitials(user.firstName, user.lastName) : ""
  const profilePath = user ? ROLE_PATHS[user.role]?.profile : null

  useEffect(() => {
    if (!menuOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false)
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [menuOpen])

  return (
    <header className="sticky top-0 z-50">
      <div className="relative mx-auto w-full">
        <div className="flex h-18 items-center justify-between border-b-2 border-merlin-accent gap-4 shadow-md shadow-merlin-ink bg-merlin-ink px-4
        sm:h-24 sm:gap-8 sm:px-12">
          <Link
            to="/#home"
            aria-label="MerlinNet, ir al inicio"
            className="shrink-0 rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 
            focus-visible:ring-merlin-accent focus-visible:ring-offset-4 focus-visible:ring-offset-merlin-surface"
          >
            <img
              loading="lazy"
              src="/Logo.svg"
              alt=""
              className="h-12 w-auto sm:h-14 brightness-0 invert"
              draggable={false}
            />
          </Link>

          <div className="hidden min-w-0 flex-1 justify-center lg:ml-25 lg:flex xl:ml-55">
            <NavBar list={landingLinks} />
          </div>

          <div className="flex items-center gap-2">
            {user && profilePath ? (
              <Link
                to={profilePath}
                aria-label={`Ir al perfil de ${fullName || "usuario"}`}
                className="hidden h-11 items-center justify-center gap-2 rounded-pill bg-merlin-accent px-3 pr-5 text-sm font-semibold 
                text-merlin-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-merlin-ink-2 
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent focus-visible:ring-offset-2 
                focus-visible:ring-offset-merlin-surface active:translate-y-px sm:inline-flex"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-merlin-surface/20 text-xs font-semibold"
                >
                  {initials || (
                    <UserRound className="size-4" strokeWidth={1.8} />
                  )}
                </span>
                <span className="max-w-36 truncate">{fullName || "Mi perfil"}</span>
              </Link>
            ) : (
              <Link
                to={loginPath}
                className="hidden h-11 items-center justify-center gap-2 rounded-pill bg-merlin-accent px-5 text-sm font-semibold 
                text-merlin-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-merlin-ink-2 
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent focus-visible:ring-offset-2 
                focus-visible:ring-offset-merlin-surface active:translate-y-px sm:inline-flex"
              >
                <LogIn className="size-5" strokeWidth={1.8} aria-hidden="true" />
                Iniciar sesión
              </Link>
            )}

            <a
                href={TICKETS_URL}
                className="hidden h-11 items-center justify-center gap-2 rounded-pill bg-merlin-ink px-5 text-sm font-semibold 
                text-merlin-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-merlin-ink-2 
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent focus-visible:ring-offset-2 
                focus-visible:ring-offset-merlin-surface active:translate-y-px sm:inline-flex"
            >
                Tickets
                <ArrowRight className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              className="inline-flex size-11 items-center justify-center rounded-full border border-merlin-surface/20 text-merlin-surface
              transition-colors hover:border-merlin-surface/40 hover:bg-merlin-ink-2 focus-visible:outline-none focus-visible:ring-2
              focus-visible:ring-merlin-accent focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-ink lg:hidden"
            >
              {menuOpen ? (
                <X className="size-5" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Menu className="size-5" strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-nav"
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] origin-top rounded-[28px] border border-merlin-line/80 
            bg-merlin-surface p-3 shadow-merlin-lg animate-[header-menu-in_180ms_cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none lg:hidden"
          >
            <NavBar
              list={landingLinks}
              vertical
              onItemClick={() => setMenuOpen(false)}
            />

            <div className="mt-2 border-t border-merlin-line/80 pt-3">
              {user && profilePath ? (
                <Link
                  to={profilePath}
                  onClick={() => setMenuOpen(false)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-merlin-accent px-5 text-sm font-semibold 
                  text-merlin-surface transition-colors hover:bg-merlin-ink focus-visible:outline-none focus-visible:ring-2 
                  focus-visible:ring-merlin-accent focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-surface"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-merlin-surface/20 text-xs font-semibold"
                  >
                    {initials || (
                      <UserRound className="size-4" strokeWidth={1.8} />
                    )}
                  </span>
                  <span className="max-w-52 truncate">{fullName || "Mi perfil"}</span>
                </Link>
              ) : (
                <Link
                  to={loginPath}
                  onClick={() => setMenuOpen(false)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-merlin-accent px-5 text-sm font-semibold 
                  text-merlin-surface transition-colors hover:bg-merlin-ink focus-visible:outline-none focus-visible:ring-2 
                  focus-visible:ring-merlin-accent focus-visible:ring-offset-2 focus-visible:ring-offset-merlin-surface"
                >
                  <LogIn className="size-4" strokeWidth={1.8} aria-hidden="true" />
                  Iniciar sesión
                </Link>
              )}

              <a
                  href={TICKETS_URL}
                  className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-merlin-ink px-5 text-sm font-semibold
                  text-merlin-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors hover:bg-merlin-ink-2
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent focus-visible:ring-offset-2
                  focus-visible:ring-offset-merlin-surface active:translate-y-px"
              >
                  Tickets
                  <ArrowRight className="size-4" strokeWidth={1.8} aria-hidden="true" />
              </a>

            </div>
          </div>
        )}
      </div>
    </header>
  )
}
