import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";

export default async function AdminDashboard() {
  const now = new Date();
  const [products, pendingOrders, pendingWholesalers, activeCampaigns, recentOrders] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.count({ where: { status: "PENDIENTE" } }),
      prisma.user.count({ where: { wholesaleStatus: "PENDING" } }),
      prisma.campaign.count({
        where: { active: true, startsAt: { lte: now }, endsAt: { gte: now } },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { user: true },
      }),
    ]);

  const stats = [
    [String(products), "Productos", "/admin/productos"],
    [String(pendingOrders), "Pedidos pendientes", "/admin/pedidos"],
    [String(pendingWholesalers), "Mayoristas por aprobar", "/admin/mayoristas"],
    [String(activeCampaigns), "Campañas activas", "/admin/campanas"],
  ] as const;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Resumen</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([value, label, href]) => (
          <Link
            key={label}
            href={href}
            className="rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-amber-400"
          >
            <p className="text-3xl font-bold text-amber-700">{value}</p>
            <p className="text-sm text-stone-600">{label}</p>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">Últimos pedidos</h2>
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-stone-200 text-left text-stone-500">
              <tr>
                <th className="p-3">Pedido</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Total</th>
                <th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-stone-100 last:border-0">
                  <td className="p-3 font-mono">#{order.id.slice(-8).toUpperCase()}</td>
                  <td className="p-3">{order.user.name}</td>
                  <td className="p-3 font-semibold">{formatPrice(order.total)}</td>
                  <td className="p-3">{order.status}</td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-stone-500">
                    Todavía no hay pedidos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
