import { SideBar } from "@/components/ui/SideBar"
import { UserRole } from "@/shared/config/enum"
import { HeaderInternal } from "@/components/ui/HeaderInternal"

export function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-merlin-bg md:flex-row">
            <SideBar role={UserRole.Administrador} />
            <div className="min-w-0 flex-1 flex flex-col">
                <HeaderInternal role={UserRole.Administrador} />
                {children}
            </div>
        </div>
    )
}

export function TechnicalLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-merlin-bg md:flex-row">
            <SideBar role={UserRole.Tecnico} />
            <div className="min-w-0 flex-1 flex flex-col">
                <HeaderInternal role={UserRole.Tecnico} />
                {children}
            </div>
        </div>
    )
}

export function SellerLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-merlin-bg md:flex-row">
            <SideBar role={UserRole.Vendedor} />
            <div className="min-w-0 flex-1 flex flex-col">
                <HeaderInternal role={UserRole.Vendedor} />
                {children}
            </div>
        </div>
    )
}
