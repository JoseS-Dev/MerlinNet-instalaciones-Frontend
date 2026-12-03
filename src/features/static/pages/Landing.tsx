import { LayoutStatic } from "@/app/layouts/Layouts"
import { Hero } from "@/components/common/static/Hero"
import { Beneficies } from "@/components/common/static/Beneficies"

export function Landing(){
    return (
        <LayoutStatic>
            <Hero />
            <Beneficies />
        </LayoutStatic>
    )
}