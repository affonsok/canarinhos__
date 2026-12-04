import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { authorized: false, status: 401, error: "Não autenticado" };
  }
  if (session.user.role !== "admin") {
    return { authorized: false, status: 403, error: "Acesso restrito ao regente administrador" };
  }
  return { authorized: true, user: session.user };
}

const PLAN_INCLUDE = {
  groups: {
    select: {
      id: true,
      name: true,
      slug: true,
      materials: {
        select: {
          id: true,
          title: true,
          type: true,
          voicePart: true,
        },
      },
    },
    orderBy: { name: "asc" as const },
  },
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const plans = await prisma.rehearsalPlan.findMany({
      include: PLAN_INCLUDE,
      orderBy: { classDate: "asc" },
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error("Erro ao buscar planos de estudo:", error);
    return NextResponse.json(
      { error: "Erro interno ao buscar planos de estudo" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await checkAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json();
    const { title, classDate, dayOfWeek, notes, groupIds } = body;

    if (!classDate || !dayOfWeek) {
      return NextResponse.json(
        { error: "Data da aula e dia da semana são obrigatórios" },
        { status: 400 }
      );
    }

    const normalizedDay = dayOfWeek === "sexta" ? "sexta" : "quarta";
    const parsedDate = new Date(`${classDate}T19:00:00`);

    const plan = await prisma.rehearsalPlan.create({
      data: {
        title: title ? String(title).trim() : null,
        classDate: isNaN(parsedDate.getTime()) ? new Date(classDate) : parsedDate,
        dayOfWeek: normalizedDay,
        notes: notes ? String(notes).trim() : null,
        groups:
          Array.isArray(groupIds) && groupIds.length > 0
            ? { connect: groupIds.map((id: string) => ({ id })) }
            : undefined,
      },
      include: PLAN_INCLUDE,
    });

    return NextResponse.json({ ok: true, plan });
  } catch (error) {
    console.error("Erro ao criar plano de estudo:", error);
    return NextResponse.json(
      { error: "Erro interno ao criar plano de estudo" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await checkAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json();
    const { id, title, classDate, dayOfWeek, notes, groupIds } = body;

    if (!id || !classDate || !dayOfWeek) {
      return NextResponse.json(
        { error: "ID, data da aula e dia da semana são obrigatórios" },
        { status: 400 }
      );
    }

    const normalizedDay = dayOfWeek === "sexta" ? "sexta" : "quarta";
    const parsedDate = new Date(`${classDate}T19:00:00`);

    const plan = await prisma.rehearsalPlan.update({
      where: { id },
      data: {
        title: title ? String(title).trim() : null,
        classDate: isNaN(parsedDate.getTime()) ? new Date(classDate) : parsedDate,
        dayOfWeek: normalizedDay,
        notes: notes ? String(notes).trim() : null,
        groups: Array.isArray(groupIds)
          ? { set: groupIds.map((gid: string) => ({ id: gid })) }
          : undefined,
      },
      include: PLAN_INCLUDE,
    });

    return NextResponse.json({ ok: true, plan });
  } catch (error) {
    console.error("Erro ao atualizar plano de estudo:", error);
    return NextResponse.json(
      { error: "Erro interno ao atualizar plano de estudo" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await checkAdmin();
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "ID do plano de estudo é obrigatório" },
        { status: 400 }
      );
    }

    await prisma.rehearsalPlan.delete({
      where: { id },
    });

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    console.error("Erro ao apagar plano de estudo:", error);
    return NextResponse.json(
      { error: "Erro interno ao apagar plano de estudo" },
      { status: 500 }
    );
  }
}
