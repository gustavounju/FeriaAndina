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

---

## Paso 2: Contrato

### Referencia del contrato
- Especificación HTTP/JSON completa: [pedidos.md](../api/src/contracts/pedidos.md)
- Alineada con [schema.sql](../api/db/schema.sql) y [dominio.ts](../api/src/types/dominio.ts) para el caso testigo **Manos de la Quebrada** (Tilcara, Rosa Vilte, 20 artesanos).

### Endpoints definidos
1. `GET /api/cooperativas/:cooperativaId/productos` — consulta de productos, precios y stock de una cooperativa.
2. `POST /api/pedidos` — creación de pedido para una sola cooperativa, validando stock, pertenencia de productos y congelando `precioUnitario` con estado inicial `pendiente`.
3. `GET /api/pedidos` — listado filtrable por `cooperativaId` y `estado`.
4. `GET /api/pedidos/:id` — detalle del pedido con sus `items` y `total`.
5. `PATCH /api/pedidos/:id/estado` — avance de estado de preparación (`pendiente` → `en_preparacion` → `listo_para_retirar` → `entregado`, o `cancelado` con reposición de stock).

### Reglas reflejadas en el contrato
- **Cooperativa única por pedido:** `POST /api/pedidos` exige un único `cooperativaId` y devuelve `409 PRODUCTO_DE_OTRA_COOPERATIVA` si algún ítem pertenece a otra cooperativa.
- **Solo stock, precios y preparación:** no existen campos ni endpoints de pago online ni de envío web.
- **Errores consistentes:** todas las fallas usan `{ error: { code, message, details? } }` con códigos HTTP diferenciados (`400`, `404`, `409`, `422`).

### Checkpoint — Qué verificamos
- [ ] Que cada endpoint tenga definidos método, ruta, parámetros/body de entrada, respuesta exitosa y códigos de error.
- [ ] Que los nombres de campos y estados coincidan exactamente con `api/src/types/dominio.ts` y `api/db/schema.sql`.
- [ ] Que `POST /api/pedidos` contemple el rechazo explícito ante mezcla de cooperativas (`409 PRODUCTO_DE_OTRA_COOPERATIVA`) y falta de stock (`409 STOCK_INSUFICIENTE`).
- [ ] Que `PATCH /api/pedidos/:id/estado` documente las transiciones válidas entre los 5 estados de preparación y la reposición de stock al cancelar.
- [ ] Que no se hayan introducido pagos online ni envíos web en ningún payload.
