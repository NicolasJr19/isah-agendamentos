import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");

  if (!code) {
    console.error("Código de autenticação não recebido.");

    return NextResponse.redirect(
      `${origin}/login?erro=autenticacao`
    );
  }

  const supabase = await createClient();

  const { error: authError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (authError) {
    console.error(
      "ERRO AO TROCAR CÓDIGO POR SESSÃO:",
      authError.message
    );

    return NextResponse.redirect(
      `${origin}/login?erro=autenticacao`
    );
  }

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || !user.email) {
      throw new Error("Não foi possível identificar o usuário.");
    }

    const nome =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email.split("@")[0];

    const clientePorId = await prisma.cliente.findUnique({
      where: {
        authUserId: user.id,
      },
    });

    if (clientePorId) {
      await prisma.cliente.update({
        where: {
          id: clientePorId.id,
        },
        data: {
          nome,
          email: user.email,
        },
      });
    } else {
      const clientePorEmail = await prisma.cliente.findUnique({
        where: {
          email: user.email,
        },
      });

      if (clientePorEmail) {
        await prisma.cliente.update({
          where: {
            id: clientePorEmail.id,
          },
          data: {
            authUserId: user.id,
            nome,
          },
        });
      } else {
        await prisma.cliente.create({
          data: {
            authUserId: user.id,
            nome,
            email: user.email,
          },
        });
      }
    }

    return NextResponse.redirect(`${origin}/agendamento`);
  } catch (error) {
    console.error("ERRO AO SINCRONIZAR CLIENTE:", error);

    return NextResponse.redirect(
      `${origin}/login?erro=cadastro`
    );
  }
}