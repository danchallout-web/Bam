import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

const TOKEN_KEY = "bam_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string) {
  window.localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

// Llama a una función RPC de Postgres. Inyecta el token salvo en login.
async function rpc<T = any>(fn: string, args: Record<string, any> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

type Ok<T> = { ok: boolean; error?: string } & T;

// --- Auth ---
export async function login(pin: string): Promise<boolean> {
  const res = await rpc<Ok<{ token?: string }>>("auth_login", { p_pin: pin });
  if (res.ok && res.token) {
    setToken(res.token);
    return true;
  }
  return false;
}

export async function changePin(current: string, next: string): Promise<Ok<{}>> {
  return rpc("auth_change_pin", { p_current: current, p_new: next });
}

// Helper: llama una función que requiere token y devuelve res.data
async function authed<T = any>(fn: string, args: Record<string, any> = {}): Promise<T> {
  const token = getToken();
  const res = await rpc<Ok<{ data?: T }>>(fn, { p_token: token, ...args });
  if (!res.ok) {
    if (res.error === "no-auth") {
      clearToken();
      if (typeof window !== "undefined") window.location.href = "/login";
    }
    throw new Error(res.error || "Error");
  }
  return (res as any).data as T;
}

// --- Ingredientes ---
export const listIngredients = () => authed<any[]>("list_ingredients");
export const createIngredient = (name: string, unit: string, min: number, cost: number) =>
  rpc("create_ingredient", { p_token: getToken(), p_name: name, p_unit: unit, p_min: min, p_cost: cost });
export const updateIngredient = (id: number, name: string | null, min: number | null, cost: number | null) =>
  rpc("update_ingredient", { p_token: getToken(), p_id: id, p_name: name, p_min: min, p_cost: cost });

// --- Productos y recetas ---
export const listProducts = () => authed<any[]>("list_products");
export const createProduct = (name: string, price: number, category: string) =>
  rpc("create_product", { p_token: getToken(), p_name: name, p_price: price, p_category: category });
export const saveRecipe = (productId: number, items: { ingredient_id: number; quantity: number }[]) =>
  rpc("save_recipe", { p_token: getToken(), p_product_id: productId, p_items: items });

// --- Movimientos ---
export const listMovements = (limit = 100) => authed<any[]>("list_movements", { p_limit: limit });
export const createMovement = (
  ingredientId: number,
  qty: number,
  type: "entrada" | "salida" | "ajuste",
  note: string,
  by: string
) =>
  rpc<Ok<{ stock?: number }>>("create_movement", {
    p_token: getToken(),
    p_ingredient_id: ingredientId,
    p_qty: qty,
    p_type: type,
    p_note: note,
    p_by: by,
  });

// --- Alertas ---
export const listAlerts = () => authed<any[]>("list_alerts");

// --- Proveedores ---
export const listSuppliers = () => authed<any[]>("list_suppliers");
export const createSupplier = (name: string, contact: string, phone: string) =>
  rpc("create_supplier", { p_token: getToken(), p_name: name, p_contact: contact, p_phone: phone });

// --- Compras ---
export const createPurchase = (
  supplierId: number | null,
  note: string,
  lines: { ingredient_id: number; quantity: number; unit_cost: number }[],
  by: string
) =>
  rpc("create_purchase", {
    p_token: getToken(),
    p_supplier_id: supplierId,
    p_note: note,
    p_lines: lines,
    p_by: by,
  });

// --- Dashboard ---
export const getDashboard = () => {
  const token = getToken();
  return rpc<Ok<any>>("dashboard", { p_token: token });
};

// Conversión de unidades para entradas (kg->g, l->ml)
export function toBase(qty: number, unit: string, baseUnit: string): number {
  const u = unit.toLowerCase();
  if ((u === "kg" && baseUnit === "g") || (u === "l" && baseUnit === "ml")) return qty * 1000;
  return qty;
}
