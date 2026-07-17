"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { unitPriceFor, formatPrice } from "@/lib/pricing";

export default function CartPage() {
  const { items, setQty, removeItem } = useCart();

  const lines = items.map((item) => {
    const { unitPrice, isWholesale } = unitPriceFor(
      { price: item.price, wholesalePrice: item.wholesalePrice, wholesaleMinQty: item.wholesaleMinQty },
      item.qty,
      item.wholesalePrice != null
    );
    return { ...item, unitPrice, isWholesale, lineTotal: unitPrice * item.qty };
  });
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-2xl font-semibold text-stone-500">Tu carrito está vacío</p>
        <Link
          href="/productos"
          className="mt-4 inline-block rounded-xl bg-amber-600 px-5 py-2.5 font-semibold text-white hover:bg-amber-700"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <h1 className="text-3xl font-bold">Carrito</h1>
        {lines.map((line) => (
          <div
            key={line.productId}
            className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={line.image ?? "/placeholder.svg"}
              alt=""
              className="h-20 w-20 rounded-xl border border-stone-100 object-cover"
            />
            <div className="flex-1">
              <Link href={`/productos/${line.slug}`} className="font-semibold hover:underline">
                {line.name}
              </Link>
              <p className="text-sm text-stone-500">
                {formatPrice(line.unitPrice)} c/u{" "}
                {line.isWholesale && (
                  <span className="font-semibold text-emerald-700">(precio mayorista)</span>
                )}
              </p>
              {line.wholesalePrice != null && !line.isWholesale && (
                <p className="text-xs text-emerald-700">
                  Lleva {line.wholesaleMinQty}+ y paga {formatPrice(line.wholesalePrice)} c/u
                </p>
              )}
            </div>
            <input
              type="number"
              min={1}
              max={line.stock}
              value={line.qty}
              onChange={(e) => setQty(line.productId, Number(e.target.value) || 1)}
              className="w-20 rounded-xl border border-stone-300 py-2 text-center font-semibold"
            />
            <p className="w-24 text-right font-bold">{formatPrice(line.lineTotal)}</p>
            <button
              onClick={() => removeItem(line.productId)}
              className="text-stone-400 hover:text-red-600"
              aria-label="Quitar"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-bold">Resumen</h2>
        <div className="flex justify-between text-stone-600">
          <span>Subtotal</span>
          <span className="font-semibold text-stone-900">{formatPrice(subtotal)}</span>
        </div>
        <p className="text-xs text-stone-500">
          Los códigos de descuento se aplican en el siguiente paso.
        </p>
        <Link
          href="/checkout"
          className="block rounded-xl bg-amber-600 py-3 text-center font-semibold text-white hover:bg-amber-700"
        >
          Continuar compra
        </Link>
      </aside>
    </div>
  );
}
