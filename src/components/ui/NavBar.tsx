import { HashLink } from "react-router-hash-link"

type NavBarProps = {
  list: { path: string; name: string }[]
  vertical?: boolean
  onItemClick?: () => void
  tone?: "light" | "dark"
}

export function NavBar({
  list,
  vertical = false,
  onItemClick,
  tone = "light",
}: NavBarProps) {
  const isDark = tone === "dark"

  return (
    <nav aria-label="Navegación principal" className="w-full">
      <ul
        className={
          vertical
            ? "flex w-full flex-col gap-1"
            : "flex w-full items-center justify-center gap-6"
        }
      >
        {list.map((item) => (
          <li key={item.path}>
            <HashLink
              to={item.path}
              onClick={onItemClick}
              className={
                vertical
                  ? "block rounded-2xl px-4 py-3 text-base font-medium text-merlin-ink transition-colors hover:bg-merlin-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-merlin-accent"
                  : `relative block rounded-pill px-4 py-2 text-md font-medium transition-colors after:absolute after:bottom-1 after:left-4 after:right-4 after:h-px after:origin-left after:scale-x-0 after:content-[''] after:transition-transform hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                      isDark
                        ? "text-merlin-surface after:bg-merlin-accent-2 hover:text-merlin-surface focus-visible:ring-merlin-accent-2 focus-visible:ring-offset-merlin-ink"
                        : "text-merlin-line after:bg-merlin-accent hover:text-merlin-accent focus-visible:ring-merlin-accent focus-visible:ring-offset-merlin-bg"
                    }`
              }
            >
              {item.name}
            </HashLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
