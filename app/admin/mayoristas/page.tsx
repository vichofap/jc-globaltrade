import { prisma } from "@/lib/db";
import { setWholesaleStatusAction } from "@/actions/orders";

export default async function AdminWholesalersPage() {
  const [pending, approved] = await Promise.all([
    prisma.user.findMany({ where: { wholesaleStatus: "PENDING" }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ where: { wholesaleStatus: "APPROVED" }, orderBy: { name: "asc" } }),
  ]);

  const UserRow = ({
    user,
    actions,
  }: {
    user: (typeof pending)[number];
    actions: React.ReactNode;
  }) => (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 p-4 last:border-0">
      <div>
        <p className="font-semibold">{user.name}</p>
        <p className="text-sm text-stone-600">
          {user.email}
          {user.phone && ` · ${user.phone}`}
        </p>
        {(user.businessName || user.taxId) && (
          <p className="text-sm text-stone-500">
            {user.businessName}
            {user.taxId && ` · RUC ${user.taxId}`}
          </p>
        )}
      </div>
      <div className="flex gap-2">{actions}</div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Clientes mayoristas</h1>
        <p className="text-stone-600">
          Los clientes aprobados ven los precios mayoristas cuando compran la cantidad mínima.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">
          Solicitudes pendientes{" "}
          {pending.length > 0 && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm text-amber-800">
              {pending.length}
            </span>
          )}
        </h2>
        <div className="rounded-2xl border border-stone-200 bg-white">
          {pending.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              actions={
                <>
                  <form action={setWholesaleStatusAction.bind(null, user.id, "APPROVED")}>
                    <button className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                      Aprobar
                    </button>
                  </form>
                  <form action={setWholesaleStatusAction.bind(null, user.id, "NONE")}>
                    <button className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100">
                      Rechazar
                    </button>
                  </form>
                </>
              }
            />
          ))}
          {pending.length === 0 && (
            <p className="p-8 text-center text-stone-500">No hay solicitudes pendientes.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Mayoristas aprobados</h2>
        <div className="rounded-2xl border border-stone-200 bg-white">
          {approved.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              actions={
                <form action={setWholesaleStatusAction.bind(null, user.id, "NONE")}>
                  <button className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
                    Quitar acceso
                  </button>
                </form>
              }
            />
          ))}
          {approved.length === 0 && (
            <p className="p-8 text-center text-stone-500">Aún no hay mayoristas aprobados.</p>
          )}
        </div>
      </section>
    </div>
  );
}
