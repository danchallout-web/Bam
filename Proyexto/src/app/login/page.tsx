"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { login, getToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getToken()) router.replace("/");
  }, [router]);

  async function submit(code: string) {
    setBusy(true);
    setErr("");
    try {
      const ok = await login(code);
      if (ok) {
        router.replace("/");
      } else {
        setErr("PIN incorrecto");
        setPin("");
      }
    } catch (e: any) {
      setErr("Error de conexión");
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  function press(d: string) {
    if (busy) return;
    setErr("");
    const next = (pin + d).slice(0, 8);
    setPin(next);
  }
  function back() {
    setPin(pin.slice(0, -1));
  }

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-brand">BAM</div>
        <div className="login-sub">Food Mafia · Inventario</div>

        <div className="pin-dots">
          {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
            <div key={i} className={"pin-dot" + (i < pin.length ? " filled" : "")} />
          ))}
        </div>

        <div className="pin-pad">
          {keys.map((k, i) =>
            k === "" ? (
              <div key={i} className="pin-key blank" />
            ) : k === "⌫" ? (
              <div key={i} className="pin-key" onClick={back}>
                ⌫
              </div>
            ) : (
              <div key={i} className="pin-key" onClick={() => press(k)}>
                {k}
              </div>
            )
          )}
        </div>

        <button
          style={{ width: "100%", marginTop: 18 }}
          disabled={pin.length < 4 || busy}
          onClick={() => submit(pin)}
        >
          {busy ? "Verificando…" : "Entrar"}
        </button>

        <div className="login-err">{err}</div>
      </div>
    </div>
  );
}
