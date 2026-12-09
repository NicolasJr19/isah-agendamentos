"use client";

import { useEffect, useState } from "react";

interface Procedimento {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  duracao: number;
  ativo: boolean;
}

export default function AgendamentoPage() {
  // DADOS DOS PROCEDIMENTOS
  const [procedimentos, setProcedimentos] = useState<Procedimento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // CONTROLE DAS ETAPAS
  const [etapa, setEtapa] = useState(1);

  // SELEÇÕES DO CLIENTE
  const [procedimentoSelecionado, setProcedimentoSelecionado] = useState<
    number | null
  >(null);

  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horarioSelecionado, setHorarioSelecionado] = useState("");
  const [dataMinima, setDataMinima] = useState("");
  const [dataMaxima, setDataMaxima] = useState("");
  const [ salvando, setSalvando] = useState(false)
  const [erroAgendamento, setErroAgendamento] = useState("")
  const [agendamentoConcluido, setAgendamentoConcluido] = useState(false)

  // CARREGAR PROCEDIMENTOS ATIVOS
  useEffect(() => {
    async function carregarProcedimentos() {
      try {
        const resposta = await fetch("/api/procedimentos?ativos=true");

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar os procedimentos.");
        }

        const dados: Procedimento[] = await resposta.json();

        setProcedimentos(dados);
      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar os procedimentos. Tente novamente.");
      } finally {
        setCarregando(false);
      }
    }

    carregarProcedimentos();
  }, []);

  // PROCEDIMENTO ESCOLHIDO
  const procedimentoEscolhido = procedimentos.find(
    (procedimento) => procedimento.id === procedimentoSelecionado,
  );

  // FORMATAR DATA LOCAL
  function formatarDataLocal(data: Date) {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  // LIMITES DO CALENDÁRIO
    useEffect(() => {
        const hoje = new Date();

        const minimo = formatarDataLocal(hoje);

        const limiteAgendamento = new Date(hoje);
        limiteAgendamento.setDate(limiteAgendamento.getDate() + 30);

        const maximo = formatarDataLocal(limiteAgendamento);

        setDataMinima(minimo);
        setDataMaxima(maximo);
    }, []);

  // VALIDAR HORÁRIO
  const horarioValido =
  horarioSelecionado !== "" &&
  procedimentoEscolhido !== undefined &&
  (() => {
    const [hora, minuto] = horarioSelecionado.split(":").map(Number);
    const inicio = hora * 60 + minuto;

    return inicio >= 8 * 60 && inicio <= 18 * 60;
  })();

  // AVANÇAR PARA A ETAPA 2
  function continuarParaData() {
    if (!procedimentoEscolhido) {
      alert("Selecione um procedimento.");
      return;
    }

    setEtapa(2);
  }

  // AVANÇAR PARA A ETAPA 3
  function continuarParaHorario() {
    if (!dataSelecionada) {
      alert("Selecione uma data.");
      return;
    }

    setEtapa(3);
  }

  // VALIDAR E FINALIZAR SELEÇÃO
  function finalizarSelecao() {
    if (!horarioValido) {
      alert("Selecione um horário válido.");
      return;
    }

    setEtapa(4);
  }

  async function confirmarAgendamento() {
    if(salvando || agendamentoConcluido) return

    if(!procedimentoEscolhido || !dataSelecionada || !horarioSelecionado){
      setErroAgendamento("Confirma o procedimento, a data e o horário.")
      return
    }

    setSalvando(true)
    setErroAgendamento("")

    try{
      const resposta = await fetch("/api/agendamentos", {
        method: "POST",
        headers:{
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          procedimentoId: procedimentoEscolhido.id,
          data: dataSelecionada,
          horario: horarioSelecionado
        })
      })

      const dados = await resposta.json()

      if(!resposta.ok){
        setErroAgendamento(
          dados.erro || "Não foi possível realizar o agendamento."
        )
        return
      }
      
      setAgendamentoConcluido(true)

    }catch(error){
      console.error("Erro ao confirmar agendamento:", error)
      setErroAgendamento(
        "Não foi possível conectar ao servidor. Tente novamente."
      )
    }finally{
      setSalvando(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f3ee] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        {/* CABEÇALHO */}
        <header className="mb-10 text-center">
          <p className="mb-2 text-sm uppercase tracking-[0.25em] text-[#b69a69]">
            Isah Marcelle
          </p>

          <h1 className="text-3xl font-semibold text-[#55483f]">
            Agende seu horário
          </h1>

          <p className="mt-3 text-[#8b7b6d]">
            Escolha seu procedimento e encontre o melhor horário para você.
          </p>
        </header>

        {/* INDICADOR DE ETAPAS */}
        <div className="mb-8 flex items-center justify-center gap-3">
          {[1, 2, 3].map((numero) => (
            <div
              key={numero}
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                etapa >= numero
                  ? "bg-[#b69a69] text-white"
                  : "bg-[#e8dccb] text-[#8b7b6d]"
              }`}
            >
              {numero}
            </div>
          ))}
        </div>

        {/* ETAPA 1 - ESCOLHER PROCEDIMENTO */}
        {etapa === 1 && (
          <section className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-xl font-semibold text-[#55483f]">
              1. Escolha seu procedimento
            </h2>

            {carregando ? (
              <p className="text-[#8b7b6d]">Carregando procedimentos...</p>
            ) : erro ? (
              <p className="text-red-600">{erro}</p>
            ) : procedimentos.length === 0 ? (
              <p className="text-[#8b7b6d]">
                Nenhum procedimento disponível no momento.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {procedimentos.map((procedimento) => {
                  const selecionado =
                    procedimentoSelecionado === procedimento.id;

                  return (
                    <button
                      key={procedimento.id}
                      type="button"
                      onClick={() => {
                        setProcedimentoSelecionado(procedimento.id);
                        setHorarioSelecionado("");
                      }}
                      className={`rounded-xl border p-5 text-left transition ${
                        selecionado
                          ? "border-[#b69a69] bg-[#f7f3ee] ring-2 ring-[#b69a69]/30"
                          : "border-[#eee5dc] bg-white hover:border-[#b69a69]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold text-[#55483f]">
                          {procedimento.nome}
                        </h3>

                        {selecionado && (
                          <span className="text-sm font-medium text-[#b69a69]">
                            Selecionado
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm text-[#8b7b6d]">
                        {procedimento.descricao}
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        <span className="font-semibold text-[#b69a69]">
                          {procedimento.preco.toLocaleString("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                          })}
                        </span>

                        <span className="text-sm text-[#8b7b6d]">
                          {procedimento.duracao} min
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {procedimentoEscolhido && (
              <div className="mt-6 rounded-xl border border-[#e8dccb] bg-[#f7f3ee] p-5">
                <h3 className="font-semibold text-[#55483f]">
                  Resumo do agendamento
                </h3>

                <p className="mt-3 text-sm text-[#55483f]">
                  <strong>Procedimento:</strong> {procedimentoEscolhido.nome}
                </p>

                <p className="mt-2 text-sm text-[#55483f]">
                  <strong>Duração:</strong> {procedimentoEscolhido.duracao}{" "}
                  minutos
                </p>

                <p className="mt-2 text-sm text-[#55483f]">
                  <strong>Valor:</strong>{" "}
                  {procedimentoEscolhido.preco.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={continuarParaData}
              disabled={!procedimentoEscolhido || carregando}
              className="mt-6 w-full rounded-lg bg-[#b69a69] px-5 py-3 font-medium text-white transition hover:bg-[#92764d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continuar
            </button>
          </section>
        )}

        {/* RESUMO NAS PRÓXIMAS ETAPAS */}
        {etapa > 1 && procedimentoEscolhido && (
          <section className="mb-6 rounded-2xl border border-[#e8dccb] bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-[#55483f]">Seu procedimento</h2>

            <div className="mt-3 flex flex-wrap justify-between gap-3">
              <div>
                <p className="font-medium text-[#55483f]">
                  {procedimentoEscolhido.nome}
                </p>

                <p className="text-sm text-[#8b7b6d]">
                  {procedimentoEscolhido.duracao} minutos
                </p>
              </div>

              <p className="font-semibold text-[#b69a69]">
                {procedimentoEscolhido.preco.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </p>
            </div>
          </section>
        )}

        {/* ETAPA 2 - ESCOLHER DATA */}
        {etapa === 2 && (
          <section className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-[#55483f]">
              2. Escolha a data
            </h2>

            <p className="mt-2 text-sm text-[#8b7b6d]">
              Selecione uma data para realizar seu atendimento.
            </p>

            <div className="mt-6">
              <label
                htmlFor="dataAgendamento"
                className="mb-2 block text-sm font-medium text-[#55483f]"
              >
                Data do atendimento
              </label>

              <input
                id="dataAgendamento"
                type="date"
                min={dataMinima}
                max={dataMaxima}
                value={dataSelecionada}
                onClick={(e) => e.currentTarget.showPicker()}
                onChange={(e) => {
                  const valor = e.target.value;

                  if (!valor) {
                    setDataSelecionada("");
                    setHorarioSelecionado("");
                    return;
                  }

                  const [ano, mes, dia] = valor.split("-").map(Number);
                  const data = new Date(ano, mes - 1, dia);

                  if (data.getDay() === 0) {
                    alert("Não é possível realizar agendamentos aos domingos.");

                    setDataSelecionada("");
                    setHorarioSelecionado("");
                    return;
                  }

                  setDataSelecionada(valor);
                  setHorarioSelecionado("");
                }}
                className="w-full cursor-pointer rounded-lg border border-[#e8dccb] p-3 text-[#55483f] outline-none focus:border-[#b69a69]"
              />
            </div>

            {dataSelecionada && (
              <p className="mt-4 text-sm text-[#8b7b6d]">
                Data selecionada:{" "}
                {dataSelecionada.split("-").reverse().join("/")}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setEtapa(1)}
                className="w-full rounded-lg border border-[#b69a69] px-5 py-3 font-medium text-[#92764d] transition hover:bg-[#f7f3ee]"
              >
                Voltar
              </button>

              <button
                type="button"
                onClick={continuarParaHorario}
                disabled={!dataSelecionada}
                className="w-full rounded-lg bg-[#b69a69] px-5 py-3 font-medium text-white transition hover:bg-[#92764d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continuar
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 3 - ESCOLHER HORÁRIO */}
        {etapa === 3 && (
          <section className="rounded-2xl bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-[#55483f]">
              3. Escolha o horário
            </h2>

            <p className="mt-2 text-sm text-[#8b7b6d]">
              Escolha o horário desejado para seu atendimento.
            </p>

            <div className="mt-6">
              <label
                htmlFor="horarioAgendamento"
                className="mb-2 block text-sm font-medium text-[#55483f]"
              >
                Horário do atendimento
              </label>

              <input
                id="horarioAgendamento"
                type="time"
                min="08:00"
                max="18:00"
                value={horarioSelecionado}
                onClick={(e) => e.currentTarget.showPicker()}
                onChange={(e) => setHorarioSelecionado(e.target.value)}
                className="w-full cursor-pointer rounded-lg border border-[#e8dccb] p-3 text-[#55483f] outline-none focus:border-[#b69a69]"
              />

              <p className="mt-2 text-xs text-[#8b7b6d]">
                Funcionamento: segunda a sábado, das 08h às 18h.
              </p>
            </div>

            {horarioSelecionado && (
              <p
                className={`mt-4 text-sm ${
                  horarioValido ? "text-green-700" : "text-red-600"
                }`}
              >
                {horarioValido
                  ? "Horário dentro do período de funcionamento."
                  : "O horário de início deve estar entre 08h e 18h."}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setEtapa(2)}
                className="w-full rounded-lg border border-[#b69a69] px-5 py-3 font-medium text-[#92764d] transition hover:bg-[#f7f3ee]"
              >
                Voltar
              </button>

              <button
                type="button"
                disabled={!horarioValido}
                onClick={finalizarSelecao}
                className="w-full rounded-lg bg-[#b69a69] px-5 py-3 font-medium text-white transition hover:bg-[#92764d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Finalizar seleção
              </button>
            </div>
          </section>
        )}

        {/* ETAPA 4 - REVISÃO E CONFIRMAÇÃO */}
        {etapa === 4 && procedimentoEscolhido && (
          <section className="rounded-2xl bg-white p-8 shadow-sm">
            {agendamentoConcluido ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-3xl text-green-600">
                  ✓
                </div>

                <h2 className="text-2xl font-semibold text-[#55483f]">
                  Agendamento confirmado!
                </h2>

                <p className="mt-2 text-sm text-[#8b7b6d]">
                  Seu horário foi reservado com sucesso. Estamos aguardando você!
                </p>

                <div className="mt-6 rounded-xl bg-[#f7f3ee] p-5 text-left">
                  <p className="text-sm text-[#8b7b6d]">Procedimento</p>
                  <p className="font-semibold text-[#55483f]">
                    {procedimentoEscolhido.nome}
                  </p>

                  <p className="mt-4 text-sm text-[#8b7b6d]">Data</p>
                  <p className="font-semibold text-[#55483f]">
                    {dataSelecionada.split("-").reverse().join("/")}
                  </p>

                  <p className="mt-4 text-sm text-[#8b7b6d]">Horário</p>
                  <p className="font-semibold text-[#55483f]">
                    {horarioSelecionado}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f7f3ee] text-3xl text-[#b69a69]">
                    ✓
                  </div>

                  <h2 className="text-2xl font-semibold text-[#55483f]">
                    Confira seu agendamento
                  </h2>

                  <p className="mt-2 text-sm text-[#8b7b6d]">
                    Revise as informações antes de continuar.
                  </p>
                </div>

                <div className="space-y-4 rounded-xl bg-[#f7f3ee] p-5">
                  <div>
                    <p className="text-sm text-[#8b7b6d]">Procedimento</p>
                    <p className="font-semibold text-[#55483f]">
                      {procedimentoEscolhido.nome}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#8b7b6d]">Data</p>
                    <p className="font-semibold text-[#55483f]">
                      {dataSelecionada.split("-").reverse().join("/")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#8b7b6d]">Horário</p>
                    <p className="font-semibold text-[#55483f]">
                      {horarioSelecionado}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-[#8b7b6d]">Duração</p>
                    <p className="font-semibold text-[#55483f]">
                      {procedimentoEscolhido.duracao} minutos
                    </p>
                  </div>

                  <div className="border-t border-[#e8dccb] pt-4">
                    <p className="text-sm text-[#8b7b6d]">Valor</p>
                    <p className="text-xl font-semibold text-[#b69a69]">
                      {procedimentoEscolhido.preco.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </p>
                  </div>
                </div>

                {erroAgendamento && (
                  <p role="alert" className="mt-4 text-sm text-red-600">
                    {erroAgendamento}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setEtapa(3)}
                  className="mt-6 w-full rounded-lg border border-[#b69a69] px-5 py-3 font-medium text-[#92764d] hover:bg-[#f7f3ee]"
                >
                  Alterar horário
                </button>

                <button
                  type="button"
                  onClick={confirmarAgendamento}
                  disabled={salvando}
                  className="mt-3 w-full rounded-lg bg-[#b69a69] px-6 py-3 text-white transition hover:bg-[#a58a5d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {salvando ? "Confirmando..." : "Confirmar agendamento"}
                </button>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
