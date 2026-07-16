"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { listIngredients, listSuppliers, createPurchase, toBase } from "@/lib/api";

type Line = { ingredient_id: number; qty: string; unit: string; unit_cost: string };

export default function ComprasPage() {
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [supplierId, setSupplierId] = useState<number | "">("");
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    Promise.all([listIngredients(), listSuppliers()]).then(([i, s]) => {
      setIngredients(i || []);
      setSuppliers(s || []);
    });
  }, []);

  function flash(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2500);
  }

  function addLine() {
    if (!ingredients.length) return;
    const ing = ingredients[0];
    setLines([...lines, { ingredient_id: ing.id, qty: "", unit: ing.unit, unit_cost: "" }]);
  }
  function setLine(idx: number, patch: Partial<Line>) {
    const copy = [...lines];
    copy[idx] = { ...copy[idx], ...patch };
    setLines(copy);
  }
  function del(idx: number) {
    setLines(lines.filter((_, i) => i !== idx));
  }

  function baseUnitOf(id: number) {
    return ingredients.find((x) => x.id === id)?.unit || "";
  }
  function unitOptions(base: string) {
    return base === "g" ? ["g", "kg"] : base === "ml" ? ["ml", "l"] : ["unidad"];
  }

  const total = lines.reduce(
    (s, l) => s + (Number(l.qty) || 0) * (Number(l.unit_cost) || 0),
    0
  );

  async function submit() {
    const clean = lines
      .filter((l) => Number(l.qty) > 0)
      .map((l) => ({
        ingredient_id: l.ingredient_id,
        quantity: toBase(Number(l.qty), l.unit, baseUnitOf(l.ingredient_id)),
        unit_cost: Number(l.unit_cost) || 0,
      }));
    if (!clean.length) return;
    setBusy(true);
    try {
      await createPurchase(supplierId === "" ? null : Number(supplierId), note, clean, "web");
      flash("Compra registrada, stock actualizado");
      setLines([]);
      setNote("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <h1 className="pagettl display">Compras</h1>
      <p className="sub">Registra reposiciones: suman stock y actualizan el costo de cada ingrediente.</p>

      <div className="panel">
        <div className="row wrap" style={{ gap: 14, marginBottom: 18 }}>
          <div style={{ flex: "1 1 200px" }}>
            <label>Proveedor</label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value === "" ? "" : Number(e.target.value))}>
              <option value="">— Sin proveedor —</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: "2 1 240px" }}>
            <label>Nota</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="opcional" />
          </div>
        </div>

        {ingredients.length === 0 ? (
          <div className="empty">Primero crea ingredientes.</div>
        ) : (
          <>
            {lines.map((l, idx) => {
              const base = baseUnitOf(l.ingredient_id);
              return (
                <div className="row wrap" key={idx} style={{ gap: 10, marginBottom: 10, alignItems: "flex-end" }}>
                  <div style={{ flex: "2 1 160px" }}>
                    <label>Ingrediente</label>
                    <select
                      value={l.ingredient_id}
                      onChange={(e) => {
                        const id = Number(e.target.value);
                        setLine(idx, { ingredient_id: id, unit: baseUnitOf(id) });
                      }}
                    >
                      {ingredients.map((i) => (
                        <option key={i.id} value={i.id}>{i.name}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: "1 1 80px" }}>
                    <label>Cantidad</label>
                    <input type="number" step="any" value={l.qty} onChange={(e) => setLine(idx, { qty: e.target.value })} />
                  </div>
                  <div style={{ flex: "0 1 70px" }}>
                    <label>Unidad</label>
                    <select value={l.unit} onChange={(e) => setLine(idx, { unit: e.target.value })}>
                      {unitOptions(base).map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: "1 1 90px" }}>
                    <label>Costo/{base}</label>
                    <input type="number" step="any" value={l.unit_cost} onChange={(e) => setLine(idx, { unit_cost: e.target.value })} />
                  </div>
                  <button className="del ghost" onClick={() => del(idx)} style={{ padding: "9px 12px" }}>✕</button>
                </div>
              );
            })}

            <button className="ghost" onClick={addLine} style={{ marginTop: 6 }}>+ Línea</button>

            {lines.length > 0 && (
              <div className="row between" style={{ marginTop: 22, borderTop: "1px solid var(--line)", paddingTop: 18 }}>
                <div className="mono-cell" style={{ fontSize: 16 }}>
                  Total: <strong>${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                </div>
                <button onClick={submit} disabled={busy}>
                  {busy ? "Registrando…" : "Registrar compra"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </Shell>
  );
}
