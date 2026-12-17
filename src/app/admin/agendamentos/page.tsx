"use client"

import { useCallback, useEffect, useState } from "react"
import { CalendarDays, Clock, User, Scissors } from "lucide-react"

interface Agendamento {
    id: number
    clienteId: number
    procedimentoId: number
    dataHora: string
    valor: number
    status: string
    cliente:{
        id: number
        nome: string
        email: string
        telefone: string | null
    }
    procedimento:{
        id: number
        nome: string
        duracao: number
    }
    statusPagamento: string
    formaPagamento: string | null
    dataPagamento: string | null
}

export default function AgendamentosPage(){
    const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState("")

    const [atualizandoStatus, setAtualizandoStatus] = useState<number | null>(null)
    const [erroStatus, setErroStatus] = useState("")

    const [filtroStatus, setFiltroStatus] = useState("TODOS")
    const [filtroData, setFiltroData] = useState("")

    const [agendamentoEditando, setAgendamentoEditando] = useState<number |null>(null)
    const [novoValor, setNovoValor] = useState("")
    const [salvandoValor, setSalvandoValor] = useState(false)
    const [erroValor, setErroValor] = useState("")

    const [agendamentoPagamento, setAgendamentoPagamento] = useState<number | null>(null)
    const [formaPagamento, setFormaPagamento] = useState("")
    const [salvandoPagamento, setSalvandoPagamento] = useState(false)
    const [erroPagamento, setErroPagamento] = useState ("") 


    const carregarAgendamentos = useCallback(async () => {
        try{
            setErro("")

            const resposta = await fetch("/api/agendamentos")

            if(!resposta.ok){
                throw new Error("Não foi possível carregar os agendamentos.")
            }

            const dados: Agendamento[] = await resposta.json()

            setAgendamentos(dados)
        }catch(error){
            console.error("Erro ao carregar os agendamentos.",error)
            setErro("Erro ao carregar os agendamentos.")
        }finally{setCarregando(false)}
    },[])

    useEffect(() => {
        carregarAgendamentos()
    },[carregarAgendamentos])

    async function salvarValorAgendamento() {
        if(agendamentoEditando === null) return

        try{
            setSalvandoValor(true)
            setErroValor("")

            const resposta = await fetch("/api/agendamentos",{
                method: "PATCH",
                headers:{
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify({
                    id: agendamentoEditando,
                    valor: Number(novoValor)
                })
            })

            const dados = await resposta.json()

            if(!resposta.ok){
                throw new Error(dados.erro || "Não foi possível atualizar o valor.")
            }

            await carregarAgendamentos()

            setAgendamentoEditando(null)
            setNovoValor("")

        }catch(error){
            console.error("Erro ao atualizar valor",error)

            setErroValor(
                error instanceof Error
                    ? error.message
                    : "Erro ao atualizar o valor"
            )
        }finally{
            setSalvandoValor(false)
        }
    }

    
    
    // async function atualizarStatusAgendamento(
    //     id: number,
    //     status: string
    // ) {

    //     console.log("ALTERAÇÃO SOLICITADA:", { id, status });

    //     try {
    //         console.log("ENVIANDO PATCH PARA API");

    //         const resposta = await fetch("/api/agendamentos", {
    //             method: "PATCH",
    //             headers: {
    //                 "Content-Type": "application/json",
    //             },
    //             body: JSON.stringify({
    //                 id,
    //                 status,
    //             }),
    //         });

    //         console.log("RESPOSTA DA API:", resposta.status);

    //         const dados = await resposta.json();

    //         console.log("DADOS RECEBIDOS:", dados);

    //         if (!resposta.ok) {
    //             throw new Error(
    //                 dados.erro || "Não foi possível atualizar o status."
    //             );
    //         }

    //         setAgendamentos((anteriores) =>
    //             anteriores.map((agendamento) =>
    //                 agendamento.id === id
    //                     ? {
    //                         ...agendamento,
    //                         status: dados.agendamento.status,
    //                         statusPagamento: dados.agendamento.statusPagamento,
    //                         formaPagamento: dados.agendamento.formaPagamento,
    //                         dataPagamento: dados.agendamento.dataPagamento,
    //                     }
    //                     : agendamento
    //             )
    //         );

    //     } catch (error) {
    //         console.error("Erro ao atualizar status:", error);

    //         alert(
    //             error instanceof Error
    //                 ? error.message
    //                 : "Erro ao atualizar o status."
    //         );
    //     }
    // }

    async function atualizarStatusAgendamento(
        id: number,
        status: string
    ){
        try{
            setAtualizandoStatus(id)
            setErroStatus("")

            const resposta = await fetch("/api/agendamentos", {
                method: "PATCH",
                headers: {
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify({
                    id,
                    status
                })
            })

            const dados = await resposta.json()

            if(!resposta.ok){
                throw new Error(
                    dados.erro || "Não foi possível atualizar o status."
                )
            }

            setAgendamentos((anteriores) =>
                anteriores.map((agendamento) =>
                    agendamento.id === id
                        ? {
                            ...agendamento,
                            status: dados.agendamento.status,
                            statusPagamento: dados.agendamento.statusPagamento,
                            formaPagamento: dados.agendamento.formaPagamento,
                            dataPagamento: dados.agendamento.dataPagamento
                        }
                        : agendamento
                )
            )
        }catch(error){
            console.error("Erro ao atualizar status:",error)

            setErroStatus(
                error instanceof Error
                    ? error.message
                    : "Erro ao atualizar o status."
            )
        }finally{
            setAtualizandoStatus(null)
        }
    }


    async function registrarPagamento() {
        if(agendamentoPagamento === null || !formaPagamento){
            setErroPagamento("Selecione uma forma de pagamento")
            return
        }

        try{
            setSalvandoPagamento(true)
            setErroPagamento("")

            const resposta = await fetch("/api/agendamentos", {
                method:"PATCH",
                headers: {
                    "Content-Type" : "application/json"
                },
                body: JSON.stringify({
                    id: agendamentoPagamento,
                    statusPagamento: "PAGO",
                    formaPagamento
                })
            })
            
            const dados = await resposta.json()

            if(!resposta.ok){
                throw new Error(
                    dados.erro || "Não foi possível registrar o pagamento."
                )
            }

            setAgendamentos((anteriores) =>
                anteriores.map((agendamento) =>
                    agendamento.id === agendamentoPagamento
                        ? {
                            ...agendamento,
                            statusPagamento: dados.agendamento.statusPagamento,
                            formaPagamento: dados.agendamento.formaPagamento,
                            dataPagamento: dados.agendamento.dataPagamento,
                        }
                        : agendamento
                    )
            )

            setAgendamentoPagamento(null)
            setFormaPagamento("")
 
        }catch(error){
            console.error("Erro ao registrar pagamento:", error)

            setErroPagamento(
                error instanceof Error
                    ? error.message
                    : "Erro ao registrar pagamento."
            )

        }finally{
            setSalvandoPagamento(false)
        }
    }

    function formatarData(dataHora: string){
        return new Date(dataHora).toLocaleDateString("pt-BR",{
            timeZone:"America/Sao_Paulo"
        })
    }

    function formatarHorario(dataHora: string) {
        return new Date(dataHora).toLocaleTimeString("pt-BR", {
            timeZone: "America/Sao_Paulo",
            hour: "2-digit",
            minute: "2-digit",
        });
}

    function formatarValor(valor: number){
        return Number(valor).toLocaleString("pt-BR",{
            style: "currency",
            currency: "BRL"
        })
    }

    const agendamentosFiltrados = agendamentos.filter((agendamento) => {
        const correspondeStatus = 
            filtroStatus === "TODOS" || agendamento.status === filtroStatus

        const dataAgendamento = new Date(agendamento.dataHora)
            .toLocaleDateString("en-CA", {
                timeZone: "America/Sao_Paulo"
            })
        
        const correspondeData = 
            !filtroData || dataAgendamento === filtroData

        return correspondeStatus && correspondeData
    })

    //Indicadores
    const totalConfirmados = agendamentos.filter(
        (agendamento) => agendamento.status === "CONFIRMADO"
    ).length

    const totalConcluidos = agendamentos.filter(
        (agendamento) => agendamento.status === "CONCLUIDO"
    ).length

    const totalCancelados = agendamentos.filter(
        (agendamento) => agendamento.status === "CANCELADO"
    ).length

    return(
        <div className="min-h-screen bg-[#f7f3ee] p-6">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold text-[#55483f]">
                        Agendamentos
                    </h1>
                    <p className="mt-1 text-sm text-[#8b7b6d]">
                        Consulte e acompanhe os agendamentos do salão.
                    </p>
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-[#8b7b6d]">
                            Total de agendamentos
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-[#55483f]">
                            {agendamentos.length}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-[#8b7b6d]">
                            Confirmados
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-blue-600">
                            {totalConfirmados}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-[#8b7b6d]">
                            Concluídos
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-green-600">
                            {totalConcluidos}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-[#8b7b6d]">
                            Cancelados
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-red-600">
                            {totalCancelados}
                        </p>
                    </div>
                </div>

                {/* Filtros */}
                <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
                    <div className="flex flex-1 flex-col gap-2">
                        <label
                        htmlFor="filtroStatus"
                        className="text-sm font-medium text-[#55483f]"
                        >
                        Filtrar por status
                        </label>

                        <select
                        id="filtroStatus"
                        value={filtroStatus}
                        onChange={(e) => setFiltroStatus(e.target.value)}
                        className="rounded-lg border border-[#eee5dc] bg-white px-4 py-2 text-sm text-[#55483f] outline-none focus:border-[#b69a69]"
                        >
                        <option value="TODOS">Todos</option>
                        <option value="CONFIRMADO">Confirmados</option>
                        <option value="CONCLUIDO">Concluídos</option>
                        <option value="CANCELADO">Cancelados</option>
                        </select>
                    </div>

                    <div className="flex flex-1 flex-col gap-2">
                        <label
                        htmlFor="filtroData"
                        className="text-sm font-medium text-[#55483f]"
                        >
                        Filtrar por data
                        </label>

                        <input
                            id="filtroData"
                            type="date"
                            value={filtroData}
                            onChange={(e) => setFiltroData(e.target.value)}
                            onClick={(e) => {
                                e.currentTarget.showPicker();
                            }}
                            className="rounded-lg border border-[#eee5dc] bg-white px-4 py-2 text-sm text-[#55483f] outline-none focus:border-[#b69a69]"
                        />
                    </div>

                    {/* //Limpar Filtros */}
                    <button
                        type="button"
                        onClick={() => {
                            setFiltroStatus("TODOS")
                            setFiltroData("")
                        }}
                        className="self-end rounded-lg border border-[#d8cec2] px-4 py-2 text-sm font-medium text-[#55483f] transition hover:bg-[#f7f3ee]"
                    >
                        Limpar filtros
                    </button>
                </div>

                {carregando &&(
                    <div className="rounded-xl bg-white p-6 text-center shadow-sm text-[#8b7b6d]">
                        Carregando agendamentos...
                    </div>
                )}

                {!carregando && erro &&(
                    <div className="rounded-xl bg-white p-6 text-center text-red-600 shadow sm">
                        {erro}
                    </div>
                )}

                {erroStatus && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {erroStatus}

                        <button
                            type="button"
                            onClick={() => setErroStatus("")}
                            className="ml-3 font-medium underline"
                        >
                            Fechar
                        </button>
                    </div>
                )}

                {!carregando && !erro && agendamentos.length === 0 && (
                    <div className="rounded-xl bg-white p-6 text-center shadow-sm text-[#8b7b6d]">
                        Nenhum agendamento encontrado.
                    </div>
                )}

                {!carregando && !erro && agendamentos.length > 0 && (
                    <div className="overflow-hidden rounded-xl bg-white shadow sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[#f7f3ee]">
                                    <tr className="text-sm text-[#8b7b6d]">
                                        <th className="px-6 py-4 font-medium">Cliente</th>
                                        <th className="px-6 py-4 font-medium">Procedimento</th>
                                        <th className="px-6 py-4 font-medium">Data</th>
                                        <th className="px-6 py-4 font-medium">Horário</th>
                                        <th className="px-6 py-4 font-medium">Valor</th>
                                        <th className="px-6 py-4 font-medium">Pagamento</th>
                                        <th className="px-6 py-4 font-medium">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#eee5dc]">
                                    {agendamentosFiltrados.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-6 py-10 text-center text-sm text-[#8b7b6d]"
                                            >
                                                Nenhum agendamento encontrado para este status.
                                            </td>
                                        </tr>
                                    ) : (
                                            agendamentosFiltrados.map((agendamento) => (
                                                <tr key={agendamento.id} className="text-sm text-[#55483f]">
                                                    <td className="px-6 py-4">
                                                        <div className="font-medium">{agendamento.cliente.nome}</div>
                                                        <div className="mt-1 text-xs text-[#8b7b6d]">
                                                            {agendamento.cliente.email}
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div>{agendamento.procedimento.nome}</div>
                                                        <div className="mt-1 text-xs text-[#8b7b6d]">
                                                            {agendamento.procedimento.duracao} minutos
                                                        </div>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {formatarData(agendamento.dataHora)}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {formatarHorario(agendamento.dataHora)}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col items-start gap-2">
                                                            <span>{formatarValor(agendamento.valor)}</span>

                                                            <button
                                                            type="button"
                                                            onClick={() => {
                                                                setAgendamentoEditando(agendamento.id);
                                                                setNovoValor(String(agendamento.valor));
                                                                setErroValor("");
                                                            }}
                                                            className="text-xs font-medium text-[#b69a69] hover:text-[#92764d]"
                                                            >
                                                            Editar valor
                                                            </button>
                                                        </div>
                                                    </td>
                                                    
                                                    

                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col items-start gap-2">
                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                                agendamento.statusPagamento === "PAGO"
                                                                    ? "bg-green-100 text-green-700"
                                                                    : agendamento.statusPagamento === "NAO_RECEBIDO"
                                                                        ? "bg-gray-100 text-gray-600"
                                                                        : "bg-yellow-100 text-yellow-700"
                                                            }`}
                                                        >
                                                            {agendamento.statusPagamento === "PAGO"
                                                                ? "Pago"
                                                                : agendamento.statusPagamento === "NAO_RECEBIDO"
                                                                    ? "Não recebido"
                                                                    : "Pendente"}
                                                        </span>

                                                        {agendamento.statusPagamento === "PAGO" && (
                                                            <span className="text-xs text-[#8b7b6d]">
                                                                {agendamento.formaPagamento}
                                                            </span>
                                                        )}

                                                        {agendamento.status !== "CANCELADO" &&
                                                            agendamento.statusPagamento !== "NAO_RECEBIDO" && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setAgendamentoPagamento(agendamento.id);
                                                                        setFormaPagamento(agendamento.formaPagamento || "");
                                                                        setErroPagamento("");
                                                                    }}
                                                                    className="text-xs font-medium text-[#b69a69] hover:text-[#92764d]"
                                                                >
                                                                    {agendamento.statusPagamento === "PAGO"
                                                                        ? "Alterar pagamento"
                                                                        : "Registrar pagamento"}
                                                                </button>
                                                            )}
                                                    </div>
                                                </td>


                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-col items-start gap-2">
                                                            <span
                                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                                    agendamento.status === "CONFIRMADO"
                                                                        ? "bg-blue-100 text-blue-700"
                                                                        : agendamento.status === "CONCLUIDO"
                                                                        ? "bg-green-100 text-green-700"
                                                                        : "bg-red-100 text-red-700"
                                                                }`}
                                                            >
                                                                {agendamento.status === "CONCLUIDO"
                                                                    ? "Concluído"
                                                                    : agendamento.status === "CANCELADO"
                                                                    ? "Cancelado"
                                                                    : "Confirmado"}
                                                            </span>

                                                            <select
                                                                value={agendamento.status}
                                                                disabled={atualizandoStatus === agendamento.id}
                                                                onChange={(e) =>
                                                                    atualizarStatusAgendamento(
                                                                        agendamento.id,
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="rounded-lg border border-[#d8cec2] bg-white px-2 py-1 text-xs outline-none focus:border-[#b69a69]"
                                                            >
                                                                <option value="CONFIRMADO">Confirmado</option>
                                                                <option value="CONCLUIDO">Concluído</option>
                                                                <option value="CANCELADO">Cancelado</option>
                                                            </select>
                                                        </div>
                                                    </td>
                                                </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {agendamentoEditando !== null &&(
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-xl font-semi text-[#55483f]">
                                Alterar valor do agendamento
                            </h2>
                            <p className="mt-2 text-sm text-[#8b7b6d]">
                                Informe o valor final do atendimento.
                            </p>

                            <div className="mt-5">
                                <label htmlFor="novoValor" className="mb-2 block text-sm font-medium text-[#55483f]">
                                    Novo Valor(R$)
                                </label>
                                <input 
                                    id="novoValor"
                                    type="number" 
                                    min="0"
                                    step="0.01"
                                    required
                                    value={novoValor}
                                    onChange={(e) => setNovoValor(e.target.value)}
                                    className="w-full rounded-lg border border-[#d8cec2] px-4 py-3 outline-none focus:border-[#b69a69]"
                                />
                            </div>

                            {erroValor && (
                                <p className="mt-3 text-sm text-red-600">
                                    {erroValor}
                                </p>
                            )}

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAgendamentoEditando(null)
                                        setNovoValor("")
                                        setErroValor("")
                                    }}
                                    disabled={salvandoValor}
                                    className="rounded-lg border border-[#d8cec2] px-4 py-2 text-sm text-[#55483f] hover:bg-[#f7f3ee]"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    onClick={salvarValorAgendamento}
                                    disabled={salvandoValor || novoValor.trim() === ""}
                                    className="rounded-lg bg-[#b69a69] px-4 py-2 text-sm font-medium text-white hover:bg-[#a4895c] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {salvandoValor ? "Salvando..." : "Salvar valor"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                
                {agendamentoPagamento !== null && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h2 className="text-xl font-semibold text-[#55483f]">
                                Registrar pagamento
                            </h2>

                            <p className="mt-2 text-sm text-[#8b7b6d]">
                                Selecione a forma utilizada para receber o pagamento.
                            </p>

                            <div className="mt-5">
                                <label
                                    htmlFor="formaPagamento"
                                    className="mb-2 block text-sm font-medium text-[#55483f]"
                                >
                                    Forma de pagamento
                                </label>

                                <select
                                    id="formaPagamento"
                                    value={formaPagamento}
                                    onChange={(e) => setFormaPagamento(e.target.value)}
                                    className="w-full rounded-lg border border-[#d8cec2] bg-white px-4 py-3 outline-none focus:border-[#b69a69]"
                                >
                                    <option value="">Selecione uma opção</option>
                                    <option value="PIX">Pix</option>
                                    <option value="DINHEIRO">Dinheiro</option>
                                    <option value="CARTAO">Cartão</option>
                                    <option value="OUTRO">Outro</option>
                                </select>
                            </div>

                            {erroPagamento && (
                                <p className="mt-3 text-sm text-red-600">
                                    {erroPagamento}
                                </p>
                            )}

                            <div className="mt-6 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAgendamentoPagamento(null);
                                        setFormaPagamento("");
                                        setErroPagamento("");
                                    }}
                                    disabled={salvandoPagamento}
                                    className="rounded-lg border border-[#d8cec2] px-4 py-2 text-sm text-[#55483f] hover:bg-[#f7f3ee]"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    onClick={registrarPagamento}
                                    disabled={salvandoPagamento || !formaPagamento}
                                    className="rounded-lg bg-[#b69a69] px-4 py-2 text-sm font-medium text-white hover:bg-[#a4895c] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {salvandoPagamento ? "Salvando..." : "Confirmar pagamento"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}