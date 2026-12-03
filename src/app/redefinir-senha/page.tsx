"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function RedefinirSenhaPage(){
    const [senha, setSenha] = useState("")
    const [confirmarSenha, setConfirmarSenha] = useState("")
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState("")
    const [sucesso, setSucesso] = useState("")

    const router = useRouter()

    async function redefinirSenha(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        setErro("")
        setSucesso("")

        if(senha !== confirmarSenha){
            setErro("As senhas não são iguais!")
            return
        }

        if(senha.length < 6){
            setErro("A senha precisa ter pelo menos 6 caracteres.")
            return
        }
        
        setCarregando(true)

        const supabase = createClient()

        const{error} = await supabase.auth.updateUser({
            password: senha
        })

        if(error){
            console.error(error)
            setErro("Não foi possível redefinir sua senha. Solicite um novo link de recuperação.")
            setCarregando(false)
            return
        }

        setSucesso("Senha alterada com sucesso! Você já pode entrar na sua conta.")

        setSenha("")
        setConfirmarSenha("")
        
        setTimeout(() => {
            router.push("/login?senhaAtualizad=true")
        },2000)
    }

    return(
        <main className="flex min-h-screen items-center justify-center bg-[#f7f3ee] px-6 py-12">
            <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
                <div className="mb-8 text-center">
                <p className="mb-2 text-sm uppercase tracking-[0.25em] text-[#b69a69]">
                    Isah Marcelle
                </p>

                <h1 className="text-2xl font-semibold text-[#55483f]">
                    Nova senha
                </h1>

                <p className="mt-3 text-sm text-[#8b7b6d]">
                    Escolha uma nova senha para acessar sua conta.
                </p>
                </div>

                <form onSubmit={redefinirSenha} className="space-y-5">
                <div>
                    <label className="mb-2 block text-sm font-medium text-[#55483f]">
                    Nova senha
                    </label>

                    <input
                    type="password"
                    value={senha}
                    onChange={(event) => setSenha(event.target.value)}
                    required
                    minLength={6}
                    placeholder="Mínimo de 6 caracteres"
                    className="w-full rounded-lg border border-[#e8dccb] px-4 py-3 text-[#55483f] outline-none focus:border-[#b69a69]"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-[#55483f]">
                    Confirmar nova senha
                    </label>

                    <input
                    type="password"
                    value={confirmarSenha}
                    onChange={(event) => setConfirmarSenha(event.target.value)}
                    required
                    minLength={6}
                    placeholder="Digite a senha novamente"
                    className="w-full rounded-lg border border-[#e8dccb] px-4 py-3 text-[#55483f] outline-none focus:border-[#b69a69]"
                    />
                </div>

                {erro && (
                    <p className="text-sm text-red-600">{erro}</p>
                )}

                {sucesso && (
                    <p className="text-sm text-green-700">{sucesso}</p>
                )}

                <button
                    type="submit"
                    disabled={carregando}
                    className="w-full rounded-lg bg-[#b69a69] px-5 py-3 font-medium text-white transition hover:bg-[#a58959] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {carregando ? "Salvando..." : "Salvar nova senha"}
                </button>
                </form>

                {sucesso && (
                <div className="mt-6 text-center">
                    <Link
                    href="/login"
                    className="text-sm font-semibold text-[#a58959] hover:underline"
                    >
                    Ir para o login
                    </Link>
                </div>
                )}
            </section>
        </main>
    );       
}