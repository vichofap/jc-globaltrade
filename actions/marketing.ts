"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

// ---------- Campañas (banner de la tienda) ----------

export async function createCampaignAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const startsAt = new Date(String(formData.get("startsAt")));
  const endsAt = new Date(String(formData.get("endsAt")));
  if (!title || !message || isNaN(startsAt.getTime()) || isNaN(endsAt.getTime())) return;

  await prisma.campaign.create({
    data: { title, message, code: code || null, startsAt, endsAt },
  });
  revalidatePath("/");
  revalidatePath("/admin/campanas");
}

export async function toggleCampaignAction(campaignId: string) {
  await requireAdmin();
  const campaign = await prisma.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  await prisma.campaign.update({
    where: { id: campaignId },
    data: { active: !campaign.active },
  });
  revalidatePath("/");
  revalidatePath("/admin/campanas");
}

export async function deleteCampaignAction(campaignId: string) {
  await requireAdmin();
  await prisma.campaign.delete({ where: { id: campaignId } });
  revalidatePath("/");
  revalidatePath("/admin/campanas");
}

// ---------- Códigos de descuento ----------

export async function createCodeAction(formData: FormData) {
  await requireAdmin();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const percent = Number(formData.get("percent") ?? 0);
  const maxUses = Number(formData.get("maxUses") ?? 1) || 1;
  const expiresRaw = String(formData.get("expiresAt") ?? "").trim();
  if (!code || percent <= 0 || percent > 100) return;

  await prisma.discountCode.create({
    data: {
      code,
      percent,
      maxUses,
      expiresAt: expiresRaw ? new Date(expiresRaw) : null,
    },
  });
  revalidatePath("/admin/codigos");
}

// Genera N códigos únicos de un solo uso, ej. FIESTAS-3F9A2C
export async function generateCodesAction(formData: FormData) {
  await requireAdmin();
  const prefix = (String(formData.get("prefix") ?? "PROMO").trim().toUpperCase() || "PROMO")
    .replace(/[^A-Z0-9]/g, "");
  const percent = Number(formData.get("percent") ?? 0);
  const count = Math.min(Number(formData.get("count") ?? 1) || 1, 500);
  const expiresRaw = String(formData.get("expiresAt") ?? "").trim();
  if (percent <= 0 || percent > 100) return;

  const expiresAt = expiresRaw ? new Date(expiresRaw) : null;
  for (let i = 0; i < count; i++) {
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    await prisma.discountCode
      .create({ data: { code: `${prefix}-${suffix}`, percent, maxUses: 1, expiresAt } })
      .catch(() => {}); // colisión de código: se omite, extremadamente improbable
  }
  revalidatePath("/admin/codigos");
}

export async function toggleCodeAction(codeId: string) {
  await requireAdmin();
  const code = await prisma.discountCode.findUniqueOrThrow({ where: { id: codeId } });
  await prisma.discountCode.update({
    where: { id: codeId },
    data: { active: !code.active },
  });
  revalidatePath("/admin/codigos");
}

// Validación usada por el checkout (cliente logueado)
export async function validateCodeAction(code: string): Promise<{ percent: number } | { error: string }> {
  const found = await prisma.discountCode.findUnique({
    where: { code: code.trim().toUpperCase() },
  });
  if (!found || !found.active) return { error: "Código no válido." };
  if (found.expiresAt && found.expiresAt < new Date()) return { error: "Este código ya venció." };
  if (found.usedCount >= found.maxUses) return { error: "Este código ya fue utilizado." };
  return { percent: found.percent };
}
