"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { listSuppliers, createSupplier } from "@/lib/api";

export default function ProveedoresPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");

  async function load() {
    setLoading(true);
    try {
      setItems((await listSuppliers()) || []);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  function flash(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2200);
  }

  return (
    <Shell>
      <div className="row between" style={{ marginBottom: 2 }}>
        <h1 className="pagettl display">Proveedores</h1>
        <button onClick={() => setAdding(true)}>+ Proveedor</button>
      </div>
      <p className="sub">Contactos para reposición de materias primas.</p>

      <div className="panel" style={{ padding: 0, overflow: "auto" }}>
        {loading ? (
          <div className="empty">Cargando…</div>
        ) : items.length === 0 ? (
          <div className="empty">Sin proveedores todavía.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Contacto</th>
                <th>Teléfono</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td style={{ color: "var(--muted)" }}>{s.contact || "—"}</td>
                  <td className="mono-cell">{s.phone || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {adding && (
        <AddModal
          onClose={() => setAdding(false)}
          onSaved={() => { setAdding(false); flash("Proveedor creado"); load(); }}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </Shell>
  );
}

function AddModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await createSupplier(name.trim(), contact.trim(), phone.trim());
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-ttl">Nuevo proveedor</h2>
        <div style={{ margin: "18px 0 14px" }}>
          <label>Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Distribuidora XYZ" />
        </div>
        <div className="row" style={{ gap: 14, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label>Contacto</label>
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Nombre" />
          </div>
          <div style={{ flex: 1 }}>
            <label>Teléfono</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+58…" />
          </div>
        </div>
        <div className="row between" style={{ marginTop: 22 }}>
          <button className="ghost" onClick={onClose}>Cancelar</button>
          <button onClick={save} disabled={busy || !name.trim()}>
            {busy ? "Creando…" : "Crear"}
          </button>
        </div>
      </div>
    </div>
  );
}
