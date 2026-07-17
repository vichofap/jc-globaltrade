import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  PENDIENTE: "bg-amber-100 text-amber-800",
  PAGADO: "bg-blue-100 text-blue-800",
  ENVIADO: "bg-purple-100 text-purple-800",
  ENTREGADO: "bg-emerald-100 text-emerald-800",
  CANCELADO: "bg-red-100 text-red-800",
};

export default async function AccountPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Hola, {user.name}</h1>
        <p className="text-stone-600">{user.email}</p>
        {user.wholesaleStatus === "APPROVED" && (
          <p className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
            ✓ Cuenta mayorista aprobada — ves precios por volumen
          </p>
        )}
        {user.wholesaleStatus === "PENDING" && (
          <p className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
            ⏳ Tu solicitud de cuenta mayorista está en revisión
          </p>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Mis pedidos</h2>
        {orders.length === 0 && (
          <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
            Aún no tienes pedidos.
          </p>
        )}
        {orders.map((order) => (
          <div key={order.id} className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-sm text-stone-500">
                  #{order.id.slice(-8).toUpperCase()}
                </span>{" "}
                <span className="text-sm text-stone-500">
                  · {order.createdAt.toLocaleDateString("es-PE")}
                </span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLES[order.status] ?? ""}`}
              >
                {order.status}
              </span>
            </div>
            <ul className="space-y-1 text-sm text-stone-700">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {item.quantity}× {item.name}
                    {item.isWholesale && <span className="ml-1 text-emerald-700">(mayorista)</span>}
                  </span>
                  <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-stone-200 pt-2 font-bold">
              <span>Total</span>
              <span>
                {order.discountAmount > 0 && (
                  <span className="mr-2 text-sm font-normal text-emerald-700">
                    (cupón {order.discountCode} −{formatPrice(order.discountAmount)})
                  </span>
                )}
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
