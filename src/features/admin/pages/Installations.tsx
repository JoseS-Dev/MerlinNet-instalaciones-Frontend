import { AdminLayout } from "@/app/layouts/GeneralLayout";

export function AdminInstallations() {
    return (
        <AdminLayout>
            <main className="relative w-full flex-1 bg-merlin-bg">
                <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
                    <h1 className="text-2xl font-bold">Instalaciones</h1>
                    <p>Esta es la página de instalaciones del panel de administración.</p>
                </div>
            </main>
        </AdminLayout>
    )
}