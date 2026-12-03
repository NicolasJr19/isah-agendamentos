"use client"

import React, {useState} from "react";
import {createClient} from "@/lib/supabase/client";
import Link from "next/link"

export default function RecuperarSenhaPage(){
    const [email, setEmail] = useState("")
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState("")
    const [sucesso, setSucesso] = useState("")

    async function enviarLink(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()

        setCarregando(true)
        setErro("")
        setSucesso("")

        const supabase = createClient()

        const {error} = await supabase.auth.resetPasswordForEmail(email,{
            redirectTo: `${window.location.origin}/redefinir-senha`
        })

        if(error){
            setErro("Não foi possível enviar o e-mail. Tente novamente.")
            setCarregando(false)
            return
        }

        setSucesso("Se esse e-mail estiver cadastrado, você receberá um link para redefinir sua senha.")

        setEmail("")
        setCarregando(false)
    }

    return(
        <main className="flex min-h-screen item-center justify-center bg-[#f7f3ee] px-6 py-12">
            <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
                <div className="mb-8 text-center">
                    <p className="mb-2 text-sm uppercase tracking-[0.25em] text-[#b69a69]">
                        Isadora Marcelle
                    </p>
                    <h1 className="text-2xl font-semibold text-[#55483f]">
                        Recuperar senha
                    </h1>
                    <p className="mt-3 text-sm text-[#8b7b6d]">
                        Informe seu e-mail para receber o link de recuperação.
                    </p>
                </div>

                <form onSubmit={enviarLink} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#55483f]">
                            E-mail
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            placeholder="seuemail@exemplo.com"
                            className="w-full rounded-lg border border-[#e8dccb] px-4 py-3 text-[#55483f] outline-none focus:border-[#b69a69]"
  
                        ></input>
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
                        {carregando ? "Enviando..." : "Enviar link de recuperação"}
                     </button>
                </form>
                
                <div className="mt-6 text-center">
                    <Link 
                        href="/login"
                        className="text-sm font-semibold text-[#a58959]"
                    >
                        Voltar para o login
                    </Link>
                </div>
            </section>
        </main>
    )
}