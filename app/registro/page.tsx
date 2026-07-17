"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth";

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerAction, null);
  const [wantsWholesale, setWantsWholesale] = useState(false);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-3xl font-bold">Crear cuenta</h1>
      <form action={action} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
        <input
          name="name"
          required
          placeholder="Nombre completo"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Correo electrónico"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />
        <input
          name="phone"
          placeholder="Teléfono / WhatsApp"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />
        <input
          name="password"
          type="password"
          required
          minLength={6}
          placeholder="Contraseña (mín. 6 caracteres)"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />

        <label className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3 text-sm">
          <input
            type="checkbox"
            name="wantsWholesale"
            checked={wantsWholesale}
            onChange={(e) => setWantsWholesale(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            <b>Quiero comprar al por mayor.</b> Tu solicitud será revisada y, al aprobarse, verás
            los precios mayoristas por volumen.
          </span>
        </label>

        {wantsWholesale && (
          <>
            <input
              name="businessName"
              placeholder="Nombre de tu negocio"
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
            />
            <input
              name="taxId"
              placeholder="RUC (opcional)"
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
            />
          </>
        )}

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button
          disabled={pending}
          className="w-full rounded-xl bg-amber-600 py-3 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
        >
          {pending ? "Creando cuenta…" : "Registrarme"}
        </button>
      </form>
      <p className="text-center text-sm text-stone-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-amber-700 hover:underline">
          Ingresa aquí
        </Link>
      </p>
    </div>
  );
}
