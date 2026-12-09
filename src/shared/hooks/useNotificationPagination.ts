import { useMemo, useState } from "react"

// Pagina una lista ya cargada (las notificaciones viven en el contexto global)
export function useNotificationsPagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1)

  return useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
    const currentPage = Math.min(page, totalPages)
    const start = (currentPage - 1) * pageSize

    return {
      page: currentPage,
      setPage,
      totalPages,
      visibleItems: items.slice(start, start + pageSize),
      firstItem: items.length === 0 ? 0 : start + 1,
      lastItem: Math.min(currentPage * pageSize, items.length),
    }
  }, [items, page, pageSize])
}
