import { LayoutStatic } from "@/app/layouts/Layouts"
import { Hero } from "@/components/common/static/Hero"
import { Teams } from "@/components/common/static/teams"
import { Contact } from "@/components/common/static/Contact"
import { Beneficies } from "@/components/common/static/Beneficies"

export function Landing(){
    return (
        <LayoutStatic>
            <Hero />
            <Beneficies />
            <Teams />
            <Contact />
        </LayoutStatic>
    )
}