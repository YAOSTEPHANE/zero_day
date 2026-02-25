"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  Clock,
  UserX,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

interface DeptStat {
  name: string;
  color: string;
  total: number;
  present: number;
  rate: number;
}

interface Stats {
  date: string;
  totalEmployees: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  notMarked: number;
  attendanceRate: number;
  departmentStats: DeptStat[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/attendance/stats")
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "3rem", height: "3rem", border: "3px solid #e2e8f0",
            borderTopColor: "#6366f1", borderRadius: "50%",
            animation: "spin 0.8s linear infinite", margin: "0 auto 1rem",
          }} />
          <p style={{ color: "var(--muted)" }}>Chargement du tableau de bord...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const statCards = [
    {
      label: "Total Employés",
      value: stats.totalEmployees,
      icon: Users,
      type: "total",
      color: "#3b82f6",
      bgColor: "#eff6ff",
    },
    {
      label: "Présents",
      value: stats.present,
      icon: UserCheck,
      type: "present",
      color: "#10b981",
      bgColor: "#ecfdf5",
    },
    {
      label: "En retard",
      value: stats.late,
      icon: Clock,
      type: "late",
      color: "#f59e0b",
      bgColor: "#fffbeb",
    },
    {
      label: "Absents",
      value: stats.absent,
      icon: UserX,
      type: "absent",
      color: "#ef4444",
      bgColor: "#fef2f2",
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>Tableau de bord</h1>
        <p style={{ color: "var(--muted)", margin: "0.25rem 0 0", fontSize: "0.875rem", textTransform: "capitalize" }}>
          {today}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        {statCards.map((card) => (
          <div key={card.type} className={`card stat-card ${card.type}`}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: 0, fontWeight: 500 }}>{card.label}</p>
                <p style={{ fontSize: "2rem", fontWeight: 700, margin: "0.25rem 0 0", color: card.color }}>{card.value}</p>
              </div>
              <div style={{
                width: "2.5rem", height: "2.5rem", borderRadius: "0.625rem",
                background: card.bgColor, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <card.icon size={20} color={card.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
            <TrendingUp size={18} color="var(--primary)" />
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Taux de présence</h2>
          </div>
          <div style={{ textAlign: "center", padding: "1rem 0" }}>
            <div style={{
              width: "10rem", height: "10rem", borderRadius: "50%", margin: "0 auto 1rem",
              background: `conic-gradient(var(--success) ${stats.attendanceRate * 3.6}deg, #e2e8f0 0deg)`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <div style={{
                width: "7.5rem", height: "7.5rem", borderRadius: "50%", background: "white",
                display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column",
              }}>
                <span style={{ fontSize: "2rem", fontWeight: 700, color: "var(--success)" }}>{stats.attendanceRate}%</span>
                <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>présence</span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: "1.5rem", fontSize: "0.8rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <ArrowUpRight size={14} color="var(--success)" />
                <span>{stats.present + stats.late} présents</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                <ArrowDownRight size={14} color="var(--danger)" />
                <span>{stats.absent} absents</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
            <Users size={18} color="var(--primary)" />
            <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>Par département</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            {stats.departmentStats.map((dept) => (
              <div key={dept.name}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.375rem" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 500 }}>{dept.name}</span>
                  <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                    {dept.present}/{dept.total} ({dept.rate}%)
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${dept.rate}%`, background: dept.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
