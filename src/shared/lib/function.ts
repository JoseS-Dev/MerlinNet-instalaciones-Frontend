export function getItemsPerPage(width: number, MAX_ITEMS_PER_PAGE: number) {
  if (width >= 1024) return MAX_ITEMS_PER_PAGE
  if (width >= 640) return 4
  return 2
}