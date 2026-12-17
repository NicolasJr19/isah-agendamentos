
"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface Procedimento {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  duracao: number;
  ativo: boolean;
}

export default function ProcedimentoPage() {
  const [procedimentos, setProcedimentos] = useState<Procedimento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [procedimentoEditando, setProcedimentoEditando] = useState<number | null>(null);

  const [procedimentoExcluindo, setProcedimentoExcluindo] = useState<Procedimento | null>(null)
  const [excluindo, setExcluindo] = useState(false)
  const [erroExclusao, setErroExclusao] = useState("")

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [duracao, setDuracao] = useState("");

  // BUSCAR PROCEDIMENTOS NO BANCO
  const carregarProcedimentos = useCallback(async () => {
    try {
      setErro("");

      const resposta = await fetch("/api/procedimentos");

      if (!resposta.ok) {
        throw new Error("Não foi possível carregar os procedimentos.");
      }

      const dados: Procedimento[] = await resposta.json();

      setProcedimentos(dados);
    } catch (error) {
      console.error(error);
      setErro("Erro ao carregar os procedimentos.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarProcedimentos();
  }, [carregarProcedimentos]);

  // CADASTRAR OU EDITAR
  async function salvarProcedimento() {
    if (!nome.trim() || !descricao.trim() || !preco || !duracao) {
      alert("Preencha todos os campos.");
      return;
    }

    const valorNumerico = Number(preco)
    const duracaoNumerica = Number(duracao)

    if(
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(preco) ||
      !Number.isInteger(duracaoNumerica) ||
      duracaoNumerica <= 0
    ){
      alert("Informe um preço válido e uma duração em minutos inteiros.")
      return
    }

    const dados = {
      nome: nome.trim(),
      descricao: descricao.trim(),
      preco: Number(preco),
      duracao: Number(duracao),
    };

    try {
      const editando = procedimentoEditando !== null;

      const resposta = await fetch("/api/procedimentos", {
        method: editando ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editando
            ? { ...dados, id: procedimentoEditando }
            : dados
        ),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.erro || "Não foi possível salvar.");
      }

      await carregarProcedimentos();
      limparFormulario();

      alert(
        editando
          ? "Procedimento atualizado com sucesso!"
          : "Procedimento cadastrado com sucesso!"
      );
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : "Erro ao salvar procedimento."
      );
    }
  }

  // LIMPAR FORMULÁRIO
  function limparFormulario() {
    setNome("");
    setDescricao("");
    setPreco("");
    setDuracao("");
    setProcedimentoEditando(null);
    setModalAberto(false);
  }

  // PREPARAR EDIÇÃO
  function editarProcedimento(procedimento: Procedimento) {
    setProcedimentoEditando(procedimento.id);
    setNome(procedimento.nome);
    setDescricao(procedimento.descricao);
    setPreco(String(procedimento.preco));
    setDuracao(String(procedimento.duracao));
    setModalAberto(true);
  }

  // EXCLUIR PROCEDIMENTO
  async function excluirProcedimento(id: number) {
    setExcluindo(true)
    setErroExclusao("")

    try{
      const resposta = await fetch(
        `/api/procedimentos?id=${id}`,
        {method: "DELETE"}
      )

      const resultado = await resposta.json()

      if(!resposta.ok){
        throw new Error(
          resultado.erro || "Não foi possível excluir."
        )
      }

      await carregarProcedimentos()

      setProcedimentoExcluindo(null)
      
      alert("Procedimento excluído com sucesso!")

    }catch(error){
      console.error(error)

      setErroExclusao(
        error instanceof Error
          ? error.message
          : "Erro ao excluir procedimento."
      )

    }finally{
      setExcluindo(false)
    }

  }

  //ALTERNAR STATUS DO PROCEDIMENTO
  async function alternarStatus(procedimento: Procedimento){
    const novoStatus = !procedimento.ativo
    
    try{
      const resposta = await fetch("/api/procedimentos",{
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: procedimento.id,
          ativo: novoStatus,
        })
      })

      const resultado = await resposta.json()

      if(!resposta.ok){
        throw new Error(resultado.erro || "Não foi possível alterar o status.")
      }

      await carregarProcedimentos()
    }catch(error){
      console.error(error)
      alert("Erro ao alterar o status do procedimento.")
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f3ee] p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-[#55483f]">
              Procedimentos
            </h1>
            <p className="mt-2 text-[#8b7b6d]">
              Gerencie os serviços oferecidos por você.
            </p>
          </div>

          <button
            onClick={() => {
              limparFormulario();
              setModalAberto(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#b69a69] px-5 py-3 text-white hover:bg-[#92764d]"
          >
            <Plus size={18} />
            Novo Procedimento
          </button>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          {carregando ? (
            <p className="p-8 text-center text-[#8b7b6d]">
              Carregando procedimentos...
            </p>
          ) : erro ? (
            <p className="p-8 text-center text-red-600">
              {erro}
            </p>
          ) : procedimentos.length === 0 ? (
            <p className="p-8 text-center text-[#8b7b6d]">
              Nenhum procedimento cadastrado.
            </p>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-[#f7f3ee] text-[#55483f]">
                <tr>
                  <th className="p-4">Procedimento</th>
                  <th className="p-4">Preço</th>
                  <th className="p-4">Duração</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Ações</th>
                </tr>
              </thead>

              <tbody>
                {procedimentos.map((procedimento) => (
                  <tr
                    key={procedimento.id}
                    className="border-t border-[#eee5dc]"
                  >
                    <td className="p-4">
                      <p className="font-medium text-[#55483f]">
                        {procedimento.nome}
                      </p>
                      <p className="text-sm text-[#8b7b6d]">
                        {procedimento.descricao}
                      </p>
                    </td>

                    <td className="p-4 text-[#55483f]">
                      {procedimento.preco.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </td>

                    <td className="p-4 text-[#55483f]">
                      {procedimento.duracao} minutos
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-sm ${
                              procedimento.ativo
                               ? "bg-green-100 text-green-700"
                               : "bg-gray-100 text-gray-600"
                            }`}
                        >
                          {procedimento.ativo ? "Ativo" : "Inativo"}
                        </span>

                        <button
                          onClick={() => alternarStatus(procedimento)}
                          className="text-sm text-[#b69a69] hover:underline"
                        >
                          {procedimento.ativo ? "Desativar" : "Ativar"}
                        </button>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          title="Editar procedimento"
                          onClick={() => editarProcedimento(procedimento)}
                          className="text-[#b69a69]"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          title="Excluir procedimento"
                          onClick={() => {
                            setProcedimentoExcluindo(procedimento)
                            setErroExclusao("")
                            }
                          }
                          className="text-red-500"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {modalAberto && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg rounded-xl bg-white p-6">
              <h2 className="mb-6 text-xl font-semibold text-[#55483f]">
                {procedimentoEditando !== null
                  ? "Editar procedimento"
                  : "Novo procedimento"}
              </h2>

              <div className="space-y-4">
                <input
                  placeholder="Nome do procedimento"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full rounded-lg border p-3"
                />

                <textarea
                  placeholder="Descrição"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="w-full rounded-lg border p-3"
                />

                <input
                  type="number"
                  placeholder="Preço"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  className="w-full rounded-lg border p-3"
                />

                <input
                  type="number"
                  placeholder="Duração em minutos"
                  value={duracao}
                  onChange={(e) => setDuracao(e.target.value)}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={limparFormulario}
                  className="rounded-lg border px-4 py-2 text-[#55483f]"
                >
                  Cancelar
                </button>

                <button
                  onClick={salvarProcedimento}
                  className="rounded-lg bg-[#b69a69] px-4 py-2 text-white"
                >
                  {procedimentoEditando !== null
                    ? "Salvar alterações"
                    : "Salvar procedimento"}
                </button>
              </div>
            </div>
          </div>
        )}

        {procedimentoExcluindo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
              <h2 className="text-xl font-semibold text-[#55483f]">
                Excluir procedimento
              </h2>

              <p className="mt-3 text-sm text-[#8b7b6d]">
                Tem certeza de que deseja excluir o procedimento{" "}
                <strong>{procedimentoExcluindo.nome}</strong>?
              </p>

              <p className="mt-2 text-sm text-red-600">
                Essa ação não poderá ser desfeita.
              </p>

              {erroExclusao && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {erroExclusao}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (excluindo) return;
                    setProcedimentoExcluindo(null);
                    setErroExclusao("");
                  }}
                  disabled={excluindo}
                  className="rounded-lg border px-4 py-2 text-[#55483f] disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="button"
                  onClick={() => excluirProcedimento(procedimentoExcluindo.id)}
                  disabled={excluindo}
                  className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {excluindo ? "Excluindo..." : "Excluir procedimento"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
