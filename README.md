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
- [Prisma](https://prisma.io) + SQLite (cambiar a PostgreSQL en producción es un ajuste de una línea)
- Tailwind CSS 4
- Autenticación propia con JWT en cookie httpOnly (`jose` + `bcryptjs`)

## Puesta en marcha

```bash
npm install
cp .env.example .env      # ajustar AUTH_SECRET en producción
npx prisma db push        # crea la base de datos
npm run db:seed           # datos de ejemplo + usuario admin
npm run dev               # http://localhost:3000
```

**Usuario administrador de prueba:** `admin@jcglobaltrade.com` / `admin123`
⚠️ Cambiar la contraseña antes de salir a producción.

## Pendientes sugeridos para producción

1. **Pasarela de pago**: integrar Mercado Pago (o Culqi/Izipay). El checkout ya
   guarda `paymentMethod = MERCADO_PAGO`; falta crear la preferencia de pago y
   el webhook de confirmación que cambie el pedido a `PAGADO`.
2. **Base de datos**: migrar `datasource` de SQLite a PostgreSQL para el deploy.
3. **Imágenes**: hoy se guardan en `public/uploads/` (funciona en un VPS).
   Si se despliega en Vercel u otra plataforma sin disco persistente, mover a
   Cloudinary o S3.
4. **Correos**: notificaciones de pedido nuevo y aprobación de mayorista.
5. **Cambio de contraseña / recuperación** para clientes.
