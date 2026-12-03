import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma"

export async function POST() {
    try{
        const supabase = await createClient()
        
        const{
            data: {user},
            error,
        } = await supabase.auth.getUser()

        if(error || !user){
            return NextResponse.json(
                {erro: "Usuário não autenticado."},
                {status:401}
            )
        }

        const nome = 
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            user.email?.split("@")[0] ||
            "Cliente"

        if(!user.email){
            return NextResponse.json(
                {erro: "Usuário não possui e-mail cadastrado."},
                {status: 400}
            )
        }

        const cliente = await prisma.cliente.upsert({
            where: {
                authUserId: user.id,
            },
            update: {
                nome,
                email: user.email,
            },
            create: {
                authUserId: user.id,
                nome,
                email: user.email,
            }
        })

        return NextResponse.json({
            mensagem: "Cadastrado sincronizado com sucesso.",
            cliente,
        })

    }catch(erro){
        console.error("Erro ao sincronizar cliente:", erro)

        return NextResponse.json(
            {erro: "Não foi possível sincronizar o cadastro."},
            {status: 500}
        )
    }

}