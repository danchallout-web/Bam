"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { listIngredients, createIngredient, updateIngredient } from "@/lib/api";

export default function IngredientesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");

  async function load() {
    setLoading(true);
    try {
      setItems((await listIngredients()) || []);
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
        <h1 className="pagettl display">Ingredientes</h1>
        <button onClick={() => setAdding(true)}>+ Ingrediente</button>
      </div>
      <p className="sub">Materias primas, stock actual y mínimos.</p>

      <div className="panel" style={{ padding: 0, overflow: "auto" }}>
        {loading ? (
          <div className="empty">Cargando…</div>
        ) : items.length === 0 ? (
          <div className="empty">Sin ingredientes todavía. Añade el primero con “+ Ingrediente”.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ingrediente</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Costo/unidad</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <Row key={it.id} it={it} onSaved={() => { flash("Actualizado"); load(); }} />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {adding && (
        <AddModal
          onClose={() => setAdding(false)}
          onSaved={() => { setAdding(false); flash("Ingrediente creado"); load(); }}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </Shell>
  );
}

function Row({ it, onSaved }: { it: any; onSaved: () => void }) {
  const [min, setMin] = useState(String(it.min_stock));
  const [cost, setCost] = useState(String(it.cost_per_unit));
  const [dirty, setDirty] = useState(false);

  async function save() {
    await updateIngredient(it.id, null, Number(min), Number(cost));
    setDirty(false);
    onSaved();
  }

  return (
    <tr>
      <td>{it.name}</td>
      <td className="mono-cell">
        {Number(it.stock).toLocaleString()} {it.unit}
      </td>
      <td>
        <input
          className="inline-input"
          type="number"
          step="any"
          value={min}
          onChange={(e) => { setMin(e.target.value); setDirty(true); }}
        />
      </td>
      <td>
        <input
          className="inline-input"
          type="number"
          step="any"
          value={cost}
          onChange={(e) => { setCost(e.target.value); setDirty(true); }}
        />
      </td>
      <td>
        {dirty ? (
          <button onClick={save} style={{ padding: "5px 12px" }}>Guardar</button>
        ) : it.low ? (
          <span className="badge low">bajo mínimo</span>
        ) : (
          <span className="badge ok">ok</span>
        )}
      </td>
    </tr>
  );
}

function AddModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("g");
  const [min, setMin] = useState("");
  const [cost, setCost] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await createIngredient(name.trim(), unit, Number(min) || 0, Number(cost) || 0);
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-ttl">Nuevo ingrediente</h2>
        <p className="sub" style={{ marginBottom: 18 }}>
          La unidad base define cómo se mide el stock (g, ml o unidad).
        </p>
        <div style={{ marginBottom: 14 }}>
          <label>Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Queso mozzarella" />
        </div>
        <div className="row" style={{ gap: 14, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label>Unidad base</label>
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="g">gramos (g)</option>
              <option value="ml">mililitros (ml)</option>
              <option value="unidad">unidad</option>
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label>Stock mínimo</label>
            <input type="number" step="any" value={min} onChange={(e) => setMin(e.target.value)} placeholder="0" />
          </div>
        </div>
        <div style={{ marginBottom: 14 }}>
          <label>Costo por unidad base</label>
          <input type="number" step="any" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0.00" />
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
