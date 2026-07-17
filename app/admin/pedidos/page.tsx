import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";
import { updateOrderStatusAction } from "@/actions/orders";

const STATUSES = ["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"];

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true, items: true },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Pedidos</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-sm text-stone-500">
                  #{order.id.slice(-8).toUpperCase()} · {order.createdAt.toLocaleString("es-PE")}
                </p>
                <p className="font-bold">
                  {order.user.name}{" "}
                  <span className="font-normal text-stone-500">({order.user.email})</span>
                </p>
                <p className="text-sm text-stone-600">
                  📞 {order.shippingPhone} · 📍 {order.shippingAddress}
                </p>
                <p className="text-sm text-stone-600">Pago: {order.paymentMethod.replace("_", " ")}</p>
                {order.notes && <p className="text-sm italic text-stone-500">“{order.notes}”</p>}
              </div>
              <form
                action={updateOrderStatusAction.bind(null, order.id)}
                className="flex items-center gap-2"
              >
                <select
                  name="status"
                  defaultValue={order.status}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm font-semibold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
                  Guardar
                </button>
              </form>
            </div>

            <ul className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-sm">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {item.quantity}× {item.name}
                    {item.isWholesale && (
                      <span className="ml-1 font-semibold text-emerald-700">(mayorista)</span>
                    )}
                  </span>
                  <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex justify-between border-t border-stone-100 pt-2 font-bold">
              <span>
                Total
                {order.discountCode && (
                  <span className="ml-2 text-sm font-normal text-emerald-700">
                    (cupón {order.discountCode} −{formatPrice(order.discountAmount)})
                  </span>
                )}
              </span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
            Todavía no hay pedidos.
          </p>
        )}
      </div>
    </div>
  );
}
