
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
    const router = useRouter();

    const [senhaAtualizada, setSenhaAtualizada] = useState(false);

    useEffect(() => {
      const parametros = new URLSearchParams(window.location.search);

      setSenhaAtualizada(
        parametros.get("senhaAtualizada") === "true"
      );
    }, []);
  
    const [email, setEmail] = useState("")
    const [senha, setSenha] = useState("")
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    async function entrarComGoogle() {
        setCarregando(true);
        setErro("");

        const supabase = createClient();

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        });

        if (error) {
            console.error(error);
            setErro("Não foi possível entrar com o Google. Tente novamente.");
            setCarregando(false);
        }
  }

  async function entrarComEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setCarregando(true)
    setErro("")
    
    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password: senha
    })

    if (error) {
        console.error(error)
        setErro("E-mail ou senha incorretos. Verifique seus dados.")
        setCarregando(false)
        return
    }

    router.push("/agendamento")
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f3ee] px-6 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm uppercase tracking-[0.25em] text-[#b69a69]">
            Isah Marcelle
          </p>

          <h1 className="text-2xl font-semibold text-[#55483f]">
            Bem-vinda!
          </h1>

          <p className="mt-3 text-sm text-[#8b7b6d]">
            Entre na sua conta para continuar.
          </p>
        </div>

        <form onSubmit={entrarComEmail} className="space-y-5">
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
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#55483f]">
              Senha
            </label>

            <input
              type="password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              required
              placeholder="Sua senha"
              className="w-full rounded-lg border border-[#e8dccb] px-4 py-3 text-[#55483f] outline-none focus:border-[#b69a69]"
            />
          </div>

          <div className="flex justify-end">
            <Link
                href="/recuperar-senha"
                className="text-sm font-medium text-[#a58959] hover:underline"
            >
              Esqueceu sua senha?
            </Link>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="w-full rounded-lg bg-[#b69a69] px-5 py-3 font-medium text-white transition hover:bg-[#a58959] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#eee5da]" />
          <span className="text-xs text-[#a39487]">OU</span>
          <div className="h-px flex-1 bg-[#eee5da]" />
        </div>

        <button
          type="button"
          onClick={entrarComGoogle}
          disabled={carregando}
          className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#e8dccb] px-5 py-3 font-medium text-[#55483f] transition hover:bg-[#f7f3ee] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-lg font-bold">G</span>
          Continuar com Google
        </button>

        {erro && (
          <p className="mt-4 text-center text-sm text-red-600">
            {erro}
          </p>
        )}

        {senhaAtualizada && (
          <p className="mt-4 text-center text-sm text-green-700">
            Senha atualizada com sucesso! Entre com sua nova senha.
          </p>
        )}

        <div className="mt-6 border-t border-[#eee5da] pt-6 text-center">
          <p className="text-sm text-[#8b7b6d]">
            Ainda não possui uma conta?
          </p>

          <Link
            href="/cadastro"
            className="mt-2 inline-block text-sm font-semibold text-[#a58959] hover:underline"
          >
            Criar minha conta
          </Link>
        </div>
      </section>
    </main>
  );
}
