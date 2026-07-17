import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { CartLink } from "./CartLink";

export async function Navbar() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          JC <span className="text-amber-600">Global Trade</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/productos" className="rounded-lg px-3 py-2 font-medium hover:bg-stone-100">
            Catálogo
          </Link>
          <CartLink />
          {session ? (
            <>
              {session.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="rounded-lg px-3 py-2 font-medium text-amber-700 hover:bg-amber-50"
                >
                  Panel admin
                </Link>
              )}
              <Link href="/cuenta" className="rounded-lg px-3 py-2 font-medium hover:bg-stone-100">
                {session.name.split(" ")[0]}
              </Link>
              <form action={logoutAction}>
                <button className="rounded-lg px-3 py-2 text-stone-500 hover:bg-stone-100">
                  Salir
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 font-medium hover:bg-stone-100">
                Ingresar
              </Link>
              <Link
                href="/registro"
                className="rounded-lg bg-amber-600 px-3 py-2 font-medium text-white hover:bg-amber-700"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
