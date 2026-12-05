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

---

## Paso 3: Estructura

### Árbol modular en `api/`
```text
api/
├── db/
│   └── schema.sql                   # Esquema PostgreSQL (Paso 1)
└── src/
    ├── app.ts                       # Composición de dependencias y exportación de App para tests
    ├── contracts/
    │   └── pedidos.md               # Contrato HTTP/JSON (Paso 2)
    ├── db/
    │   └── conexion.ts              # Abstracción DbClient / transacciones SQL
    ├── errors/
    │   └── dominioError.ts          # Errores tipados de dominio y códigos HTTP
    ├── repositories/
    │   ├── pedidosRepository.ts     # Interfaz de persistencia para pedidos e ítems
    │   └── productosRepository.ts   # Interfaz de persistencia para productos y cooperativas
    ├── routes/
    │   ├── pedidosRoutes.ts         # Handlers HTTP para /api/pedidos
    │   └── productosRoutes.ts       # Handlers HTTP para /api/cooperativas/:cooperativaId/productos
    ├── services/
    │   ├── pedidosService.ts        # Reglas de negocio (cooperativa única, stock, estados)
    │   └── productosService.ts      # Reglas de consulta de catálogo por cooperativa
    └── types/
        └── dominio.ts               # Entidades y DTOs en TypeScript estricto (Paso 1)
```

### Separación de capas
- **`routes/`:** parsea parámetros de ruta, query y body, delega en los servicios y devuelve respuestas HTTP (`status`, `body`). No contiene SQL ni reglas de negocio.
- **`services/`:** concentra las reglas de dominio (aislamiento de cooperativa por pedido, validación de stock y productos activos, máquina de transiciones entre los 5 estados de preparación y cálculo de total), lanzando `DominioError` tipados.
- **`repositories/` y `db/`:** definen los contratos de acceso a datos (`ProductosRepository`, `PedidosRepository`, `DbClient`) desacoplados del driver PostgreSQL concreto.
- **`app.ts`:** inyecta repositorios en servicios y rutas, centraliza el manejo de `DominioError` y exporta `createApp(deps)` para testear sin levantar un servidor HTTP.

### Checkpoint — Qué verificamos
- [ ] Que `routes/`, `services/`, `repositories/`, `db/` y `app.ts` estén claramente separados y sin dependencias circulares de dominio.
- [ ] Que `app.ts` exporte `createApp` con inyección de dependencias para poder ejecutar tests de integración/unitarios sin puerto de red.
- [ ] Que todo el código en `api/src/` compile con TypeScript estricto (`strict: true`, sin `any`).
- [ ] Que las reglas vigentes se mantengan intactas: cooperativa única por pedido, solo stock/precios/estado de preparación, sin pagos online ni envíos web.

---

## Paso 4: Endpoint con validación de stock

### Implementación realizada
- **Rutas y servicio de pedidos:** [pedidosRoutes.ts](../api/src/routes/pedidosRoutes.ts) y [pedidosService.ts](../api/src/services/pedidosService.ts).
- **Repositorios PostgreSQL transaccionales:** [pgProductosRepository.ts](../api/src/repositories/pgProductosRepository.ts) y [pgPedidosRepository.ts](../api/src/repositories/pgPedidosRepository.ts), desacoplados mediante `DbClient`, `ProductosRepository` y `PedidosRepository`.

### Validaciones y comportamiento implementado
1. **Validación de entrada (`400 DATOS_INVALIDOS`):**
   - `cooperativaId` entero positivo, `compradorNombre` y `compradorContacto` no vacíos.
   - `items` debe ser un arreglo no vacío, sin `productoId` duplicados, con `productoId` y `cantidad` enteros `> 0`.
2. **Existencia y cooperativa única:**
   - Si no existe la cooperativa o algún producto → `404` (`COOPERATIVA_NO_ENCONTRADA` / `PRODUCTO_NO_ENCONTRADO`).
   - Si algún producto pertenece a una cooperativa distinta de `cooperativaId` → `400` (`PRODUCTO_DE_OTRA_COOPERATIVA`).
   - Si algún producto está inactivo (`activo = false`) → `422` (`PRODUCTO_INACTIVO`).
3. **Validación y descuento de stock atómico (`409 STOCK_INSUFICIENTE`):**
   - En `PgPedidosRepository.crear`, la transacción bloquea las filas con `SELECT ... FOR UPDATE`, verifica `stock >= cantidad` para todos los ítems antes de insertar y descuenta el stock con `UPDATE productos SET stock = stock - $1 ... WHERE stock >= $1`.
4. **Creación y gestión de estado sin pagos ni envíos:**
   - El pedido se crea en estado inicial `'pendiente'` congelando `precio_unitario` con el precio vigente de cada producto.
   - `PATCH /api/pedidos/:id/estado` valida transiciones permitidas entre los 5 estados y repone stock en la misma transacción si pasa a `'cancelado'`.

### Checkpoint — Qué verificamos
- [ ] Que `POST /api/pedidos` rechace con `400` entradas inválidas (`cooperativaId` inválido, `items` vacío, `cantidad <= 0`) o mezcla de productos de distintas cooperativas.
- [ ] Que devuelva `404` cuando falta la cooperativa o alguno de los productos solicitados.
- [ ] Que devuelva `409` sin descontar nada cuando al menos un ítem supera el stock disponible.
- [ ] Que en un pedido válido se cree en estado `'pendiente'`, con `precio_unitario` congelado y el stock descontado atómicamente.
- [ ] Que `PedidosService` y `createApp` sigan desacoplados de PostgreSQL mediante interfaces para testear en memoria en el Paso 5.

---

## Paso 5: Tests

### Suite implementada
- Archivo de pruebas: [pedidos.test.ts](../api/tests/pedidos.test.ts)
- Ejecución desacoplada vía `createApp` y repositorios en memoria (sin requerir servidor HTTP ni instancia de PostgreSQL activa).

### Casos cubiertos (6 tests en Vitest)
1. **Creación exitosa para una sola cooperativa (*Manos de la Quebrada*):** devuelve `201`, estado inicial `'pendiente'`, `total` calculado con precios congelados y descuenta el stock de cada ítem.
2. **Mezcla de cooperativas:** devuelve `400 PRODUCTO_DE_OTRA_COOPERATIVA` sin alterar el stock de ninguna cooperativa.
3. **Producto inexistente:** devuelve `404 PRODUCTO_NO_ENCONTRADO`.
4. **Cantidad inválida (`<= 0`):** devuelve `400 DATOS_INVALIDOS`.
5. **Stock insuficiente con múltiples ítems:** devuelve `409 STOCK_INSUFICIENTE` y verifica que ningún producto quede descontado a medias.
6. **Actualización de estado de preparación:** valida el avance `pendiente` → `en_preparacion`, rechaza transiciones inválidas (`409 TRANSICION_INVALIDA`) y verifica la reposición de stock al pasar a `'cancelado'` (sin pagos online ni envíos web).

### Evidencia de ejecución
- `.\web\node_modules\.bin\vitest.cmd run api/tests/pedidos.test.ts`: **6/6 tests pasaron**.
- `tsc --noEmit --strict` sobre `api/src/` y `api/tests/`: **0 errores (`tsc=0`)**.

### Checkpoint — Qué verificamos
- [x] Que los 6 tests de `api/tests/pedidos.test.ts` pasen en Vitest.
- [x] Que no queden descuentos parciales de stock cuando falla un ítem del pedido.
- [x] Que se rechacen mezclas de cooperativas (`400`), productos inexistentes (`404`) y cantidades `<= 0` (`400`).
- [x] Que las transiciones de estado de preparación y la reposición de stock al cancelar funcionen sin lógica de pagos ni envíos.
- [x] Que todos los archivos `.ts` de `api/` compilen con `tsc --noEmit --strict` sin `any`.
