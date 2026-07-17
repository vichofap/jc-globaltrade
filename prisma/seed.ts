import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Usuario administrador (el dueño de la importadora)
  const adminPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@jcglobaltrade.com" },
    update: {},
    create: {
      email: "admin@jcglobaltrade.com",
      password: adminPassword,
      name: "Administrador",
      role: "ADMIN",
    },
  });

  // Categorías base
  const categoryNames: [string, string][] = [
    ["Perfumes Árabes", "perfumes-arabes"],
    ["Audífonos", "audifonos"],
    ["Cases y Accesorios", "cases-y-accesorios"],
  ];
  const categories: Record<string, string> = {};
  for (const [name, slug] of categoryNames) {
    const c = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
    });
    categories[slug] = c.id;
  }

  // Productos de ejemplo (el dueño los reemplaza desde el panel)
  const products = [
    {
      name: "Perfume Lattafa Yara 100ml",
      slug: "perfume-lattafa-yara-100ml",
      description:
        "Fragancia árabe dulce y elegante para dama. Notas de orquídea, heliotropo y vainilla.\nLarga duración, importado.",
      price: 129.9,
      wholesalePrice: 89.9,
      wholesaleMinQty: 6,
      stock: 40,
      featured: true,
      categoryId: categories["perfumes-arabes"],
    },
    {
      name: "Perfume Asad Zanzibar 100ml",
      slug: "perfume-asad-zanzibar-100ml",
      description: "Aroma amaderado intenso para caballero. Ideal para la noche.",
      price: 149.9,
      wholesalePrice: 105.0,
      wholesaleMinQty: 6,
      stock: 25,
      featured: true,
      categoryId: categories["perfumes-arabes"],
    },
    {
      name: "Audífonos Bluetooth TWS Pro",
      slug: "audifonos-bluetooth-tws-pro",
      description:
        "Audífonos inalámbricos con estuche de carga, cancelación de ruido y micrófono.",
      price: 79.9,
      wholesalePrice: 49.9,
      wholesaleMinQty: 10,
      stock: 60,
      featured: true,
      categoryId: categories["audifonos"],
    },
    {
      name: "Case transparente antigolpes",
      slug: "case-transparente-antigolpes",
      description: "Protector transparente reforzado. Varios modelos de celular disponibles.",
      price: 19.9,
      wholesalePrice: 9.9,
      wholesaleMinQty: 20,
      stock: 200,
      featured: false,
      categoryId: categories["cases-y-accesorios"],
    },
  ];
  for (const p of products) {
    await prisma.product.upsert({ where: { slug: p.slug }, update: {}, create: p });
  }

  // Campaña de ejemplo: Fiestas Patrias con código de 25%
  const in30days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const existing = await prisma.campaign.findFirst({ where: { title: { contains: "Fiestas Patrias" } } });
  if (!existing) {
    await prisma.campaign.create({
      data: {
        title: "🇵🇪 ¡Festeja las Fiestas Patrias!",
        message: "25% de descuento en toda la tienda con el código",
        code: "FIESTAS25",
        startsAt: new Date(),
        endsAt: in30days,
      },
    });
  }
  await prisma.discountCode.upsert({
    where: { code: "FIESTAS25" },
    update: {},
    create: { code: "FIESTAS25", percent: 25, maxUses: 1000, expiresAt: in30days },
  });

  console.log("✅ Datos iniciales creados.");
  console.log("   Admin: admin@jcglobaltrade.com / admin123  (¡cambiar en producción!)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
