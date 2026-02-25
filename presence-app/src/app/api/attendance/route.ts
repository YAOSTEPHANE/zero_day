import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const date = searchParams.get("date") || new Date().toISOString().split("T")[0];
  const departmentId = searchParams.get("departmentId");

  const where: Record<string, unknown> = { date };

  if (departmentId) {
    where.employee = { departmentId: parseInt(departmentId) };
  }

  const attendances = await prisma.attendance.findMany({
    where,
    include: {
      employee: { include: { department: true } },
    },
    orderBy: { employee: { lastName: "asc" } },
  });

  return NextResponse.json(attendances);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { employeeId, date, checkIn, checkOut, status, note } = body;

  const attendance = await prisma.attendance.upsert({
    where: { employeeId_date: { employeeId, date } },
    update: { checkIn, checkOut, status, note },
    create: { employeeId, date, checkIn, checkOut, status, note },
    include: { employee: { include: { department: true } } },
  });

  return NextResponse.json(attendance);
}
