import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const employeeId = searchParams.get("employeeId");
  const departmentId = searchParams.get("departmentId");

  const where: Record<string, unknown> = {};

  if (startDate && endDate) {
    where.date = { gte: startDate, lte: endDate };
  } else if (startDate) {
    where.date = { gte: startDate };
  } else if (endDate) {
    where.date = { lte: endDate };
  }

  if (employeeId) {
    where.employeeId = parseInt(employeeId);
  }

  if (departmentId) {
    where.employee = { departmentId: parseInt(departmentId) };
  }

  const attendances = await prisma.attendance.findMany({
    where,
    include: {
      employee: { include: { department: true } },
    },
    orderBy: [{ date: "desc" }, { employee: { lastName: "asc" } }],
    take: 500,
  });

  return NextResponse.json(attendances);
}
