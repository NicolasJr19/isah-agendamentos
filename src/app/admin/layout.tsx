import { redirect } from "next/navigation";
import { verificarAdmin } from "@/lib/auth/admin";

export default async function AdminLayout({
    children,
}:{
    children: React.ReactNode
}){
    const {autorizado, usuario} = await verificarAdmin()

    if(!usuario){
        redirect("/login")
    }

    if(!autorizado){
        redirect("/agendamento")
    }

    return <>{children}</>
}