import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Navbar } from "@/components/Navbar";
import { CampaignBanner } from "@/components/CampaignBanner";

export const metadata: Metadata = {
  title: "JC Global Trade — Importadora",
  description:
    "Perfumes árabes, audífonos, cases y accesorios. Venta minorista y mayorista con precios por volumen.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <CartProvider>
          <CampaignBanner />
          <Navbar />
          <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">{children}</main>
          <footer className="border-t border-stone-200 bg-white py-8 text-center text-sm text-stone-500">
            <p className="font-semibold text-stone-700">JC Global Trade</p>
            <p>Importadora — venta al por mayor y menor</p>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
