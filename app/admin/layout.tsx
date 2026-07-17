import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const links = [
  ["/admin", "Resumen"],
  ["/admin/productos", "Productos"],
  ["/admin/categorias", "Categorías"],
  ["/admin/campanas", "Campañas"],
  ["/admin/codigos", "Códigos de descuento"],
  ["/admin/pedidos", "Pedidos"],
  ["/admin/mayoristas", "Mayoristas"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="grid gap-8 md:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-4">
        <p className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-stone-400">
          Administración
        </p>
        <nav className="space-y-1">
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-amber-50 hover:text-amber-800"
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
