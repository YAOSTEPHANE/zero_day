"use client";

import { useEffect, useState, useCallback } from "react";
import { Building2, Plus, Edit2, Trash2, Users } from "lucide-react";

interface Department {
  id: number;
  name: string;
  color: string;
  _count: { employees: number };
}

const COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#ec4899",
  "#3b82f6", "#8b5cf6", "#0ea5e9", "#14b8a6", "#f97316",
];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", color: "#6366f1" });
  const [saving, setSaving] = useState(false);

  const fetchDepartments = useCallback(() => {
    fetch("/api/departments")
      .then((r) => r.json())
      .then(setDepartments)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchDepartments(); }, [fetchDepartments]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: "", color: "#6366f1" });
    setShowModal(true);
  };

  const openEdit = (dept: Department) => {
    setEditingId(dept.id);
    setForm({ name: dept.name, color: dept.color });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const url = editingId ? `/api/departments/${editingId}` : "/api/departments";
    const method = editingId ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    setShowModal(false);
    fetchDepartments();
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le département "${name}" ?`)) return;
    try {
      const res = await fetch(`/api/departments/${id}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Impossible de supprimer ce département (des employés y sont peut-être rattachés).");
        return;
      }
      fetchDepartments();
    } catch {
      alert("Erreur lors de la suppression.");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "3rem", height: "3rem", border: "3px solid #e2e8f0",
            borderTopColor: "#6366f1", borderRadius: "50%",
            animation: "spin 0.8s linear infinite", margin: "0 auto 1rem",
          }} />
          <p style={{ color: "var(--muted)" }}>Chargement des départements...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const totalEmployees = departments.reduce((sum, d) => sum + d._count.employees, 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>
            <Building2 size={24} style={{ verticalAlign: "middle", marginRight: "0.5rem", color: "var(--primary)" }} />
            Départements
          </h1>
          <p style={{ color: "var(--muted)", margin: "0.25rem 0 0", fontSize: "0.875rem" }}>
            {departments.length} département{departments.length > 1 ? "s" : ""} · {totalEmployees} employé{totalEmployees > 1 ? "s" : ""}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
        {departments.map((dept) => (
          <div key={dept.id} className="card" style={{ position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "4px", background: dept.color }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{
                  width: "2.5rem", height: "2.5rem", borderRadius: "0.625rem",
                  background: `${dept.color}18`, display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Building2 size={20} color={dept.color} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>{dept.name}</h3>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginTop: "0.25rem" }}>
                    <Users size={13} color="var(--muted)" />
                    <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                      {dept._count.employees} employé{dept._count.employees > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.25rem" }}>
                <button className="btn btn-secondary" style={{ padding: "0.25rem" }} onClick={() => openEdit(dept)} title="Modifier">
                  <Edit2 size={14} />
                </button>
                <button className="btn btn-secondary" style={{ padding: "0.25rem", color: "var(--danger)" }} onClick={() => handleDelete(dept.id, dept.name)} title="Supprimer">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 600, margin: "0 0 1.25rem" }}>
              {editingId ? "Modifier le département" : "Nouveau département"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "0.75rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.375rem" }}>Nom du département</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Marketing, SEO..." />
              </div>
              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 500, marginBottom: "0.375rem" }}>Couleur</label>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm({ ...form, color: c })}
                      style={{
                        width: "2rem", height: "2rem", borderRadius: "0.5rem", background: c,
                        border: form.color === c ? "3px solid #0f172a" : "2px solid transparent",
                        cursor: "pointer", transition: "all 0.15s ease",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.625rem", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Enregistrement..." : editingId ? "Mettre à jour" : "Créer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
