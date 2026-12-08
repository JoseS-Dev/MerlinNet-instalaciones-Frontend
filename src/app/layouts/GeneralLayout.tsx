import { SideBar } from "@/components/ui/SideBar"
import { UserRole } from "@/shared/config/enum"
import { HeaderInternal } from "@/components/ui/HeaderInternal"

export function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-merlin-bg md:flex-row">
            <SideBar role={UserRole.Administrador} />
            <main className="min-w-0 flex-1 flex flex-col">
                <HeaderInternal role={UserRole.Administrador} />
                {children}
            </main>
        </div>
    )
}

export function TechnicalLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-merlin-bg md:flex-row">
            <SideBar role={UserRole.Usuario} />
            <main className="min-w-0 flex-1 flex flex-col">
                <HeaderInternal role={UserRole.Usuario} />
                {children}
            </main>
        </div>
    )
}
