import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const date = searchParams.get("date") || new Date().toISOString().split("T")[0];

  const totalEmployees = await prisma.employee.count({ where: { isActive: true } });

  const attendanceToday = await prisma.attendance.findMany({ where: { date } });

  const present = attendanceToday.filter((a) => a.status === "present").length;
  const late = attendanceToday.filter((a) => a.status === "late").length;
  const absent = attendanceToday.filter((a) => a.status === "absent").length;
  const leave = attendanceToday.filter((a) => a.status === "leave").length;
  const notMarked = totalEmployees - attendanceToday.length;

  const departmentStats = await prisma.department.findMany({
    include: {
      _count: { select: { employees: true } },
      employees: {
        where: { isActive: true },
        include: {
          attendances: { where: { date }, take: 1 },
        },
      },
    },
  });

  const deptData = departmentStats.map((dept) => {
    const totalInDept = dept.employees.length;
    const presentInDept = dept.employees.filter(
      (e) => e.attendances[0]?.status === "present" || e.attendances[0]?.status === "late"
    ).length;
    return {
      name: dept.name,
      color: dept.color,
      total: totalInDept,
      present: presentInDept,
      rate: totalInDept > 0 ? Math.round((presentInDept / totalInDept) * 100) : 0,
    };
  });

  return NextResponse.json({
    date,
    totalEmployees,
    present,
    late,
    absent,
    leave,
    notMarked,
    attendanceRate: totalEmployees > 0 ? Math.round(((present + late) / totalEmployees) * 100) : 0,
    departmentStats: deptData,
  });
}
