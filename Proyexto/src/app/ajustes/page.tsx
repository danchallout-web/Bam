"use client";
import { useState } from "react";
import Shell from "@/components/Shell";
import { changePin } from "@/lib/api";

export default function AjustesPage() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setMsg(null);
    if (next.length < 4) {
      setMsg({ type: "err", text: "El nuevo PIN debe tener al menos 4 dígitos." });
      return;
    }
    if (next !== confirm) {
      setMsg({ type: "err", text: "El nuevo PIN y su confirmación no coinciden." });
      return;
    }
    setBusy(true);
    try {
      const res: any = await changePin(current, next);
      if (res.ok) {
        setMsg({ type: "ok", text: "PIN actualizado. Se cerrarán las demás sesiones." });
        setCurrent("");
        setNext("");
        setConfirm("");
      } else {
        setMsg({ type: "err", text: res.error || "No se pudo cambiar el PIN." });
      }
    } catch (e: any) {
      setMsg({ type: "err", text: "Error de conexión." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <h1 className="pagettl display">Ajustes</h1>
      <p className="sub">Seguridad de acceso.</p>

      <div className="panel" style={{ maxWidth: 420 }}>
        <div className="eyebrow" style={{ marginBottom: 16 }}>Cambiar PIN</div>

        <div style={{ marginBottom: 14 }}>
          <label>PIN actual</label>
          <input
            type="password"
            inputMode="numeric"
            value={current}
            onChange={(e) => setCurrent(e.target.value.replace(/\D/g, ""))}
            placeholder="••••"
          />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label>Nuevo PIN</label>
          <input
            type="password"
            inputMode="numeric"
            value={next}
            onChange={(e) => setNext(e.target.value.replace(/\D/g, ""))}
            placeholder="mínimo 4 dígitos"
          />
        </div>
        <div style={{ marginBottom: 18 }}>
          <label>Confirmar nuevo PIN</label>
          <input
            type="password"
            inputMode="numeric"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))}
            placeholder="repite el PIN"
          />
        </div>

        <button onClick={save} disabled={busy || !current || !next || !confirm} style={{ width: "100%" }}>
          {busy ? "Guardando…" : "Actualizar PIN"}
        </button>

        {msg && (
          <div
            className="mono-cell"
            style={{
              marginTop: 16,
              fontSize: 13,
              color: msg.type === "ok" ? "var(--sage)" : "var(--amber)",
            }}
          >
            {msg.text}
          </div>
        )}
      </div>

      <div className="panel" style={{ maxWidth: 420, marginTop: 18 }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>Nota</div>
        <p className="sub" style={{ margin: 0, fontSize: 13 }}>
          El PIN es compartido por el equipo. Al cambiarlo, todas las sesiones abiertas deberán
          volver a ingresar. Comparte el nuevo PIN solo con quienes administran el inventario.
        </p>
      </div>
    </Shell>
  );
}
