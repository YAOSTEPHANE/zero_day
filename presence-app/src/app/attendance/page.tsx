"use client";

import { useEffect, useState, useCallback } from "react";
import { ClipboardCheck, LogIn, LogOut, ChevronLeft, ChevronRight } from "lucide-react";

interface Department {
  id: number;
  name: string;
  color: string;
}

interface Employee {
  id: number;
  firstName: string;
  lastName: string;
  department: Department;
}

interface AttendanceRecord {
  id: number;
  employeeId: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  note: string | null;
  employee: Employee;
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [filterDept, setFilterDept] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [markForm, setMarkForm] = useState({ status: "present", checkIn: "", checkOut: "", note: "" });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ date });
    if (filterDept) params.set("departmentId", filterDept);
    Promise.all([
      fetch(`/api/attendance?${params}`).then((r) => r.json()),
      fetch("/api/employees").then((r) => r.json()),
      fetch("/api/departments").then((r) => r.json()),
    ]).then(([att, emp, dept]) => {
      setRecords(att);
      setEmployees(emp);
      setDepartments(dept);
      setLoading(false);
    });
  }, [date, filterDept]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const recordMap = new Map(records.map((r) => [r.employeeId, r]));

  const filteredEmployees = filterDept
    ? employees.filter((e) => e.department?.id === parseInt(filterDept))
    : employees;

  const changeDate = (offset: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + offset);
    setDate(d.toISOString().split("T")[0]);
  };

  const openMark = (emp: Employee) => {
    const existing = recordMap.get(emp.id);
    setSelectedEmployee(emp);
    setMarkForm({
      status: existing?.status || "present",
      checkIn: existing?.checkIn || new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      checkOut: existing?.checkOut || "",
      note: existing?.note || "",
    });
    setShowMarkModal(true);
  };

  const handleMark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setSaving(true);
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: selectedEmployee.id,
        date,
        ...markForm,
        checkIn: markForm.checkIn || null,
        checkOut: markForm.checkOut || null,
        note: markForm.note || null,
      }),
    });
    setSaving(false);
    setShowMarkModal(false);
    fetchData();
  };

  const quickMark = async (empId: number, status: string) => {
    const now = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    const existing = recordMap.get(empId);
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: empId,
        date,
        status,
        checkIn: status === "absent" ? null : (existing?.checkIn || now),
        checkOut: existing?.checkOut || null,
        note: null,
      }),
    });
    fetchData();
  };

  const quickCheckOut = async (empId: number) => {
    const now = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    const existing = recordMap.get(empId);
    if (!existing) return;
    await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: empId,
        date,
        status: existing.status,
        checkIn: existing.checkIn,
        checkOut: now,
        note: existing.note,
      }),
    });
    fetchData();
  };

  const getInitials = (first: string, last: string) => `${first[0]}${last[0]}`.toUpperCase();

  const getAvatarColor = (name: string) => {
    const colors = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#3b82f6", "#8b5cf6", "#0ea5e9"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      present: { label: "Présent", cls: "badge-present" },
      late: { label: "En retard", cls: "badge-late" },
      absent: { label: "Absent", cls: "badge-absent" },
      leave: { label: "Congé", cls: "badge-leave" },
    };
    const s = map[status] || { label: status, cls: "" };
    return <span className={`badge ${s.cls}`}>{s.label}</span>;
  };

  const formattedDate = new Date(date + "T12:00:00").toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "3rem", height: "3rem", border: "3px solid #e2e8f0",
            borderTopColor: "#6366f1", borderRadius: "50%",
            animation: "spin 0.8s linear infinite", margin: "0 auto 1rem",
          }} />
          <p style={{ color: "var(--muted)" }}>Chargement du pointage...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const presentCount = filteredEmployees.filter((e) => {
    const r = recordMap.get(e.id);
    return r && (r.status === "present" || r.status === "late");
  }).length;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>
            <ClipboardCheck size={24} style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--primary)" }} />
            Pointage
          </h1>
          <p style={{ color: "var(--muted)", margin: "0.25rem 0 0", fontSize: "0.875rem" }}>
            {presentCount}/{filteredEmployees.length} employés présents
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button className="btn btn-secondary" style={{ padding: "0.375rem" }} onClick={() => changeDate(-1)}>
            <ChevronLeft size={18} />
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: "auto" }} />
          </div>
          <button className="btn btn-secondary" style={{ padding: "0.375rem" }} onClick={() => changeDate(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap", alignItems: "center" }}>
        <select className="select" value={filterDept} onChange={(e) => setFilterDept(e.target.value)} style={{ width: "auto", minWidth: "180px" }}>
          <option value="">Tous les départements</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <p style={{ color: "var(--muted)", fontSize: "0.8rem", margin: 0, textTransform: "capitalize" }}>
          {formattedDate}
        </p>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employé</th>
              <th>Département</th>
              <th>Statut</th>
              <th>Arrivée</th>
              <th>Départ</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((emp) => {
              const record = recordMap.get(emp.id);
              return (
                <tr key={emp.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div className="avatar" style={{ background: getAvatarColor(emp.firstName + emp.lastName) }}>
                        {getInitials(emp.firstName, emp.lastName)}
                      </div>
                      <span style={{ fontWeight: 500 }}>{emp.firstName} {emp.lastName}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: "0.375rem",
                      padding: "0.125rem 0.5rem", borderRadius: "9999px", fontSize: "0.75rem",
                      fontWeight: 500, background: `${emp.department.color}18`, color: emp.department.color,
                    }}>
                      <span style={{ width: "0.375rem", height: "0.375rem", borderRadius: "50%", background: emp.department.color }} />
                      {emp.department.name}
                    </span>
                  </td>
                  <td>
                    {record ? getStatusBadge(record.status) : (
                      <span className="badge" style={{ background: "#f1f5f9", color: "var(--muted)" }}>Non pointé</span>
                    )}
                  </td>
                  <td style={{ color: record?.checkIn ? "inherit" : "var(--muted)" }}>
                    {record?.checkIn ? (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                        <LogIn size={14} color="var(--success)" />
                        {record.checkIn}
                      </div>
                    ) : "—"}
                  </td>
                  <td style={{ color: record?.checkOut ? "inherit" : "var(--muted)" }}>
                    {record?.checkOut ? (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                        <LogOut size={14} color="var(--danger)" />
                        {record.checkOut}
                      </div>
                    ) : "—"}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: "0.375rem", justifyContent: "flex-end" }}>
                      {!record && (
                        <>
                          <button className="btn btn-success" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }} onClick={() => quickMark(emp.id, "present")}>
                            Présent
                          </button>
                          <button className="btn btn-danger" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }} onClick={() => quickMark(emp.id, "absent")}>
                            Absent
                          </button>
                        </>
                      )}
                      {record && !record.checkOut && record.status !== "absent" && (
                        <button className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }} onClick={() => quickCheckOut(emp.id)}>
                          <LogOut size={12} /> Départ
                        </button>
                      )}
                      <button className="btn btn-secondary" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }} onClick={() => openMark(emp)}>
                        Détails
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showMarkModal && selectedEmployee && (
        <div className="modal-overlay" onClick={() => setShowMarkModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 600, margin: "0 0 0.25rem" }}>
              Pointage — {selectedEmployee.firstName} {selectedEmployee.lastName}
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.8rem", margin: "0 0 1.25rem", textTransform: "capitalize" }}>
              {formattedDate}
            </p>
            <form onSubmit={handleMark}>
              <div style={{ marginBottom: "0.75rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.375rem" }}>Statut</label>
                <select className="select" value={markForm.status} onChange={(e) => setMarkForm({ ...markForm, status: e.target.value })}>
                  <option value="present">Présent</option>
                  <option value="late">En retard</option>
                  <option value="absent">Absent</option>
                  <option value="leave">Congé</option>
                </select>
              </div>
              {markForm.status !== "absent" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.375rem" }}>Heure d&apos;arrivée</label>
                    <input type="time" className="input" value={markForm.checkIn} onChange={(e) => setMarkForm({ ...markForm, checkIn: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.375rem" }}>Heure de départ</label>
                    <input type="time" className="input" value={markForm.checkOut} onChange={(e) => setMarkForm({ ...markForm, checkOut: e.target.value })} />
                  </div>
                </div>
              )}
              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.375rem" }}>Note (optionnel)</label>
                <input className="input" value={markForm.note} onChange={(e) => setMarkForm({ ...markForm, note: e.target.value })} placeholder="Raison, commentaire..." />
              </div>
              <div style={{ display: "flex", gap: "0.625rem", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowMarkModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
