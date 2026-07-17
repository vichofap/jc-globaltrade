import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatPrice } from "@/lib/pricing";
import { AddToCartButton } from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, product] = await Promise.all([
    getCurrentUser(),
    prisma.product.findUnique({
      where: { slug },
      include: { images: { orderBy: { position: "asc" } }, category: true },
    }),
  ]);
  if (!product || !product.active) notFound();

  const isWholesaler = user?.wholesaleStatus === "APPROVED";
  const mainImage = product.images[0]?.url ?? "/placeholder.svg";

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="space-y-3">
        <div className="aspect-square overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mainImage} alt={product.name} className="h-full w-full object-cover" />
        </div>
        {product.images.length > 1 && (
          <div className="grid grid-cols-5 gap-2">
            {product.images.map((img) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.id}
                src={img.url}
                alt=""
                className="aspect-square rounded-lg border border-stone-200 object-cover"
              />
            ))}
          </div>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <p className="text-sm uppercase tracking-wide text-stone-500">{product.category.name}</p>
          <h1 className="text-3xl font-bold">{product.name}</h1>
        </div>

        <div className="space-y-2 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-3xl font-bold text-amber-700">{formatPrice(product.price)}</p>
          {product.wholesalePrice != null && (
            <div className="rounded-xl bg-emerald-50 p-3 text-sm">
              {isWholesaler ? (
                <p className="font-semibold text-emerald-800">
                  Tu precio mayorista: {formatPrice(product.wholesalePrice)} por unidad comprando{" "}
                  {product.wholesaleMinQty} o más.
                </p>
              ) : (
                <p className="text-emerald-800">
                  💼 Este producto tiene <b>precio mayorista por volumen</b>. Regístrate como
                  mayorista y espera la aprobación para verlo.
                </p>
              )}
            </div>
          )}
          <p className="text-sm text-stone-500">
            {product.stock > 0 ? `Stock disponible: ${product.stock}` : "Sin stock"}
          </p>
        </div>

        <AddToCartButton
          product={{
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.images[0]?.url ?? null,
            price: product.price,
            wholesalePrice: isWholesaler ? product.wholesalePrice : null,
            wholesaleMinQty: product.wholesaleMinQty,
            stock: product.stock,
          }}
        />

        {product.description && (
          <div className="prose prose-stone max-w-none whitespace-pre-line text-stone-700">
            {product.description}
          </div>
        )}
      </div>
    </div>
  );
}
