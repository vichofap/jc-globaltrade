import { prisma } from "@/lib/db";
import {
  createCampaignAction,
  toggleCampaignAction,
  deleteCampaignAction,
} from "@/actions/marketing";

const field = "w-full rounded-xl border border-stone-300 px-3 py-2.5";

export default async function AdminCampaignsPage() {
  const campaigns = await prisma.campaign.findMany({ orderBy: { createdAt: "desc" } });
  const now = new Date();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Campañas</h1>
        <p className="text-stone-600">
          El banner de la campaña activa se muestra arriba en toda la tienda. Ideal para fechas
          especiales: Fiestas Patrias, Navidad, aniversario…
        </p>
      </div>

      <form action={createCampaignAction} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="font-bold">Nueva campaña</h2>
        <input name="title" required placeholder="Título — ej. ¡Festeja las Fiestas Patrias! 🇵🇪" className={field} />
        <input
          name="message"
          required
          placeholder="Mensaje — ej. Usa el código y llévate 25% de descuento en toda la tienda"
          className={field}
        />
        <input
          name="code"
          placeholder="Código a mostrar en el banner (opcional, ej. FIESTAS25) — créalo también en Códigos"
          className={field}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold">Inicia</label>
            <input name="startsAt" type="datetime-local" required className={field} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold">Termina</label>
            <input name="endsAt" type="datetime-local" required className={field} />
          </div>
        </div>
        <button className="rounded-xl bg-amber-600 px-6 py-3 font-semibold text-white hover:bg-amber-700">
          Crear campaña
        </button>
      </form>

      <div className="space-y-3">
        {campaigns.map((c) => {
          const live = c.active && c.startsAt <= now && c.endsAt >= now;
          return (
            <div key={c.id} className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {c.title}{" "}
                    {live && (
                      <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                        EN VIVO
                      </span>
                    )}
                    {!c.active && (
                      <span className="ml-1 rounded-full bg-stone-200 px-2 py-0.5 text-xs font-bold text-stone-600">
                        PAUSADA
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-stone-600">{c.message}</p>
                  <p className="text-xs text-stone-500">
                    {c.startsAt.toLocaleString("es-PE")} → {c.endsAt.toLocaleString("es-PE")}
                    {c.code && <span className="ml-2 font-mono font-bold">{c.code}</span>}
                  </p>
                </div>
                <div className="flex gap-3 text-sm font-medium">
                  <form action={toggleCampaignAction.bind(null, c.id)}>
                    <button className="text-amber-700 hover:underline">
                      {c.active ? "Pausar" : "Reactivar"}
                    </button>
                  </form>
                  <form action={deleteCampaignAction.bind(null, c.id)}>
                    <button className="text-red-600 hover:underline">Eliminar</button>
                  </form>
                </div>
              </div>
            </div>
          );
        })}
        {campaigns.length === 0 && (
          <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
            Sin campañas todavía.
          </p>
        )}
      </div>
    </div>
  );
}
