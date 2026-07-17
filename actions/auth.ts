"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";

export async function registerAction(
  _prev: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string } | null> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const wantsWholesale = formData.get("wantsWholesale") === "on";
  const businessName = String(formData.get("businessName") ?? "").trim();
  const taxId = String(formData.get("taxId") ?? "").trim();

  if (!name || !email || password.length < 6) {
    return { error: "Completa nombre, correo y una contraseña de al menos 6 caracteres." };
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Ya existe una cuenta con ese correo." };
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      password: await bcrypt.hash(password, 10),
      wholesaleStatus: wantsWholesale ? "PENDING" : "NONE",
      businessName: wantsWholesale ? businessName || null : null,
      taxId: wantsWholesale ? taxId || null : null,
    },
  });

  await createSession(user);
  redirect("/");
}

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string } | null> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return { error: "Correo o contraseña incorrectos." };
  }

  await createSession(user);
  redirect(user.role === "ADMIN" ? "/admin" : "/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
