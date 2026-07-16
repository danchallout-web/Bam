"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { getDashboard } from "@/lib/api";

export default function Panel() {
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    getDashboard()
      .then((r) => setD(r))
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <Shell>
      <h1 className="pagettl display">Panel</h1>
      <p className="sub">Resumen de inventario y ventas</p>

      {err && <div className="panel">Error: {err}</div>}

      {d && (
        <>
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", marginBottom: 22 }}>
            <div className="stat">
              <div className="num">{d.products_count ?? 0}</div>
              <div className="lbl">Productos</div>
            </div>
            <div className="stat">
              <div className="num">{d.sales_count ?? 0}</div>
              <div className="lbl">Ventas procesadas</div>
            </div>
            <div className="stat">
              <div className="num">${Number(d.inventory_value ?? 0).toLocaleString()}</div>
              <div className="lbl">Valor de inventario</div>
            </div>
            <div className="stat">
              <div className="num" style={{ color: d.alerts_count > 0 ? "var(--amber)" : undefined }}>
                {d.alerts_count ?? 0}
              </div>
              <div className="lbl">Alertas de stock</div>
            </div>
          </div>

          <div className="panel">
            <div className="eyebrow" style={{ marginBottom: 12 }}>Más vendidos</div>
            {d.top_products && d.top_products.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th style={{ textAlign: "right" }}>Unidades</th>
                  </tr>
                </thead>
                <tbody>
                  {d.top_products.map((p: any, i: number) => (
                    <tr key={i}>
                      <td>{p.name}</td>
                      <td className="mono-cell" style={{ textAlign: "right" }}>{p.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="empty">Aún no hay ventas registradas. Cuando entren pedidos de Ola Click, aparecerán aquí.</div>
            )}
          </div>
        </>
      )}
    </Shell>
  );
}
