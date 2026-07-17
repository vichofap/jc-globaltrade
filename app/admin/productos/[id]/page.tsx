import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { updateProductAction } from "@/actions/catalog";
import { ProductForm } from "@/components/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { position: "asc" } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Editar: {product.name}</h1>
      <ProductForm
        categories={categories}
        product={product}
        action={updateProductAction.bind(null, product.id)}
      />
    </div>
  );
}
