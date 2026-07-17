import type { Category, Product, ProductImage } from "@prisma/client";
import { deleteProductImageAction } from "@/actions/catalog";

type ProductFormProps = {
  categories: Category[];
  action: (formData: FormData) => Promise<void>;
  product?: Product & { images: ProductImage[] };
};

const field = "w-full rounded-xl border border-stone-300 px-3 py-2.5";

export function ProductForm({ categories, action, product }: ProductFormProps) {
  return (
    <div className="space-y-6">
      {product && product.images.length > 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="mb-3 font-semibold">Fotos actuales</p>
          <div className="flex flex-wrap gap-3">
            {product.images.map((img) => (
              <div key={img.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt=""
                  className="h-24 w-24 rounded-xl border border-stone-200 object-cover"
                />
                <form action={deleteProductImageAction.bind(null, img.id)} className="absolute -right-2 -top-2">
                  <button className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white hover:bg-red-700">
                    ✕
                  </button>
                </form>
              </div>
            ))}
          </div>
        </div>
      )}

      <form action={action} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
        <div>
          <label className="mb-1 block text-sm font-semibold">Nombre del producto</label>
          <input name="name" required defaultValue={product?.name} className={field} />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Categoría</label>
          <select name="categoryId" required defaultValue={product?.categoryId ?? ""} className={field}>
            <option value="" disabled>
              Selecciona una categoría…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold">Descripción</label>
          <textarea
            name="description"
            rows={4}
            defaultValue={product?.description}
            className={field}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-semibold">Precio minorista (S/)</label>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              required
              defaultValue={product?.price}
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Precio mayorista (S/)</label>
            <input
              name="wholesalePrice"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product?.wholesalePrice ?? ""}
              placeholder="Vacío = sin precio mayorista"
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Cant. mín. mayorista</label>
            <input
              name="wholesaleMinQty"
              type="number"
              min="2"
              defaultValue={product?.wholesaleMinQty ?? 10}
              className={field}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold">Stock</label>
            <input
              name="stock"
              type="number"
              min="0"
              required
              defaultValue={product?.stock ?? 0}
              className={field}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Agregar fotos (JPG, PNG o WebP)</label>
            <input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple className={field} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" name="featured" defaultChecked={product?.featured} />
          Mostrar como destacado en la portada
        </label>

        <button className="rounded-xl bg-amber-600 px-6 py-3 font-semibold text-white hover:bg-amber-700">
          {product ? "Guardar cambios" : "Crear producto"}
        </button>
      </form>
    </div>
  );
}
