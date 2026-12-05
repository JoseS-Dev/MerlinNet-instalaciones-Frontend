import { Header } from "@/components/ui/Header"
import { Footer } from "@/components/ui/Footer"

export function LayoutStatic({ children }: { children: React.ReactNode }) {
    return (
        <div className="w-full min-h-screen flex flex-col">
            <Header />
            {children}
            <Footer />
        </div>
    )
}