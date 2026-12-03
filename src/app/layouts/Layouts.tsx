import { Header } from "@/components/ui/Header"

export function LayoutStatic({ children }: { children: React.ReactNode }) {
    return (
        <div className="w-full min-h-screen flex flex-col">
            <Header />
            {children}
        </div>
    )
}