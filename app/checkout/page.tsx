"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { unitPriceFor, formatPrice } from "@/lib/pricing";
import { validateCodeAction } from "@/actions/marketing";
import { checkoutAction } from "@/actions/orders";

export default function CheckoutPage() {
  const { items, clear } = useCart();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<{ code: string; percent: number } | null>(null);
  const [codeError, setCodeError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = items.reduce((sum, item) => {
    const { unitPrice } = unitPriceFor(
      { price: item.price, wholesalePrice: item.wholesalePrice, wholesaleMinQty: item.wholesaleMinQty },
      item.qty,
      item.wholesalePrice != null
    );
    return sum + unitPrice * item.qty;
  }, 0);
  const discount = appliedCode ? Math.round(subtotal * (appliedCode.percent / 100) * 100) / 100 : 0;

  async function applyCode() {
    setCodeError("");
    const result = await validateCodeAction(code);
    if ("error" in result) {
      setAppliedCode(null);
      setCodeError(result.error);
    } else {
      setAppliedCode({ code: code.trim().toUpperCase(), percent: result.percent });
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    const result = await checkoutAction({
      items: items.map((i) => ({ productId: i.productId, quantity: i.qty })),
      discountCode: appliedCode?.code,
      paymentMethod: String(form.get("paymentMethod")),
      shippingName: String(form.get("shippingName")),
      shippingPhone: String(form.get("shippingPhone")),
      shippingAddress: String(form.get("shippingAddress")),
      notes: String(form.get("notes") ?? ""),
    });
    if ("error" in result) {
      setError(result.error);
      setSubmitting(false);
    } else {
      clear();
      router.push(`/checkout/gracias/${result.orderId}`);
    }
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-2xl font-semibold text-stone-500">No hay nada que pagar</p>
        <Link href="/productos" className="mt-3 inline-block font-medium text-amber-700 hover:underline">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <h1 className="text-3xl font-bold">Finalizar compra</h1>

        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-bold">Datos de entrega</h2>
          <input
            name="shippingName"
            required
            placeholder="Nombre completo"
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
          />
          <input
            name="shippingPhone"
            required
            placeholder="Teléfono / WhatsApp"
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
          />
          <textarea
            name="shippingAddress"
            required
            placeholder="Dirección completa (calle, distrito, ciudad)"
            rows={3}
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
          />
          <textarea
            name="notes"
            placeholder="Notas del pedido (opcional)"
            rows={2}
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
          />
        </section>

        <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-bold">Método de pago</h2>
          {[
            ["TRANSFERENCIA", "Transferencia bancaria / Yape / Plin"],
            ["CONTRA_ENTREGA", "Pago contra entrega"],
            ["MERCADO_PAGO", "Tarjeta (Mercado Pago) — próximamente"],
          ].map(([value, label]) => (
            <label key={value} className="flex items-center gap-3 rounded-xl border border-stone-200 p-3 has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50">
              <input
                type="radio"
                name="paymentMethod"
                value={value}
                defaultChecked={value === "TRANSFERENCIA"}
                disabled={value === "MERCADO_PAGO"}
              />
              <span className={value === "MERCADO_PAGO" ? "text-stone-400" : ""}>{label}</span>
            </label>
          ))}
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-bold">Resumen</h2>
        <ul className="space-y-1 text-sm text-stone-600">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-2">
              <span>
                {i.qty}× {i.name}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-stone-200 pt-3">
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Código de descuento"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm uppercase"
            />
            <button
              type="button"
              onClick={applyCode}
              className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white"
            >
              Aplicar
            </button>
          </div>
          {codeError && <p className="text-sm text-red-600">{codeError}</p>}
          {appliedCode && (
            <p className="text-sm font-medium text-emerald-700">
              ✓ Código {appliedCode.code}: −{appliedCode.percent}%
            </p>
          )}
        </div>

        <div className="space-y-1 border-t border-stone-200 pt-3 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Descuento</span>
              <span>−{formatPrice(discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(subtotal - discount)}</span>
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <button
          disabled={submitting}
          className="w-full rounded-xl bg-amber-600 py-3 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
        >
          {submitting ? "Procesando…" : "Confirmar pedido"}
        </button>
        <p className="text-xs text-stone-500">
          Debes tener una cuenta e iniciar sesión para confirmar tu pedido.
        </p>
      </aside>
    </form>
  );
}
