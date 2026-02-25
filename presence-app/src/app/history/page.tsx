"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarDays, Download, Filter } from "lucide-react";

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

export default function HistoryPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(weekAgo);
  const [endDate, setEndDate] = useState(today);
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const fetchData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    if (filterEmployee) params.set("employeeId", filterEmployee);
    if (filterDept) params.set("departmentId", filterDept);

    Promise.all([
      fetch(`/api/attendance/history?${params}`).then((r) => r.json()),
      fetch("/api/employees").then((r) => r.json()),
      fetch("/api/departments").then((r) => r.json()),
    ]).then(([hist, emp, dept]) => {
      setRecords(filterStatus ? hist.filter((h: AttendanceRecord) => h.status === filterStatus) : hist);
      setEmployees(emp);
      setDepartments(dept);
      setLoading(false);
    });
  }, [startDate, endDate, filterEmployee, filterDept, filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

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

  const formatDate = (dateStr: string) =>
    new Date(dateStr + "T12:00:00").toLocaleDateString("fr-FR", {
      weekday: "short", day: "numeric", month: "short",
    });

  const getInitials = (first: string, last: string) => `${first[0]}${last[0]}`.toUpperCase();

  const getAvatarColor = (name: string) => {
    const colors = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#3b82f6", "#8b5cf6", "#0ea5e9"];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  };

  const exportCSV = () => {
    const headers = ["Date", "Nom", "Prénom", "Département", "Statut", "Arrivée", "Départ", "Note"];
    const rows = records.map((r) => [
      r.date,
      r.employee.lastName,
      r.employee.firstName,
      r.employee.department.name,
      r.status,
      r.checkIn || "",
      r.checkOut || "",
      r.note || "",
    ]);
    const csv = [headers, ...rows].map((row) => row.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `historique-presence-${startDate}-${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = {
    total: records.length,
    present: records.filter((r) => r.status === "present").length,
    late: records.filter((r) => r.status === "late").length,
    absent: records.filter((r) => r.status === "absent").length,
    leave: records.filter((r) => r.status === "leave").length,
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>
            <CalendarDays size={24} style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--primary)" }} />
            Historique de présence
          </h1>
          <p style={{ color: "var(--muted)", margin: "0.25rem 0 0", fontSize: "0.875rem" }}>
            {records.length} enregistrement{records.length > 1 ? "s" : ""}
          </p>
        </div>
        <button className="btn btn-secondary" onClick={exportCSV}>
          <Download size={16} /> Exporter CSV
        </button>
      </div>

      <div className="card" style={{ marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <Filter size={16} color="var(--muted)" />
          <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>Filtres</span>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 500, marginBottom: "0.25rem", color: "var(--muted)" }}>Date début</label>
            <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: "auto" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 500, marginBottom: "0.25rem", color: "var(--muted)" }}>Date fin</label>
            <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ width: "auto" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 500, marginBottom: "0.25rem", color: "var(--muted)" }}>Employé</label>
            <select className="select" value={filterEmployee} onChange={(e) => setFilterEmployee(e.target.value)} style={{ width: "auto", minWidth: "180px" }}>
              <option value="">Tous</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 500, marginBottom: "0.25rem", color: "var(--muted)" }}>Département</label>
            <select className="select" value={filterDept} onChange={(e) => setFilterDept(e.target.value)} style={{ width: "auto", minWidth: "180px" }}>
              <option value="">Tous</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 500, marginBottom: "0.25rem", color: "var(--muted)" }}>Statut</label>
            <select className="select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: "auto", minWidth: "140px" }}>
              <option value="">Tous</option>
              <option value="present">Présent</option>
              <option value="late">En retard</option>
              <option value="absent">Absent</option>
              <option value="leave">Congé</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", marginBottom: "1.25rem" }}>
        <div className="card" style={{ textAlign: "center", padding: "0.75rem" }}>
          <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--success)", margin: 0 }}>{summary.present}</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "0.125rem 0 0" }}>Présents</p>
        </div>
        <div className="card" style={{ textAlign: "center", padding: "0.75rem" }}>
          <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--warning)", margin: 0 }}>{summary.late}</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "0.125rem 0 0" }}>En retard</p>
        </div>
        <div className="card" style={{ textAlign: "center", padding: "0.75rem" }}>
          <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--danger)", margin: 0 }}>{summary.absent}</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "0.125rem 0 0" }}>Absents</p>
        </div>
        <div className="card" style={{ textAlign: "center", padding: "0.75rem" }}>
          <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--info)", margin: 0 }}>{summary.leave}</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "0.125rem 0 0" }}>Congés</p>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "20vh" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{
              width: "2.5rem", height: "2.5rem", border: "3px solid #e2e8f0",
              borderTopColor: "#6366f1", borderRadius: "50%",
              animation: "spin 0.8s linear infinite", margin: "0 auto 0.75rem",
            }} />
            <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>Chargement...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Employé</th>
                <th>Département</th>
                <th>Statut</th>
                <th>Arrivée</th>
                <th>Départ</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{formatDate(r.date)}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                      <div className="avatar" style={{ background: getAvatarColor(r.employee.firstName + r.employee.lastName), width: "1.75rem", height: "1.75rem", fontSize: "0.65rem" }}>
                        {getInitials(r.employee.firstName, r.employee.lastName)}
                      </div>
                      <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{r.employee.firstName} {r.employee.lastName}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{
                      fontSize: "0.75rem", fontWeight: 500, color: r.employee.department.color,
                    }}>
                      {r.employee.department.name}
                    </span>
                  </td>
                  <td>{getStatusBadge(r.status)}</td>
                  <td style={{ color: r.checkIn ? "inherit" : "var(--muted)" }}>{r.checkIn || "—"}</td>
                  <td style={{ color: r.checkOut ? "inherit" : "var(--muted)" }}>{r.checkOut || "—"}</td>
                  <td style={{ color: r.note ? "inherit" : "var(--muted)", fontSize: "0.8rem", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.note || "—"}
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>
                    Aucun enregistrement trouvé pour cette période
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
