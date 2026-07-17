"use server";

import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put, del } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/pricing";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// En Vercel las fotos van a Vercel Blob (BLOB_READ_WRITE_TOKEN);
// en desarrollo local, a public/uploads/.
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function saveImages(formData: FormData, productId: string) {
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return;
  if (!useBlob()) await mkdir(UPLOAD_DIR, { recursive: true });
  const existing = await prisma.productImage.count({ where: { productId } });
  let position = existing;
  for (const file of files) {
    const ext = ALLOWED_IMAGE_TYPES[file.type];
    if (!ext) continue;
    const filename = `${crypto.randomUUID()}${ext}`;
    let url: string;
    if (useBlob()) {
      const blob = await put(`productos/${filename}`, file, { access: "public" });
      url = blob.url;
    } else {
      await writeFile(path.join(UPLOAD_DIR, filename), Buffer.from(await file.arrayBuffer()));
      url = `/uploads/${filename}`;
    }
    await prisma.productImage.create({
      data: { url, productId, position: position++ },
    });
  }
}

function productDataFrom(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const wholesalePriceRaw = String(formData.get("wholesalePrice") ?? "").trim();
  return {
    name,
    description: String(formData.get("description") ?? "").trim(),
    price: Number(formData.get("price") ?? 0),
    wholesalePrice: wholesalePriceRaw ? Number(wholesalePriceRaw) : null,
    wholesaleMinQty: Number(formData.get("wholesaleMinQty") ?? 10) || 10,
    stock: Number(formData.get("stock") ?? 0) || 0,
    featured: formData.get("featured") === "on",
    active: formData.get("active") !== "off",
    categoryId: String(formData.get("categoryId") ?? ""),
  };
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const data = productDataFrom(formData);
  if (!data.name || !data.categoryId || data.price <= 0) {
    throw new Error("Nombre, categoría y precio son obligatorios.");
  }
  let slug = slugify(data.name);
  const clash = await prisma.product.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${crypto.randomUUID().slice(0, 6)}`;

  const product = await prisma.product.create({ data: { ...data, slug } });
  await saveImages(formData, product.id);
  revalidatePath("/");
  redirect("/admin/productos");
}

export async function updateProductAction(productId: string, formData: FormData) {
  await requireAdmin();
  const data = productDataFrom(formData);
  await prisma.product.update({ where: { id: productId }, data });
  await saveImages(formData, productId);
  revalidatePath("/");
  redirect("/admin/productos");
}

export async function toggleProductAction(productId: string) {
  await requireAdmin();
  const product = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
  await prisma.product.update({
    where: { id: productId },
    data: { active: !product.active },
  });
  revalidatePath("/admin/productos");
  revalidatePath("/");
}

export async function deleteProductImageAction(imageId: string) {
  await requireAdmin();
  const image = await prisma.productImage.delete({ where: { id: imageId } });
  if (image.url.startsWith("http")) {
    await del(image.url).catch(() => {});
  } else {
    await unlink(path.join(process.cwd(), "public", image.url)).catch(() => {});
  }
  revalidatePath("/admin/productos");
}

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.category.create({ data: { name, slug: slugify(name) } });
  revalidatePath("/admin/categorias");
  revalidatePath("/");
}

export async function deleteCategoryAction(categoryId: string) {
  await requireAdmin();
  const count = await prisma.product.count({ where: { categoryId } });
  if (count > 0) throw new Error("No se puede eliminar una categoría con productos.");
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categorias");
  revalidatePath("/");
}
