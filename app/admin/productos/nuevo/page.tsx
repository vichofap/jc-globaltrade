import { prisma } from "@/lib/db";
import { createProductAction } from "@/actions/catalog";
import { ProductForm } from "@/components/ProductForm";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Nuevo producto</h1>
      <ProductForm categories={categories} action={createProductAction} />
    </div>
  );
}
