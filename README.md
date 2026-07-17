# JC Global Trade — Tienda online de importadora

E-commerce completo para venta **minorista y mayorista** de productos importados
(perfumes árabes, audífonos, cases y accesorios), con panel de administración
para que el dueño gestione todo sin tocar código.

## Funcionalidades

### Tienda (clientes)
- Catálogo con categorías, búsqueda y productos destacados.
- Registro e inicio de sesión de clientes.
- Solicitud de **cuenta mayorista** al registrarse (con nombre de negocio y RUC);
  el administrador la aprueba desde el panel.
- **Precios por volumen**: un mayorista aprobado que compra la cantidad mínima
  de un producto paga automáticamente el precio mayorista. El precio mayorista
  no se muestra al público general.
- Carrito de compras y checkout con datos de entrega.
- **Códigos de descuento** aplicables en el checkout (se validan y descuentan
  usos en el servidor).
- Historial de pedidos en "Mi cuenta".

### Panel de administración (`/admin`)
- **Resumen**: productos, pedidos pendientes, mayoristas por aprobar, campañas activas.
- **Productos**: crear/editar con fotos (subida de imágenes), precio minorista,
  precio mayorista + cantidad mínima, stock, destacado, ocultar/publicar.
- **Categorías**: crear y eliminar.
- **Campañas**: banner de temporada visible en toda la tienda con fechas de
  inicio/fin (ej. "🇵🇪 ¡Festeja las Fiestas Patrias! 25% con el código FIESTAS25").
- **Códigos de descuento**: códigos públicos multi-uso con vencimiento, o
  **lotes de códigos únicos de un solo uso** (ej. FIESTAS-3F9A2C) para regalar.
- **Pedidos**: ver detalle completo y cambiar estado
  (PENDIENTE → PAGADO → ENVIADO → ENTREGADO / CANCELADO).
- **Mayoristas**: aprobar, rechazar o quitar acceso.

## Stack

- [Next.js 15](https://nextjs.org) (App Router + Server Actions) · React 19
- [Prisma](https://prisma.io) + PostgreSQL (Neon en Vercel)
- Fotos de productos: Vercel Blob en producción, `public/uploads/` en local
- Tailwind CSS 4
- Autenticación propia con JWT en cookie httpOnly (`jose` + `bcryptjs`)

## Puesta en marcha local

```bash
npm install
cp .env.example .env      # poner tu DATABASE_URL de PostgreSQL y un AUTH_SECRET
npx prisma db push        # crea las tablas
npm run db:seed           # datos de ejemplo + usuario admin
npm run dev               # http://localhost:3000
```

**Usuario administrador de prueba:** `admin@jcglobaltrade.com` / `admin123`
⚠️ Cambiar la contraseña antes de salir a producción.

## Deploy en Vercel

1. **Importar el repo**: en Vercel → *Add New → Project* → elegir `jc-globaltrade`.
   Framework: Next.js (lo detecta solo). La rama de producción debe ser `main`
   (o configurar otra en *Settings → Git → Production Branch*).
2. **Base de datos**: en la pestaña *Storage* del proyecto → *Create Database*
   → **Neon (Postgres)**, plan gratuito. Esto crea la variable `DATABASE_URL`
   automáticamente.
3. **Fotos**: en la misma pestaña *Storage* → **Blob**. Esto crea
   `BLOB_READ_WRITE_TOKEN` automáticamente.
4. **Variable extra**: en *Settings → Environment Variables* agregar
   `AUTH_SECRET` con una clave aleatoria larga (`openssl rand -hex 32`).
5. **Redeploy** para que tome las variables.
6. **Crear las tablas y datos iniciales** (una sola vez, desde tu PC):
   copia la `DATABASE_URL` de Neon a tu `.env` local y ejecuta
   `npx prisma db push && npm run db:seed`.
7. Listo: la tienda queda en `https://<proyecto>.vercel.app`. Para dominio
   propio: *Settings → Domains* → agregar `tudominio.pe` y apuntar el DNS
   donde compraste el dominio.

## Pendientes sugeridos para producción

1. **Pasarela de pago**: integrar Mercado Pago (o Culqi/Izipay). El checkout ya
   guarda `paymentMethod = MERCADO_PAGO`; falta crear la preferencia de pago y
   el webhook de confirmación que cambie el pedido a `PAGADO`.
2. **Correos**: notificaciones de pedido nuevo y aprobación de mayorista.
3. **Cambio de contraseña / recuperación** para clientes.
