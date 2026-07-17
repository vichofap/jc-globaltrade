import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function ThanksPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireUser();
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) notFound();

  return (
    <div className="mx-auto max-w-xl space-y-6 text-center">
      <div className="text-6xl">🎉</div>
      <h1 className="text-3xl font-bold">¡Gracias por tu compra!</h1>
      <p className="text-stone-600">
        Tu pedido <span className="font-mono font-semibold">#{order.id.slice(-8).toUpperCase()}</span>{" "}
        fue registrado. Te contactaremos al <b>{order.shippingPhone}</b> para coordinar el pago y la
        entrega.
      </p>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-left">
        <ul className="space-y-2 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>
                {item.quantity}× {item.name}
                {item.isWholesale && <span className="ml-1 text-emerald-700">(mayorista)</span>}
              </span>
              <span className="font-medium">{formatPrice(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-stone-200 pt-3 text-sm">
          <div className="flex justify-between text-stone-600">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Descuento ({order.discountCode})</span>
              <span>−{formatPrice(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      <Link
        href="/cuenta"
        className="inline-block rounded-xl bg-amber-600 px-5 py-2.5 font-semibold text-white hover:bg-amber-700"
      >
        Ver mis pedidos
      </Link>
    </div>
  );
}
