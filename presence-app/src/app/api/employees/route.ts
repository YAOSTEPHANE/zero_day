import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const departmentId = searchParams.get("departmentId");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = { isActive: true };

  if (departmentId) {
    where.departmentId = parseInt(departmentId);
  }

  if (search) {
    where.OR = [
      { firstName: { contains: search } },
      { lastName: { contains: search } },
      { email: { contains: search } },
      { position: { contains: search } },
    ];
  }

  const employees = await prisma.employee.findMany({
    where,
    include: { department: true },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  return NextResponse.json(employees);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const employee = await prisma.employee.create({
    data: body,
    include: { department: true },
  });
  return NextResponse.json(employee, { status: 201 });
}
