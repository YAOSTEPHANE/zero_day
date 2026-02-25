import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const department = await prisma.department.update({
    where: { id: parseInt(id) },
    data: body,
  });
  return NextResponse.json(department);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.department.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ success: true });
}
