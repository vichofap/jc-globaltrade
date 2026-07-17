import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ProductCard } from "@/components/ProductCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string }>;
}) {
  const { categoria, q } = await searchParams;
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const products = await prisma.product.findMany({
    where: {
      active: true,
      ...(categoria ? { category: { slug: categoria } } : {}),
      ...(q ? { name: { contains: q } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { images: { orderBy: { position: "asc" }, take: 1 }, category: true },
  });

  const showWholesale = user?.wholesaleStatus === "APPROVED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Catálogo</h1>
        <form className="flex gap-2">
          {categoria && <input type="hidden" name="categoria" value={categoria} />}
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar productos…"
            className="w-56 rounded-xl border border-stone-300 px-3 py-2 text-sm"
          />
          <button className="rounded-xl bg-stone-900 px-4 py-2 text-sm font-medium text-white">
            Buscar
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/productos"
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${!categoria ? "bg-amber-600 text-white" : "bg-white border border-stone-300 hover:border-amber-400"}`}
        >
          Todos
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/productos?categoria=${c.slug}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${categoria === c.slug ? "bg-amber-600 text-white" : "bg-white border border-stone-300 hover:border-amber-400"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} showWholesale={showWholesale} />
        ))}
      </div>
      {products.length === 0 && (
        <p className="rounded-xl border border-dashed border-stone-300 p-10 text-center text-stone-500">
          No se encontraron productos.
        </p>
      )}
    </div>
  );
}
