import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/pricing";
import { toggleProductAction } from "@/actions/catalog";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: true, images: { orderBy: { position: "asc" }, take: 1 } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="rounded-xl bg-amber-600 px-4 py-2.5 font-semibold text-white hover:bg-amber-700"
        >
          + Nuevo producto
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-stone-200 text-left text-stone-500">
            <tr>
              <th className="p-3">Producto</th>
              <th className="p-3">Categoría</th>
              <th className="p-3">Minorista</th>
              <th className="p-3">Mayorista</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Estado</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-stone-100 last:border-0">
                <td className="flex items-center gap-3 p-3 font-medium">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.images[0]?.url ?? "/placeholder.svg"}
                    alt=""
                    className="h-10 w-10 rounded-lg border border-stone-200 object-cover"
                  />
                  {p.name}
                </td>
                <td className="p-3">{p.category.name}</td>
                <td className="p-3">{formatPrice(p.price)}</td>
                <td className="p-3">
                  {p.wholesalePrice != null
                    ? `${formatPrice(p.wholesalePrice)} (${p.wholesaleMinQty}+)`
                    : "—"}
                </td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${p.active ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"}`}
                  >
                    {p.active ? "Activo" : "Oculto"}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/productos/${p.id}`}
                      className="font-medium text-amber-700 hover:underline"
                    >
                      Editar
                    </Link>
                    <form action={toggleProductAction.bind(null, p.id)}>
                      <button className="text-stone-500 hover:underline">
                        {p.active ? "Ocultar" : "Publicar"}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-stone-500">
                  Aún no hay productos. Crea el primero con el botón “+ Nuevo producto”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
