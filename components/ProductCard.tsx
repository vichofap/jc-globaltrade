import Link from "next/link";
import { formatPrice } from "@/lib/pricing";

type ProductCardProps = {
  product: {
    slug: string;
    name: string;
    price: number;
    wholesalePrice: number | null;
    wholesaleMinQty: number;
    stock: number;
    images: { url: string }[];
    category: { name: string };
  };
  showWholesale: boolean;
};

export function ProductCard({ product, showWholesale }: ProductCardProps) {
  const image = product.images[0]?.url ?? "/placeholder.svg";
  return (
    <Link
      href={`/productos/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="aspect-square overflow-hidden bg-stone-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="space-y-1 p-4">
        <p className="text-xs uppercase tracking-wide text-stone-500">{product.category.name}</p>
        <h3 className="font-semibold leading-snug">{product.name}</h3>
        <p className="text-lg font-bold text-amber-700">{formatPrice(product.price)}</p>
        {product.wholesalePrice != null &&
          (showWholesale ? (
            <p className="text-xs font-medium text-emerald-700">
              Mayorista: {formatPrice(product.wholesalePrice)} desde {product.wholesaleMinQty} und.
            </p>
          ) : (
            <p className="text-xs text-stone-500">Precio mayorista disponible</p>
          ))}
        {product.stock === 0 && (
          <p className="text-xs font-semibold text-red-600">Agotado</p>
        )}
      </div>
    </Link>
  );
}
