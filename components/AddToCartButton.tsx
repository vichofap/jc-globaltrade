"use client";

import { useState } from "react";
import { useCart, type CartItem } from "./CartProvider";

export function AddToCartButton({ product }: { product: Omit<CartItem, "qty"> }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (product.stock === 0) {
    return (
      <button disabled className="rounded-xl bg-stone-200 px-6 py-3 font-semibold text-stone-500">
        Agotado
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-xl border border-stone-300">
        <button
          type="button"
          onClick={() => setQty((v) => Math.max(1, v - 1))}
          className="px-4 py-3 text-lg font-bold hover:bg-stone-100"
        >
          −
        </button>
        <input
          type="number"
          min={1}
          max={product.stock}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
          className="w-16 border-x border-stone-300 py-3 text-center font-semibold"
        />
        <button
          type="button"
          onClick={() => setQty((v) => Math.min(product.stock, v + 1))}
          className="px-4 py-3 text-lg font-bold hover:bg-stone-100"
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          addItem(product, qty);
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
        className="rounded-xl bg-amber-600 px-6 py-3 font-semibold text-white transition hover:bg-amber-700"
      >
        {added ? "✓ Agregado" : "Agregar al carrito"}
      </button>
    </div>
  );
}
