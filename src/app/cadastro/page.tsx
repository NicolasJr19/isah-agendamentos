
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function CadastroPage() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function cadastrar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setCarregando(true);
    setErro("");
    setSucesso("");

    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          full_name: nome,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setErro(error.message);
      setCarregando(false);
      return;
    }

    if(data.user && data.user.identities?.length === 0){
        setErro("Este e-mail já possui uma conta. Acesse a tela de login para continuar.")
        
        setCarregando(false)
        return
    }

    if (data.session) {
      const resposta = await fetch("/api/clientes/sincronizar", {
        method: "POST",
      });

      if (!resposta.ok) {
        setErro("Conta criada, mas não foi possível sincronizar o cadastro.");
        setCarregando(false);
        return;
      }

      router.push("/agendamento");
      return;
    }

    setSucesso(
      "Cadastro iniciado! Verifique seu e-mail para confirmar sua conta."
    );

    setNome("")
    setEmail("")
    setSenha("")

    setCarregando(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f3ee] px-6 py-12">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="mb-2 text-sm uppercase tracking-[0.25em] text-[#b69a69]">
            Isah Marcelle
          </p>

          <h1 className="text-2xl font-semibold text-[#55483f]">
            Crie sua conta
          </h1>

          <p className="mt-3 text-sm text-[#8b7b6d]">
            Cadastre-se para agendar seu horário.
          </p>
        </div>

        <form onSubmit={cadastrar} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#55483f]">
              Nome completo
            </label>

            <input
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              required
              placeholder="Seu nome"
              className="w-full rounded-lg border border-[#e8dccb] px-4 py-3 text-[#55483f] outline-none focus:border-[#b69a69]"
            />
          </div>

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
              minLength={6}
              placeholder="Mínimo de 6 caracteres"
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
            {carregando ? "Criando conta..." : "Criar minha conta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#8b7b6d]">
          Já possui uma conta?{" "}
          <a
            href="/login"
            className="font-semibold text-[#a58959] hover:underline"
          >
            Entrar
          </a>
        </p>
      </section>
    </main>
  );
}
