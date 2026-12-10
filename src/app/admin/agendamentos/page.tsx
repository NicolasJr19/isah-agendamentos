"use client"

import { useCallback, useEffect, useState } from "react"
import { CalendarDays, Clock, User, Scissors } from "lucide-react"

interface Agendamento {
    id: number
    clientId: number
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
}

export default function AgendamentosPage(){
    const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState("")
    const [filtroStatus, setFiltroStatus] = useState("TODOS")
    const [filtroData, setFiltroData] = useState("")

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

                <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
                    <p className="text-sm text-[#8b7b6d]">
                        Total de agendamentos
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-[#55483f]">
                        {agendamentos.length}
                    </p>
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
                                        <th className="px-6 py-4 font-medium">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#eee5dc]">
                                    {agendamentosFiltrados.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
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
                                                        {formatarValor(agendamento.valor)}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {agendamento.status}
                                                    </td>
                                                </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}