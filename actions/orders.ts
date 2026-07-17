"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { unitPriceFor } from "@/lib/pricing";

export type CheckoutItem = { productId: string; quantity: number };

export type CheckoutInput = {
  items: CheckoutItem[];
  discountCode?: string;
  paymentMethod: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  notes?: string;
};

export async function checkoutAction(
  input: CheckoutInput
): Promise<{ orderId: string } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Debes iniciar sesión para comprar." };
  if (!input.items.length) return { error: "Tu carrito está vacío." };
  if (!input.shippingName || !input.shippingPhone || !input.shippingAddress) {
    return { error: "Completa los datos de entrega." };
  }
  const validMethods = ["TRANSFERENCIA", "CONTRA_ENTREGA", "MERCADO_PAGO"];
  if (!validMethods.includes(input.paymentMethod)) {
    return { error: "Método de pago no válido." };
  }

  const isWholesaler = user.wholesaleStatus === "APPROVED";

  // Los precios SIEMPRE se recalculan en el servidor: nunca se confía en el carrito del navegador.
  const lines: {
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    isWholesale: boolean;
  }[] = [];

  for (const item of input.items) {
    const quantity = Math.floor(item.quantity);
    if (quantity <= 0) continue;
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product || !product.active) return { error: "Un producto del carrito ya no está disponible." };
    if (product.stock < quantity) {
      return { error: `Stock insuficiente de "${product.name}" (quedan ${product.stock}).` };
    }
    const { unitPrice, isWholesale } = unitPriceFor(product, quantity, isWholesaler);
    lines.push({ productId: product.id, name: product.name, quantity, unitPrice, isWholesale });
  }
  if (!lines.length) return { error: "Tu carrito está vacío." };

  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  let discountAmount = 0;
  let appliedCode: string | null = null;

  const order = await prisma.$transaction(async (tx) => {
    if (input.discountCode?.trim()) {
      const code = await tx.discountCode.findUnique({
        where: { code: input.discountCode.trim().toUpperCase() },
      });
      if (
        !code ||
        !code.active ||
        (code.expiresAt && code.expiresAt < new Date()) ||
        code.usedCount >= code.maxUses
      ) {
        throw new Error("El código de descuento no es válido o ya fue usado.");
      }
      discountAmount = Math.round(subtotal * (code.percent / 100) * 100) / 100;
      appliedCode = code.code;
      await tx.discountCode.update({
        where: { id: code.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    for (const line of lines) {
      const updated = await tx.product.updateMany({
        where: { id: line.productId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (updated.count === 0) throw new Error(`Stock insuficiente de "${line.name}".`);
    }

    return tx.order.create({
      data: {
        userId: user.id,
        subtotal,
        discountCode: appliedCode,
        discountAmount,
        total: subtotal - discountAmount,
        paymentMethod: input.paymentMethod,
        shippingName: input.shippingName.trim(),
        shippingPhone: input.shippingPhone.trim(),
        shippingAddress: input.shippingAddress.trim(),
        notes: input.notes?.trim() || null,
        items: {
          create: lines.map((l) => ({
            productId: l.productId,
            name: l.name,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            isWholesale: l.isWholesale,
          })),
        },
      },
    });
  }).catch((e: Error) => ({ error: e.message }));

  if ("error" in order) return order;

  revalidatePath("/admin/pedidos");
  return { orderId: order.id };
}

export async function updateOrderStatusAction(orderId: string, formData: FormData) {
  await requireAdmin();
  const status = String(formData.get("status") ?? "");
  const valid = ["PENDIENTE", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"];
  if (!valid.includes(status)) return;
  await prisma.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath("/admin/pedidos");
}

// ---------- Aprobación de mayoristas ----------

export async function setWholesaleStatusAction(userId: string, status: "APPROVED" | "NONE") {
  await requireAdmin();
  await prisma.user.update({ where: { id: userId }, data: { wholesaleStatus: status } });
  revalidatePath("/admin/mayoristas");
}
