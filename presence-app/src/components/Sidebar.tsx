"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  CalendarDays,
  Building2,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/employees", label: "Employés", icon: Users },
  { href: "/attendance", label: "Pointage", icon: ClipboardCheck },
  { href: "/history", label: "Historique", icon: CalendarDays },
  { href: "/departments", label: "Départements", icon: Building2 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: "260px",
        background: "var(--sidebar-bg)",
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        display: "flex",
        flexDirection: "column",
        zIndex: 40,
      }}
    >
      <div style={{ padding: "1.5rem 1.25rem", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div
            style={{
              width: "2.5rem",
              height: "2.5rem",
              borderRadius: "0.625rem",
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ClipboardCheck size={20} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.125rem", fontWeight: 700, color: "white", margin: 0, lineHeight: 1.2 }}>
              PresenceHub
            </h1>
            <p style={{ fontSize: "0.7rem", color: "#94a3b8", margin: 0, marginTop: "2px" }}>
              Marketing Digital Agency
            </p>
          </div>
        </div>
      </div>

      <nav style={{ padding: "1rem 0.75rem", flex: 1, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? "active" : ""}`}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "1rem 1.25rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          <div
            className="avatar"
            style={{ background: "linear-gradient(135deg, #6366f1, #ec4899)" }}
          >
            AD
          </div>
          <div>
            <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "white", margin: 0 }}>Admin</p>
            <p style={{ fontSize: "0.7rem", color: "#94a3b8", margin: 0, marginTop: "1px" }}>admin@agence.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
