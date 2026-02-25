import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const departments = [
  { name: "SEO", color: "#10b981" },
  { name: "Content Marketing", color: "#6366f1" },
  { name: "Social Media", color: "#f59e0b" },
  { name: "PPC / Publicité", color: "#ef4444" },
  { name: "Design & Créatif", color: "#ec4899" },
  { name: "Développement Web", color: "#3b82f6" },
  { name: "Analytics & Data", color: "#8b5cf6" },
  { name: "Direction", color: "#0ea5e9" },
];

const employees = [
  { firstName: "Sophie", lastName: "Martin", email: "sophie.martin@agence.com", position: "Directrice Générale", department: "Direction", phone: "+33 6 12 34 56 78" },
  { firstName: "Lucas", lastName: "Dubois", email: "lucas.dubois@agence.com", position: "Responsable SEO", department: "SEO", phone: "+33 6 23 45 67 89" },
  { firstName: "Emma", lastName: "Bernard", email: "emma.bernard@agence.com", position: "Rédactrice Web", department: "Content Marketing", phone: "+33 6 34 56 78 90" },
  { firstName: "Thomas", lastName: "Petit", email: "thomas.petit@agence.com", position: "Community Manager", department: "Social Media", phone: "+33 6 45 67 89 01" },
  { firstName: "Léa", lastName: "Robert", email: "lea.robert@agence.com", position: "Spécialiste Google Ads", department: "PPC / Publicité", phone: "+33 6 56 78 90 12" },
  { firstName: "Hugo", lastName: "Richard", email: "hugo.richard@agence.com", position: "Directeur Artistique", department: "Design & Créatif", phone: "+33 6 67 89 01 23" },
  { firstName: "Chloé", lastName: "Moreau", email: "chloe.moreau@agence.com", position: "Développeuse Front-end", department: "Développement Web", phone: "+33 6 78 90 12 34" },
  { firstName: "Nathan", lastName: "Simon", email: "nathan.simon@agence.com", position: "Data Analyst", department: "Analytics & Data", phone: "+33 6 89 01 23 45" },
  { firstName: "Manon", lastName: "Laurent", email: "manon.laurent@agence.com", position: "Spécialiste SEO", department: "SEO", phone: "+33 6 90 12 34 56" },
  { firstName: "Jules", lastName: "Leroy", email: "jules.leroy@agence.com", position: "Graphiste", department: "Design & Créatif", phone: "+33 6 01 23 45 67" },
  { firstName: "Camille", lastName: "Roux", email: "camille.roux@agence.com", position: "Responsable Content", department: "Content Marketing", phone: "+33 6 11 22 33 44" },
  { firstName: "Antoine", lastName: "David", email: "antoine.david@agence.com", position: "Développeur Back-end", department: "Développement Web", phone: "+33 6 22 33 44 55" },
  { firstName: "Inès", lastName: "Bertrand", email: "ines.bertrand@agence.com", position: "Social Media Manager", department: "Social Media", phone: "+33 6 33 44 55 66" },
  { firstName: "Maxime", lastName: "Morel", email: "maxime.morel@agence.com", position: "Spécialiste Meta Ads", department: "PPC / Publicité", phone: "+33 6 44 55 66 77" },
  { firstName: "Clara", lastName: "Fournier", email: "clara.fournier@agence.com", position: "Responsable Analytics", department: "Analytics & Data", phone: "+33 6 55 66 77 88" },
];

async function main() {
  console.log("Seeding database...");

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { name: dept.name },
      update: {},
      create: dept,
    });
  }

  const deptMap = await prisma.department.findMany();
  const deptNameToId = Object.fromEntries(deptMap.map((d: { name: string; id: number }) => [d.name, d.id]));

  for (const emp of employees) {
    const { department, ...data } = emp;
    await prisma.employee.upsert({
      where: { email: data.email },
      update: {},
      create: {
        ...data,
        departmentId: deptNameToId[department],
      },
    });
  }

  const allEmployees = await prisma.employee.findMany();
  const today = new Date().toISOString().split("T")[0];
  const statuses = ["present", "present", "present", "present", "present", "late", "absent"];

  for (const emp of allEmployees) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const checkIn = status === "absent" ? null : `0${8 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`;
    const checkOut = status === "absent" ? null : `1${7 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`;

    await prisma.attendance.upsert({
      where: { employeeId_date: { employeeId: emp.id, date: today } },
      update: {},
      create: {
        employeeId: emp.id,
        date: today,
        checkIn: status === "late" ? `09:${30 + Math.floor(Math.random() * 30)}` : checkIn,
        checkOut,
        status,
      },
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
