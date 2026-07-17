"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/actions/auth";

export default function LoginPage() {
  const [state, action, pending] = useActionState(loginAction, null);

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-3xl font-bold">Ingresar</h1>
      <form action={action} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-6">
        <input
          name="email"
          type="email"
          required
          placeholder="Correo electrónico"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />
        <input
          name="password"
          type="password"
          required
          placeholder="Contraseña"
          className="w-full rounded-xl border border-stone-300 px-3 py-2.5"
        />
        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button
          disabled={pending}
          className="w-full rounded-xl bg-amber-600 py-3 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
        >
          {pending ? "Ingresando…" : "Ingresar"}
        </button>
      </form>
      <p className="text-center text-sm text-stone-600">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-amber-700 hover:underline">
          Regístrate gratis
        </Link>
      </p>
    </div>
  );
}
