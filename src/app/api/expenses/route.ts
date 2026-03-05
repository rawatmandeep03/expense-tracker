import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";

async function getUserId(req: NextRequest) {
  const session = await auth();
  return session?.user?.id || req.cookies.get("guest_id")?.value;
}

export async function GET(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const category = searchParams.get("category");
  const limit = searchParams.get("limit");

  const where: Record<string, unknown> = { userId };

  if (startDate && endDate) {
    where.date = {
      gte: new Date(startDate),
      lte: new Date(endDate),
    };
  } else if (startDate) {
    where.date = { gte: new Date(startDate) };
  } else if (endDate) {
    where.date = { lte: new Date(endDate) };
  }

  if (category) {
    where.category = category;
  }

  const expenses = await prisma.expense.findMany({
    where,
    orderBy: { date: "desc" },
    ...(limit ? { take: parseInt(limit) } : {}),
  });

  return NextResponse.json(expenses);
}

export async function POST(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { amount, description, category, date } = body;

  if (!amount || !description || !category || !date) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  if (userId.startsWith("guest_")) {
    const userExists = await prisma.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      await prisma.user.create({ data: { id: userId, name: "Guest User" } });
    }
  }

  const expense = await prisma.expense.create({
    data: {
      amount: parseFloat(amount),
      description,
      category,
      date: new Date(date),
      userId,
    },
  });

  return NextResponse.json(expense, { status: 201 });
}
