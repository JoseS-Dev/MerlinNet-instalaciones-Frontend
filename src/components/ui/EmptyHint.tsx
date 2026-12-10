// Aviso cuando una sección no tiene datos registrados
export function EmptyHint({ message }: { message: string }) {
  return (
    <p
      className="rounded-merlin border border-dashed border-merlin-line-2 bg-merlin-bg
      px-4 py-6 text-center text-sm text-merlin-muted"
    >
      {message}
    </p>
  )
}