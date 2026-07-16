"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { listAlerts } from "@/lib/api";

export default function AlertasPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listAlerts()
      .then((a) => setItems(a || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Shell>
      <h1 className="pagettl display">Alertas de stock</h1>
      <p className="sub">Ingredientes por debajo de su stock mínimo.</p>

      {loading ? (
        <div className="empty">Cargando…</div>
      ) : items.length === 0 ? (
        <div className="panel">
          <div className="empty">Todo en orden. Ningún ingrediente está bajo su mínimo.</div>
        </div>
      ) : (
        <div className="panel" style={{ padding: 0, overflow: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Ingrediente</th>
                <th>Stock actual</th>
                <th>Mínimo</th>
                <th>Faltante</th>
              </tr>
            </thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td className="mono-cell" style={{ color: "var(--amber)" }}>
                    {Number(a.stock).toLocaleString()} {a.unit}
                  </td>
                  <td className="mono-cell">{Number(a.min_stock).toLocaleString()} {a.unit}</td>
                  <td className="mono-cell">
                    <span className="badge low">
                      faltan {Number(a.faltante).toLocaleString()} {a.unit}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  );
}
