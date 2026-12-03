import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";

export async function POST(request:Request) {
    try{
        const supabase = await createClient()

        const{
            data: {user},
            error,
        } = await supabase.auth.getUser()

        if(error || !user || !user.email){
            return NextResponse.json(
                {erro: "Você precisa estar autenticado para realizar um agendamento."},
                {status: 401}
            )
        }
    }catch(error){
        console.error("Erro ao iniciar agendamento:",error)

        return NextResponse.json(
            {erro: "Não foi possível inciar o agendamento."},
            {status: 500}
        )
    }
    
}