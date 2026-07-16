"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { listIngredients, listMovements, createMovement, toBase } from "@/lib/api";

export default function MovimientosPage() {
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [movs, setMovs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // formulario
  const [ingId, setIngId] = useState<number | "">("");
  const [qty, setQty] = useState("");
  const [entryUnit, setEntryUnit] = useState("");
  const [type, setType] = useState<"entrada" | "salida" | "ajuste">("entrada");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [i, m] = await Promise.all([listIngredients(), listMovements(120)]);
      setIngredients(i || []);
      setMovs(m || []);
      if (i && i.length && ingId === "") {
        setIngId(i[0].id);
        setEntryUnit(i[0].unit);
      }
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  const selected = ingredients.find((x) => x.id === ingId);
  const baseUnit = selected?.unit || "";
  // unidades de entrada disponibles según base
  const unitOptions =
    baseUnit === "g" ? ["g", "kg"] : baseUnit === "ml" ? ["ml", "l"] : ["unidad"];

  function flash(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2200);
  }

  async function submit() {
    if (ingId === "" || !qty) return;
    setBusy(true);
    try {
      const base = toBase(Number(qty), entryUnit || baseUnit, baseUnit);
      const res: any = await createMovement(Number(ingId), base, type, note, "web");
      if (res.ok) {
        flash(`Stock actualizado: ${Number(res.stock).toLocaleString()} ${baseUnit}`);
        setQty("");
        setNote("");
        load();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <h1 className="pagettl display">Movimientos</h1>
      <p className="sub">Registra entradas, salidas o ajustes y consulta el historial.</p>

      <div className="panel" style={{ marginBottom: 22 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>Registrar movimiento</div>
        <div className="row wrap" style={{ gap: 14, alignItems: "flex-end" }}>
          <div style={{ flex: "2 1 200px" }}>
            <label>Ingrediente</label>
            <select
              value={ingId}
              onChange={(e) => {
                const id = Number(e.target.value);
                setIngId(id);
                const ing = ingredients.find((x) => x.id === id);
                setEntryUnit(ing?.unit || "");
              }}
            >
              {ingredients.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: "1 1 90px" }}>
            <label>Tipo</label>
            <select value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="entrada">Entrada (+)</option>
              <option value="salida">Salida (−)</option>
              <option value="ajuste">Ajuste</option>
            </select>
          </div>
          <div style={{ flex: "1 1 90px" }}>
            <label>Cantidad</label>
            <input type="number" step="any" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
          </div>
          <div style={{ flex: "1 1 70px" }}>
            <label>Unidad</label>
            <select value={entryUnit} onChange={(e) => setEntryUnit(e.target.value)}>
              {unitOptions.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: "2 1 160px" }}>
            <label>Nota</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="opcional" />
          </div>
          <button onClick={submit} disabled={busy || ingId === "" || !qty}>
            {busy ? "…" : "Registrar"}
          </button>
        </div>
        {type === "ajuste" && (
          <p className="sub" style={{ margin: "12px 0 0", fontSize: 12 }}>
            En ajuste, la cantidad se suma o resta directamente (usa un número negativo para restar).
          </p>
        )}
      </div>

      <div className="panel" style={{ padding: 0, overflow: "auto" }}>
        <div className="eyebrow" style={{ padding: "16px 16px 0" }}>Historial</div>
        {loading ? (
          <div className="empty">Cargando…</div>
        ) : movs.length === 0 ? (
          <div className="empty">Sin movimientos todavía.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Ingrediente</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th className="hide-sm">Origen</th>
                <th className="hide-sm">Nota</th>
              </tr>
            </thead>
            <tbody>
              {movs.map((m) => (
                <tr key={m.id}>
                  <td className="mono-cell" style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                    {new Date(m.created_at).toLocaleString("es", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td>{m.ingredient}</td>
                  <td>
                    <span className={"badge " + (m.type === "entrada" ? "ok" : m.type === "salida" || m.type === "venta" ? "low" : "ext")}>
                      {m.type}
                    </span>
                  </td>
                  <td className="mono-cell" style={{ color: Number(m.quantity) < 0 ? "var(--amber)" : "var(--sage)" }}>
                    {Number(m.quantity) > 0 ? "+" : ""}{Number(m.quantity).toLocaleString()} {m.unit}
                  </td>
                  <td className="hide-sm mono-cell" style={{ fontSize: 12, color: "var(--muted)" }}>{m.origin}</td>
                  <td className="hide-sm" style={{ fontSize: 13, color: "var(--muted)" }}>{m.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </Shell>
  );
}
