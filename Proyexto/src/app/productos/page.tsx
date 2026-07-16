"use client";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import { listProducts, listIngredients, saveRecipe, createProduct } from "@/lib/api";

type Ing = { id: number; name: string; unit: string };
type RecipeItem = { ingredient_id: number; name?: string; unit?: string; quantity: number };
type Product = {
  id: number;
  name: string;
  price: number;
  category: string | null;
  external_id: string;
  recipe: RecipeItem[];
};

export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [ingredients, setIngredients] = useState<Ing[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState("");

  async function load() {
    setLoading(true);
    try {
      const [p, i] = await Promise.all([listProducts(), listIngredients()]);
      setProducts(p || []);
      setIngredients((i || []).map((x: any) => ({ id: x.id, name: x.name, unit: x.unit })));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  function flash(m: string) {
    setToast(m);
    setTimeout(() => setToast(""), 2500);
  }

  return (
    <Shell>
      <div className="row between" style={{ marginBottom: 2 }}>
        <h1 className="pagettl display">Productos y recetas</h1>
        <button onClick={() => setAdding(true)}>+ Producto</button>
      </div>
      <p className="sub">
        Toca un producto para editar su receta: los ingredientes que descuenta cada venta.
      </p>

      {loading ? (
        <div className="empty">Cargando…</div>
      ) : products.length === 0 ? (
        <div className="panel">
          <div className="empty">
            Aún no hay productos. Créalos manualmente con “+ Producto”, o impórtalos de Ola Click
            cuando la conexión esté configurada.
          </div>
        </div>
      ) : (
        <div className="prod-grid">
          {products.map((p) => (
            <div key={p.id} className="prod-card" onClick={() => setEditing(p)}>
              <div className="pname">{p.name}</div>
              <div className="pprice">${Number(p.price).toFixed(2)}{p.category ? ` · ${p.category}` : ""}</div>
              <div className="pmeta">
                {p.recipe.length > 0 ? (
                  <span className="recipe-count">▸ {p.recipe.length} ingredientes</span>
                ) : (
                  <span className="recipe-none">▸ sin receta</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <RecipeModal
          product={editing}
          ingredients={ingredients}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            flash("Receta guardada");
            load();
          }}
        />
      )}

      {adding && (
        <AddProductModal
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            flash("Producto creado");
            load();
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </Shell>
  );
}

function RecipeModal({
  product,
  ingredients,
  onClose,
  onSaved,
}: {
  product: Product;
  ingredients: Ing[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [items, setItems] = useState<RecipeItem[]>(
    product.recipe.map((r) => ({ ...r }))
  );
  const [busy, setBusy] = useState(false);

  function addRow() {
    const firstUnused = ingredients.find((i) => !items.some((it) => it.ingredient_id === i.id));
    if (!firstUnused) return;
    setItems([...items, { ingredient_id: firstUnused.id, quantity: 0 }]);
  }
  function setRow(idx: number, field: "ingredient_id" | "quantity", val: number) {
    const copy = [...items];
    (copy[idx] as any)[field] = val;
    setItems(copy);
  }
  function del(idx: number) {
    setItems(items.filter((_, i) => i !== idx));
  }
  async function save() {
    setBusy(true);
    try {
      const clean = items
        .filter((it) => it.quantity > 0)
        .map((it) => ({ ingredient_id: it.ingredient_id, quantity: it.quantity }));
      await saveRecipe(product.id, clean);
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  function unitOf(id: number) {
    return ingredients.find((i) => i.id === id)?.unit || "";
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-ttl">{product.name}</h2>
        <p className="sub" style={{ marginBottom: 18 }}>
          Cantidad de cada ingrediente por unidad vendida (en la unidad base del ingrediente).
        </p>

        {ingredients.length === 0 && (
          <div className="empty">Primero crea ingredientes en la sección Ingredientes.</div>
        )}

        {items.map((it, idx) => (
          <div className="rrow" key={idx}>
            <select
              value={it.ingredient_id}
              onChange={(e) => setRow(idx, "ingredient_id", Number(e.target.value))}
            >
              {ingredients.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
            <div className="row" style={{ gap: 6 }}>
              <input
                type="number"
                step="any"
                value={it.quantity || ""}
                onChange={(e) => setRow(idx, "quantity", Number(e.target.value))}
                placeholder="0"
              />
              <span className="mono-cell" style={{ color: "var(--muted)", fontSize: 12 }}>
                {unitOf(it.ingredient_id)}
              </span>
            </div>
            <button className="del" onClick={() => del(idx)}>
              ✕
            </button>
          </div>
        ))}

        <button
          className="ghost"
          onClick={addRow}
          disabled={items.length >= ingredients.length}
          style={{ marginTop: 6 }}
        >
          + Ingrediente
        </button>

        <div className="row between" style={{ marginTop: 24 }}>
          <button className="ghost" onClick={onClose}>
            Cancelar
          </button>
          <button onClick={save} disabled={busy}>
            {busy ? "Guardando…" : "Guardar receta"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddProductModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await createProduct(name.trim(), Number(price) || 0, category.trim());
      onSaved();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-ttl">Nuevo producto</h2>
        <p className="sub" style={{ marginBottom: 18 }}>
          Para productos que aún no vienen de Ola Click.
        </p>
        <div style={{ marginBottom: 14 }}>
          <label>Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Pizza Pepperoni" />
        </div>
        <div className="row" style={{ gap: 14, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label>Precio</label>
            <input type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
          </div>
          <div style={{ flex: 1 }}>
            <label>Categoría</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Pizzas" />
          </div>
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
