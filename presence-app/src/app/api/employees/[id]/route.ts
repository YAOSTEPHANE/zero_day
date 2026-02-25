import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee = await prisma.employee.findUnique({
    where: { id: parseInt(id) },
    include: { department: true, attendances: { orderBy: { date: "desc" }, take: 30 } },
  });
  if (!employee) return NextResponse.json({ error: "Employé non trouvé" }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const employee = await prisma.employee.update({
    where: { id: parseInt(id) },
    data: body,
    include: { department: true },
  });
  return NextResponse.json(employee);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.employee.update({
    where: { id: parseInt(id) },
    data: { isActive: false },
  });
  return NextResponse.json({ success: true });
}
