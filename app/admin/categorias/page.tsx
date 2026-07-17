import { prisma } from "@/lib/db";
import { createCategoryAction, deleteCategoryAction } from "@/actions/catalog";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Categorías</h1>

      <form action={createCategoryAction} className="flex gap-2 rounded-2xl border border-stone-200 bg-white p-4">
        <input
          name="name"
          required
          placeholder="Nueva categoría (ej. Relojes)"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />
        <button className="whitespace-nowrap rounded-xl bg-amber-600 px-5 font-semibold text-white hover:bg-amber-700">
          Crear
        </button>
      </form>

      <div className="rounded-2xl border border-stone-200 bg-white">
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between border-b border-stone-100 p-4 last:border-0"
          >
            <div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-stone-500">{c._count.products} productos</p>
            </div>
            {c._count.products === 0 && (
              <form action={deleteCategoryAction.bind(null, c.id)}>
                <button className="text-sm font-medium text-red-600 hover:underline">
                  Eliminar
                </button>
              </form>
            )}
          </div>
        ))}
        {categories.length === 0 && (
          <p className="p-8 text-center text-stone-500">Crea tu primera categoría arriba.</p>
        )}
      </div>
    </div>
  );
}
