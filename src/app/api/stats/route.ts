import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from "date-fns";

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
  const dateParam = searchParams.get("date") || new Date().toISOString();
  const referenceDate = new Date(dateParam);

  const [todayTotal, weekTotal, monthTotal, categoryBreakdown] =
    await Promise.all([
      // Today's total
      prisma.expense.aggregate({
        where: {
          userId,
          date: {
            gte: startOfDay(referenceDate),
            lte: endOfDay(referenceDate),
          },
        },
        _sum: { amount: true },
        _count: true,
      }),
      // This week's total
      prisma.expense.aggregate({
        where: {
          userId,
          date: {
            gte: startOfWeek(referenceDate, { weekStartsOn: 1 }),
            lte: endOfWeek(referenceDate, { weekStartsOn: 1 }),
          },
        },
        _sum: { amount: true },
        _count: true,
      }),
      // This month's total
      prisma.expense.aggregate({
        where: {
          userId,
          date: {
            gte: startOfMonth(referenceDate),
            lte: endOfMonth(referenceDate),
          },
        },
        _sum: { amount: true },
        _count: true,
      }),
      // Category breakdown for the month
      prisma.expense.groupBy({
        by: ["category"],
        where: {
          userId,
          date: {
            gte: startOfMonth(referenceDate),
            lte: endOfMonth(referenceDate),
          },
        },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return NextResponse.json({
    today: {
      total: todayTotal._sum.amount || 0,
      count: todayTotal._count,
    },
    week: {
      total: weekTotal._sum.amount || 0,
      count: weekTotal._count,
    },
    month: {
      total: monthTotal._sum.amount || 0,
      count: monthTotal._count,
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    categoryBreakdown: categoryBreakdown.map((item: any) => ({
      category: item.category,
      total: item._sum.amount || 0,
      count: item._count,
    })),
  });
}
