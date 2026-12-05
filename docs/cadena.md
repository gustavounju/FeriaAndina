# Cadena de desarrollo — Feria Andina

## Paso 1: Modelo de datos

### Caso de referencia
- **Cooperativa:** Manos de la Quebrada
- **Localidad:** Tilcara
- **Referente:** Rosa Vilte
- **Integrantes:** 20 artesanos

### Reglas del dominio modeladas
1. **Propiedad, precio y stock de productos:** Cada fila en `productos` pertenece a una única cooperativa (`cooperativa_id NOT NULL REFERENCES cooperativas(id)`) y exige `precio >= 0` y `stock >= 0` mediante constraints `CHECK`.
2. **Aislamiento de cooperativa por pedido:** Cada fila en `pedidos` pertenece a una sola cooperativa (`cooperativa_id`). Para impedir que en un mismo pedido se mezclen productos de distintas cooperativas, `productos` y `pedidos` exponen una clave única compuesta `(id, cooperativa_id)` y `pedido_items` referencia ambas con claves foráneas compuestas (`(pedido_id, cooperativa_id)` y `(producto_id, cooperativa_id)`).
3. **Ciclo de preparación sin pagos ni envíos:** `pedidos.estado` admite únicamente `'pendiente'`, `'en_preparacion'`, `'listo_para_retirar'`, `'entregado'` y `'cancelado'`, con valor inicial `'pendiente'` y sin columnas de pago online ni logística de envío web.

### Artefactos generados
- Esquema PostgreSQL: [schema.sql](../api/db/schema.sql) (`cooperativas`, `productos`, `pedidos`, `pedido_items`).
- Tipos TypeScript: [dominio.ts](../api/src/types/dominio.ts) (`EstadoPedido`, `Cooperativa`, `Producto`, `Pedido`, `PedidoItem`, `CrearPedidoInput`, `PedidoConItems`).

### Checkpoint — Qué verificamos
- [ ] Que las 4 tablas (`cooperativas`, `productos`, `pedidos`, `pedido_items`) tengan sus claves primarias, foráneas e índices básicos.
- [ ] Que `productos` valide `precio >= 0` y `stock >= 0`, y `pedido_items` valide `cantidad > 0` y `precio_unitario >= 0`.
- [ ] Que la clave foránea compuesta en `pedido_items` rechace insertar un producto de otra cooperativa dentro de un pedido de *Manos de la Quebrada*.
- [ ] Que `pedidos.estado` restrinja exactamente los 5 estados de preparación definidos y arranque en `'pendiente'`.
- [ ] Que los tipos en `api/src/types/dominio.ts` compilen en TypeScript estricto (`strict: true`, sin `any`) y reflejen 1:1 las columnas y estados del esquema SQL.
