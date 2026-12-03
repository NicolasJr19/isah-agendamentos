import {createClient} from "@/lib/supabase/server"

export async function verificarAdmin() {
    const supabase = await createClient()

    const{
        data:{user},
        error
    } = await supabase.auth.getUser()

    if(error || !user){
        return{
            autorizado: false,
            usuario: null
        }
    }

    const administradores = (
        process.env.ADMIN_USER_IDS || ""
    )
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean)

    const autorizado = administradores.includes(user.id)

    return{
        autorizado,
        usuario: user
    }
}