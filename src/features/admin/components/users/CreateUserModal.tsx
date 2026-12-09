import { useState } from "react"
import { Check, MailCheck } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { useCreateUserForm } from "@/features/admin/hooks/users/useCreateUserForm"
import type { CreateUserAdminDto } from "@/shared/types"
import { CreateUserForm } from "./CreateUserForm"

type ModalStatus = "form" | "sending" | "sent"

interface CreateUserModalProps {
  isOpen: boolean
  onClose: () => void
  /** Devuelve `true` solo si el usuario se creó correctamente. */
  onCreate: (user: CreateUserAdminDto) => Promise<boolean>
  isLoading: boolean
}

// Correos que envía el backend al crear un usuario
const SENT_EMAILS = [
  {
    title: "Correo de bienvenida",
    description: "Le da la bienvenida a la plataforma y le indica cómo empezar.",
  },
  {
    title: "Establecer contraseña",
    description: "Enlace seguro para que el usuario defina su contraseña.",
  },
]

// Modal para crear un nuevo usuario del equipo
export function CreateUserModal({
  isOpen,
  onClose,
  isLoading,
  onCreate,
}: CreateUserModalProps) {
  const [status, setStatus] = useState<ModalStatus>("form")
  const [sentTo, setSentTo] = useState<string | null>(null)

  const handleCreate = async (user: CreateUserAdminDto) => {
    setStatus("sending")

    try {
      const success = await onCreate(user)
      if (!success) {
        setStatus("form")
        return
      }

      setSentTo(user.email)
      setStatus("sent")
    } catch {
      // Ante un fallo inesperado se vuelve al formulario para reintentar
      setStatus("form")
    }
  }

  const form = useCreateUserForm(handleCreate)

  // Al cerrar se limpia el formulario para que la próxima apertura empiece en blanco
  const handleClose = () => {
    form.reset()
    setStatus("form")
    setSentTo(null)
    onClose()
  }

  const handleCreateAnother = () => {
    form.reset()
    setStatus("form")
    setSentTo(null)
  }

  const isSent = status === "sent" && sentTo !== null
  const isSending = status === "sending"

  const footer = isSent ? (
    <>
      <p className="text-sm leading-relaxed text-merlin-faint">
        El usuario podrá acceder cuando establezca su contraseña.
      </p>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
        <Button variant="secondary" onClick={handleCreateAnother}>
          Crear otro
        </Button>

        <Button onClick={handleClose}>Cerrar</Button>
      </div>
    </>
  ) : (
    <>
      <p className="text-sm leading-relaxed text-merlin-faint">
        {form.canSubmit
          ? "Se enviarán 2 correos: bienvenida y enlace para establecer la contraseña."
          : "Completa el nombre, el apellido y el correo para continuar."}
      </p>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
        <Button variant="secondary" onClick={handleClose}>
          Cancelar
        </Button>

        <Button
          type="submit"
          form="create-user-form"
          disabled={!form.canSubmit}
          isLoading={isLoading || isSending}
          loadingLabel="Creando…"
        >
          Crear usuario
        </Button>
      </div>
    </>
  )

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo usuario"
      description="Agrega un usuario para que pueda acceder al panel."
      size="lg"
      className="md:max-w-4xl"
      footer={footer}
    >
      {isSent ? (
        <div className="flex flex-col items-center gap-6 px-5 py-8 text-center sm:px-7">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-merlin-success-soft text-merlin-success">
            <MailCheck
              aria-hidden="true"
              className="h-7 w-7"
              strokeWidth={1.75}
            />
          </span>

          <div className="flex flex-col gap-2">
            <h3 className="font-display text-xl font-semibold text-merlin-ink">
              Usuario creado
            </h3>

            <p className="text-sm leading-relaxed text-merlin-muted">
              Le enviamos 2 correos a{" "}
              <span className="font-medium text-merlin-ink">{sentTo}</span>
            </p>
          </div>

          <ul className="flex w-full max-w-md flex-col rounded-merlin border border-merlin-line bg-merlin-bg text-left">
            {SENT_EMAILS.map((email, index) => (
              <li
                key={email.title}
                className={
                  index === 0
                    ? "flex items-start gap-3 p-4"
                    : "flex items-start gap-3 border-t border-merlin-line p-4"
                }
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-merlin-success-soft text-merlin-success">
                  <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2.5} />
                </span>

                <div className="flex flex-col gap-1">
                  <p className="text-sm font-medium text-merlin-ink">
                    {email.title}
                  </p>
                  <p className="text-xs leading-relaxed text-merlin-faint">
                    {email.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <CreateUserForm form={form} disabled={isSending} />
      )}
    </Modal>
  )
}
