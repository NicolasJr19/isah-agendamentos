import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { Prisma } from "../../../../generated/prisma/client"
import { verificarAdmin } from "@/lib/auth/admin";

async function exigirAdmin(){
    const {autorizado, usuario} = await verificarAdmin()

    if(!usuario){
        return NextResponse.json(
            {erro: "Usuário não autenticado."},
            {status: 401}
        )
    }

    if(!autorizado){
        return NextResponse.json(
            {erro: "Usuário não autenticado."},
            {status: 403}
        )
    }

    return null
}

export async function GET() {
    try{
        const erroAutorizacao = await exigirAdmin()

        if(erroAutorizacao){
            return erroAutorizacao
        }

        const agendamentos = await prisma.agendamento.findMany({
            include:{
                cliente:{
                    select:{
                        id: true,
                        nome: true,
                        email: true,
                        telefone: true,
                    }
                },
                procedimento:{
                    select:{
                        id:true,
                        nome: true,
                        duracao: true
                    }
                }
            },
            orderBy:{
                dataHora: "asc"
            }
        })
        return NextResponse.json(agendamentos)
    }catch(error){
        console.error("Erro ao buscar agendamentos:", error)

        return NextResponse.json(
            {erro: "Não foi possível consultar os agendamentos."},
            {status: 500}
        )
    }
}

// Edita valor, status e pagamento
export async function PATCH(request: Request) {
    try {
        const erroAutorizacao = await exigirAdmin();

        if (erroAutorizacao) {
            return erroAutorizacao;
        }

        const body = await request.json();
        const id = Number(body.id);

        // Validação do ID
        if (!Number.isInteger(id) || id <= 0) {
            return NextResponse.json(
                { erro: "ID do agendamento inválido." },
                { status: 400 }
            );
        }

        // Busca o agendamento existente
        const agendamentoExistente = await prisma.agendamento.findUnique({
            where: { id }
        });

        if (!agendamentoExistente) {
            return NextResponse.json(
                { erro: "Agendamento não encontrado." },
                { status: 404 }
            );
        }

        // Dados que serão atualizados
        const dadosAtualizacao: {
            valor?: number;
            status?: string;
            statusPagamento?: string;
            formaPagamento?: string | null;
            dataPagamento?: Date | null;
        } = {};

        // Validação do valor
        if (body.valor !== undefined) {
            const valor = Number(body.valor);

            if (
                body.valor === "" ||
                !Number.isFinite(valor) ||
                valor < 0 ||
                !/^\d+(\.\d{1,2})?$/.test(String(body.valor))
            ) {
                return NextResponse.json(
                    { erro: "Valor informado inválido." },
                    { status: 400 }
                );
            }

            dadosAtualizacao.valor = valor;
        }

        // Validação do status do agendamento
        if (body.status !== undefined) {
            const statusPermitidos = [
                "CONFIRMADO",
                "CONCLUIDO",
                "CANCELADO"
            ];

            if (!statusPermitidos.includes(body.status)) {
                return NextResponse.json(
                    { erro: "Status informado inválido." },
                    { status: 400 }
                );
            }

            dadosAtualizacao.status = body.status;
        }

        // Validação do pagamento
        if (body.statusPagamento !== undefined) {
            const statusPagamentoPermitidos = [
                "PENDENTE",
                "PAGO",
                "NAO_RECEBIDO"
            ];

            if (!statusPagamentoPermitidos.includes(body.statusPagamento)) {
                return NextResponse.json(
                    { erro: "Status de pagamento inválido." },
                    { status: 400 }
                );
            }

            dadosAtualizacao.statusPagamento = body.statusPagamento;

            if (body.statusPagamento === "PAGO") {
                const formasPagamentoPermitidas = [
                    "PIX",
                    "DINHEIRO",
                    "CARTAO",
                    "OUTRO"
                ];

                if (!formasPagamentoPermitidas.includes(body.formaPagamento)) {
                    return NextResponse.json(
                        { erro: "Informe uma forma de pagamento válida." },
                        { status: 400 }
                    );
                }

                dadosAtualizacao.formaPagamento = body.formaPagamento;

                // Preserva a data original ao alterar a forma de pagamento
                dadosAtualizacao.dataPagamento =
                    agendamentoExistente.statusPagamento === "PAGO"
                        ? agendamentoExistente.dataPagamento
                        : new Date();

            } else {
                // Limpa os dados quando não existe pagamento recebido
                dadosAtualizacao.formaPagamento = null;
                dadosAtualizacao.dataPagamento = null;
            }
        }

        // Cancelamento sempre prevalece sobre o status de pagamento
        if (body.status === "CANCELADO") {
            dadosAtualizacao.statusPagamento = "NAO_RECEBIDO";
            dadosAtualizacao.formaPagamento = null;
            dadosAtualizacao.dataPagamento = null;
        }

        // Ao concluir um agendamento cancelado, volta para pendente
        // Ao reativar um agendamento cancelado, volta para pendente
        if (
            agendamentoExistente.status === "CANCELADO" &&
            (body.status === "CONCLUIDO" || body.status === "CONFIRMADO")
        ) {
            dadosAtualizacao.statusPagamento = "PENDENTE";
            dadosAtualizacao.formaPagamento = null;
            dadosAtualizacao.dataPagamento = null;
        }

        // Verifica se existe alguma informação para atualizar
        if (Object.keys(dadosAtualizacao).length === 0) {
            return NextResponse.json(
                { erro: "Nenhuma informação para atualizar." },
                { status: 400 }
            );
        }

        // Atualiza o agendamento no banco de dados
        const agendamentoAtualizado = await prisma.agendamento.update({
            where: { id },
            data: dadosAtualizacao
        });

        return NextResponse.json({
            mensagem: "Agendamento atualizado com sucesso.",
            agendamento: agendamentoAtualizado
        });

    } catch (error) {
        console.error("Erro ao atualizar agendamento:", error);

        return NextResponse.json(
            { erro: "Não foi possível atualizar o agendamento." },
            { status: 500 }
        );
    }
}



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

        const cliente = await prisma.cliente.findUnique({
            where: {
                authUserId: user.id
            }
        })

        if(!cliente){
            return NextResponse.json(
                {erro: "Cliente não encontrado. Faça o login ou cadastre-se para realizar um agendamento."},
                {status: 404}
            )
        }

        const body = await request.json()

        const procedimentoId = Number(body.procedimentoId)
        const data = body.data
        const horario = body.horario

        if(
            !Number.isInteger(procedimentoId) ||
            procedimentoId <= 0 ||
            typeof data !== "string" ||
            typeof horario !== "string"
        ){
            return NextResponse.json(
                {erro: "Dados do agendamento inválidos."},
                {status: 400}
            )
        }

        const procedimento = await prisma.procedimento.findFirst({
            where: {
                id: procedimentoId,
                ativo: true,
            }
        })

        if(!procedimento){
            return NextResponse.json(
                {erro: "Procedimento não encontrado ou indisponível."},
                {status: 404}
            )
        }

        // Validar formatado da data
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
            return NextResponse.json(
                {erro: "Data inválida."},
                {status: 400}
            )
        }

        const [ano,mes,dia] = data.split("-").map(Number)
        const dataValidada = new Date(Date.UTC(ano, mes -1, dia))

        if(
            dataValidada.getUTCFullYear() !== ano ||
            dataValidada.getUTCMonth() !== mes -1 ||
            dataValidada.getUTCDate() !== dia
        ){
            return NextResponse.json(
                {erro: "Data inválida."},
                {status:400}
            )
        }

        //validar período permitido para agendamento
        const partesHoje = new Intl.DateTimeFormat("en-CA",{
            timeZone: "America/Sao_Paulo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date())

        const anoHoje = Number(partesHoje.find(p => p.type === "year")?.value)
        const mesHoje = Number(partesHoje.find(p => p.type === "month")?.value)
        const diaHoje = Number(partesHoje.find(p => p.type === "day")?.value)

        const hoje = Date.UTC(anoHoje, mesHoje - 1, diaHoje)
        const dataEscolhida = Date.UTC(ano, mes - 1, dia)
        const limite = hoje + 30 * 24 * 60 * 60 * 1000

        if(dataEscolhida < hoje || dataEscolhida > limite){
            return NextResponse.json(
                {erro: "Escolha uma data entre hoje e os próximos 30 dias."},
                {status: 400}
            )
        }

        //Impedir agendamentos aos domingos
        if(dataValidada.getUTCDay() === 0){
            return NextResponse.json(
                {erro: "Não realizamos agendamentos aos domingos."},
                {status: 400}
            )
        }

        //Validar formato do horário
        if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)){
            return NextResponse.json(
                {erro: "Horário inválido."},
                {status:400} 
            )
        }

        //Validar horário de funcionamento
        const [hora, minuto] = horario.split(":").map(Number)

        const inicio = hora * 60 + minuto

        const dataHoraInicio = new Date(
            `${data}T${horario}:00-03:00`
        )

        const dataHoraFim = new Date(
            dataHoraInicio.getTime() + procedimento.duracao * 60 *1000
        )

        //Impedir agendamentos em horários que já passaram
        if(dataHoraInicio <= new Date()){
            return NextResponse.json(
                {erro: "Não é possível agendar para um horário que já passou."},
                {status: 400}
            )
        }

        if (inicio < 8 * 60 || inicio > 18 * 60) {
            return NextResponse.json(
                { erro: "O horário de início deve estar entre 08h e 18h." },
                { status: 400 }
            );

        }

        //definir inicio do dia selcionado
        const inicioDoDia = new Date (`${data}T00:00:00-03:00`)

        // Verificar conflitos e salvar dentro de uma transação
        const agendamento = await prisma.$transaction(
            async (tx) => {
                const agendamentosExistentes = await tx.agendamento.findMany({
                    where: {
                        dataHora: {
                            gte: inicioDoDia,
                            lt: dataHoraFim,
                        },
                        status: {
                            not: "CANCELADO",
                        },
                    },
                    include: {
                        procedimento: {
                            select: {
                                duracao: true,
                            },
                        },
                    },
                });

                const existeConflito = agendamentosExistentes.some((item) => {
                    const inicioExistente = item.dataHora;

                    const fimExistente = new Date(
                        inicioExistente.getTime() +
                        item.procedimento.duracao * 60 * 1000
                    );

                    return (
                        dataHoraInicio < fimExistente &&
                        dataHoraFim > inicioExistente
                    );
                });

                if (existeConflito) {
                    return null;
                }

                return await tx.agendamento.create({
                    data: {
                        clienteId: cliente.id,
                        procedimentoId: procedimento.id,
                        dataHora: dataHoraInicio,
                        valor: procedimento.preco,
                        status: "CONFIRMADO",
                    },
                });
            },
            {
                isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
            }
        );

        // Impedir agendamento em horário ocupado
        if (!agendamento) {
            return NextResponse.json(
                { erro: "Este horário não está mais disponível. Escolha outro horário." },
                { status: 409 }
            );
        }

        // Retornar confirmação
        return NextResponse.json(
            {
                mensagem: "Agendamento realizado com sucesso!",
                agendamento,
            },
            { status: 201 }
        );

    }catch(error){
        console.error("Erro ao iniciar agendamento:",error)

        if(
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2034"
        ){
            return NextResponse.json(
                {
                    erro: "Este horário acabou de ser reservado. Escolha outro horário."
                },
                {status: 409}
            )
        }

        return NextResponse.json(
            {erro: "Não foi possível realizar o agendamento."},
            {status: 500}
        )
    }
    
}