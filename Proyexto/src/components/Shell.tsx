"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { getToken, clearToken, listAlerts } from "@/lib/api";

const NAV = [
  { href: "/", label: "Panel", key: "panel" },
  { href: "/productos", label: "Productos y recetas", key: "productos" },
  { href: "/ingredientes", label: "Ingredientes", key: "ingredientes" },
  { href: "/movimientos", label: "Movimientos", key: "movimientos" },
  { href: "/compras", label: "Compras", key: "compras" },
  { href: "/proveedores", label: "Proveedores", key: "proveedores" },
  { href: "/alertas", label: "Alertas", key: "alertas" },
  { href: "/ajustes", label: "Ajustes", key: "ajustes" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    } else {
      setReady(true);
      listAlerts()
        .then((a) => setAlertCount(a?.length || 0))
        .catch(() => {});
    }
  }, [router, pathname]);

  if (!ready) return null;

  function logout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <div className="shell">
      <aside className={"sidebar" + (open ? " open" : "")}>
        <div className="brand">
          <span className="brand-mark">BAM</span>
          <span className="brand-sub">Inventario</span>
        </div>
        {NAV.map((n) => {
          const active =
            n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
          return (
            <Link
              key={n.key}
              href={n.href}
              className={"nav-item" + (active ? " active" : "")}
              onClick={() => setOpen(false)}
            >
              {n.label}
              {n.key === "alertas" && alertCount > 0 && (
                <span className="nav-tag">{alertCount}</span>
              )}
            </Link>
          );
        })}
        <div className="spacer" />
        <div className="nav-item" onClick={logout} style={{ cursor: "pointer" }}>
          Cerrar sesión
        </div>
      </aside>

      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 15 }}
        />
      )}

      <div className="main">
        <div className="topbar">
          <button
            className="hamburger ghost"
            onClick={() => setOpen((o) => !o)}
            style={{ padding: "6px 12px" }}
          >
            ☰
          </button>
          <div className="eyebrow">BAM Food Mafia</div>
          <div style={{ width: 40 }} />
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
