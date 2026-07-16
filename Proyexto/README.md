# BAM Food Mafia — Inventario (Web)

Aplicación web de administración de inventario para BAM Food Mafia. Conecta
directamente con Supabase (base de datos + lógica). Cada producto del menú tiene
una receta editable; cuando entra una venta, se descuentan las materias primas.

- **Framework**: Next.js 14 (React)
- **Datos**: Supabase (PostgreSQL). Todo el acceso pasa por funciones seguras
  validadas con PIN; las tablas están bloqueadas con RLS.
- **Acceso**: PIN compartido, cambiable desde Ajustes. PIN inicial: `1234`.

## Desarrollo local

```bash
npm install
npm run dev
```

Necesitas un archivo `.env.local` con las claves públicas de Supabase (ver
`.env.example`). Ya viene incluido para el proyecto actual.

## Despliegue

Ver **DESPLIEGUE.md** para la guía paso a paso en Netlify (gratis).

## Estructura

- `src/app/` — páginas: login (PIN), panel, productos/recetas, ingredientes,
  movimientos, compras, proveedores, alertas, ajustes.
- `src/components/Shell.tsx` — navegación lateral y control de sesión.
- `src/lib/api.ts` — capa de conexión con Supabase (funciones RPC).

## Base de datos

El esquema y las funciones viven en Supabase (proyecto `bam-inventory`). Las
funciones RPC que usa la app: `auth_login`, `auth_change_pin`, `list_ingredients`,
`create_ingredient`, `update_ingredient`, `list_products`, `create_product`,
`save_recipe`, `create_movement`, `list_movements`, `list_alerts`,
`list_suppliers`, `create_supplier`, `create_purchase`, `dashboard`, y
`process_order` (para las ventas entrantes de Ola Click).
