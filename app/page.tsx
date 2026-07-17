import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, categories, featured] = await Promise.all([
    getCurrentUser(),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { active: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 8,
      include: { images: { orderBy: { position: "asc" }, take: 1 }, category: true },
    }),
  ]);
  const showWholesale = user?.wholesaleStatus === "APPROVED";

  return (
    <div className="space-y-12">
      <section className="rounded-3xl bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 px-8 py-14 text-white">
        <h1 className="max-w-2xl text-4xl font-bold leading-tight">
          Perfumes árabes, audio y accesorios <span className="text-amber-400">importados</span>
        </h1>
        <p className="mt-3 max-w-xl text-stone-300">
          Compra al por menor o al por mayor con precios especiales por volumen. Registro gratis.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/productos"
            className="rounded-xl bg-amber-500 px-5 py-2.5 font-semibold text-stone-900 hover:bg-amber-400"
          >
            Ver catálogo
          </Link>
          {!user && (
            <Link
              href="/registro"
              className="rounded-xl border border-white/30 px-5 py-2.5 font-semibold hover:bg-white/10"
            >
              Quiero comprar al por mayor
            </Link>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Categorías</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/productos?categoria=${c.slug}`}
              className="rounded-2xl border border-stone-200 bg-white p-5 text-center font-semibold transition hover:border-amber-400 hover:shadow"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Destacados</h2>
          <Link href="/productos" className="text-sm font-medium text-amber-700 hover:underline">
            Ver todo →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} showWholesale={showWholesale} />
          ))}
        </div>
        {featured.length === 0 && (
          <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
            Aún no hay productos. Agrégalos desde el panel de administración.
          </p>
        )}
      </section>
    </div>
  );
}
