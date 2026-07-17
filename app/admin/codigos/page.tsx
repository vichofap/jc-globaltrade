import { prisma } from "@/lib/db";
import { createCodeAction, generateCodesAction, toggleCodeAction } from "@/actions/marketing";

const field = "w-full rounded-xl border border-stone-300 px-3 py-2.5";

export default async function AdminCodesPage() {
  const codes = await prisma.discountCode.findMany({ orderBy: { createdAt: "desc" }, take: 200 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Códigos de descuento</h1>
        <p className="text-stone-600">
          Crea un código público (ej. FIESTAS25 con muchos usos) o genera lotes de códigos únicos
          de un solo uso para regalar a clientes.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <form action={createCodeAction} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-bold">Código público</h2>
          <input name="code" required placeholder="Código — ej. FIESTAS25" className={`${field} uppercase`} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">% descuento</label>
              <input name="percent" type="number" min="1" max="100" required defaultValue={25} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">Usos máximos</label>
              <input name="maxUses" type="number" min="1" required defaultValue={100} className={field} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Vence (opcional)</label>
            <input name="expiresAt" type="datetime-local" className={field} />
          </div>
          <button className="rounded-xl bg-amber-600 px-5 py-2.5 font-semibold text-white hover:bg-amber-700">
            Crear código
          </button>
        </form>

        <form action={generateCodesAction} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-bold">Generar códigos únicos (1 uso c/u)</h2>
          <input name="prefix" placeholder="Prefijo — ej. FIESTAS" defaultValue="PROMO" className={`${field} uppercase`} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-semibold">% descuento</label>
              <input name="percent" type="number" min="1" max="100" required defaultValue={25} className={field} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold">Cantidad</label>
              <input name="count" type="number" min="1" max="500" required defaultValue={20} className={field} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Vencen (opcional)</label>
            <input name="expiresAt" type="datetime-local" className={field} />
          </div>
          <button className="rounded-xl bg-stone-900 px-5 py-2.5 font-semibold text-white hover:bg-stone-700">
            Generar lote
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-stone-200 text-left text-stone-500">
            <tr>
              <th className="p-3">Código</th>
              <th className="p-3">Descuento</th>
              <th className="p-3">Usos</th>
              <th className="p-3">Vence</th>
              <th className="p-3">Estado</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {codes.map((c) => (
              <tr key={c.id} className="border-b border-stone-100 last:border-0">
                <td className="p-3 font-mono font-bold">{c.code}</td>
                <td className="p-3">{c.percent}%</td>
                <td className="p-3">
                  {c.usedCount}/{c.maxUses}
                </td>
                <td className="p-3">{c.expiresAt ? c.expiresAt.toLocaleString("es-PE") : "—"}</td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      c.active && c.usedCount < c.maxUses
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {!c.active ? "Desactivado" : c.usedCount >= c.maxUses ? "Agotado" : "Activo"}
                  </span>
                </td>
                <td className="p-3">
                  <form action={toggleCodeAction.bind(null, c.id)}>
                    <button className="font-medium text-amber-700 hover:underline">
                      {c.active ? "Desactivar" : "Activar"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {codes.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-stone-500">
                  Sin códigos todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
