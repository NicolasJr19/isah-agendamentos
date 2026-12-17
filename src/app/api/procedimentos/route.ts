
import { prisma } from "@/lib/prisma";
import { verificarAdmin } from "@/lib/auth/admin";

async function exigirAdmin() {
  const {autorizado, usuario} =  await verificarAdmin()

  if(!usuario){
    return Response.json(
      {erro: "Usuário não autenticado."},
      {status: 401}
    )
  }

  if(!autorizado){
    return Response.json(
      {erro: "Acesso não autorizado."},
      {status: 403}
    )
  }
  return null
}

function validarDados(body: any) {
  const { nome, descricao, preco, duracao } = body;

  return (
    typeof nome === "string" &&
    nome.trim().length > 0 &&
    typeof descricao === "string" &&
    descricao.trim().length > 0 &&
    Number.isFinite(Number(preco)) &&
    Number(preco) > 0 &&
    Number.isInteger(Number(duracao)) &&
    Number(duracao) > 0
  );
}

// LISTAR PROCEDIMENTOS
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const somenteAtivos = searchParams.get("ativos") === "true";

    if (!somenteAtivos) {
      const erroAutorizacao = await exigirAdmin();

      if (erroAutorizacao) {
        return erroAutorizacao;
      }
    }

    const procedimentos = await prisma.procedimento.findMany({
      where: somenteAtivos
        ? { ativo: true }
        : undefined,
      orderBy: {
        nome: "asc",
      },
    });

    return Response.json(
      procedimentos.map((procedimento) => ({
        ...procedimento,
        preco: Number(procedimento.preco),
      }))
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { erro: "Não foi possível carregar os procedimentos." },
      { status: 500 }
    );
  }
}

// CADASTRAR PROCEDIMENTO
export async function POST(request: Request) {
  try {
    const erroAutorizacao = await exigirAdmin()
    if(erroAutorizacao){
      return erroAutorizacao
    }

    const body = await request.json();

    if (!validarDados(body)) {
      return Response.json(
        { erro: "Dados inválidos." },
        { status: 400 }
      );
    }

    const procedimento = await prisma.procedimento.create({
      data: {
        nome: body.nome.trim(),
        descricao: body.descricao.trim(),
        preco: Number(body.preco),
        duracao: Number(body.duracao),
      },
    });

    return Response.json(
      {
        ...procedimento,
        preco: Number(procedimento.preco),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { erro: "Erro ao cadastrar procedimento." },
      { status: 500 }
    );
  }
}

// EDITAR PROCEDIMENTO
export async function PUT(request: Request) {
  try {
    const erroAutorizacao = await exigirAdmin();
    if (erroAutorizacao) {
      return erroAutorizacao;
    }

    const body = await request.json();

    if (!Number.isInteger(Number(body.id)) || Number(body.id) <= 0) {
      return Response.json(
        { erro: "ID inválido." },
        { status: 400 }
      );
    }

    if (!validarDados(body)) {
      return Response.json(
        { erro: "Dados inválidos." },
        { status: 400 }
      );
    }

    const procedimento = await prisma.procedimento.update({
      where: { id: Number(body.id) },
      data: {
        nome: body.nome.trim(),
        descricao: body.descricao.trim(),
        preco: Number(body.preco),
        duracao: Number(body.duracao),
      },
    });

    return Response.json({
      ...procedimento,
      preco: Number(procedimento.preco),
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { erro: "Não foi possível atualizar o procedimento." },
      { status: 500 }
    );
  }
}

// EXCLUIR PROCEDIMENTO
export async function DELETE(request: Request) {
  try {
    const erroAutorizacao = await exigirAdmin();
    if (erroAutorizacao) {
      return erroAutorizacao;
    }

    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));

    if (!Number.isInteger(id) || id <= 0) {
      return Response.json(
        { erro: "ID inválido." },
        { status: 400 }
      );
    }

    //Verifica se o procedimento existe
    const procedimento = await prisma.procedimento.findUnique({
      where: {id}
    })

    if(!procedimento){
      return Response.json(
        {erro: "Procedimento não encontrado."},
        {status: 404}
      )
    }

    //Verifica se existem agendamentos vinculados
    const agendamentosVinculados = await prisma.agendamento.count({
      where: {procedimentoId: id}
    })

    if(agendamentosVinculados > 0){
      return Response.json(
        {
          erro: "Este procedimento possui agendamentos vinculados e não pode ser excluído. Você pode desativá-lo."
        },
        {status: 409}
      )
    }

    await prisma.procedimento.delete({
      where: {id}
    })

    return Response.json({
      mensagem: "Procedimento excluído com sucesso.",
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { erro: "Não foi possível excluir o procedimento." },
      { status: 500 }
    );
  }
}

//PATCH - ATIVAR OU DESATIVAR PRCEDIMENTO
export async function PATCH(request: Request) {
  try{
    const erroAutorizacao = await exigirAdmin();
    if (erroAutorizacao) {
      return erroAutorizacao;
    }

    const body = await request.json()

    if(
      !Number.isInteger(Number(body.id)) ||
      Number(body.id) <= 0 ||
      typeof body.ativo !== "boolean"
    ){
      return Response.json(
        {erro: "Dados inválidos."},
        {status: 400}
      )
    }

    const procedimento = await prisma.procedimento.update({
      where: {
        id: Number(body.id),
      },
      data: {
        ativo: body.ativo
      }
    })

    return Response.json(procedimento)
  }catch(error){
    console.error(error)

    return Response.json(
      {erro: "Não foi possível atualizar o status do procedimento"},
      {status: 500}
    )
  }
}
