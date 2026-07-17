// Regla central de precios: un mayorista aprobado que compra la cantidad
// mínima obtiene el precio mayorista; todos los demás pagan precio minorista.

type ProductPricing = {
  price: number;
  wholesalePrice: number | null;
  wholesaleMinQty: number;
};

export function unitPriceFor(
  product: ProductPricing,
  quantity: number,
  isApprovedWholesaler: boolean
): { unitPrice: number; isWholesale: boolean } {
  if (
    isApprovedWholesaler &&
    product.wholesalePrice != null &&
    quantity >= product.wholesaleMinQty
  ) {
    return { unitPrice: product.wholesalePrice, isWholesale: true };
  }
  return { unitPrice: product.price, isWholesale: false };
}

export function formatPrice(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
