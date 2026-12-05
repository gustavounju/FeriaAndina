# Contrato de API HTTP/JSON — Pedidos y Productos (Feria Andina)

Contrato de referencia para el caso testigo **Cooperativa "Manos de la Quebrada"** (Tilcara, referente: Rosa Vilte, 20 artesanos).  
Alineado con [schema.sql](../../db/schema.sql) y [dominio.ts](../types/dominio.ts).

## Convenciones generales

- **Formato:** `Content-Type: application/json` en requests y responses.
- **Alcance:** Gestión de productos (precio y stock), creación de pedidos por cooperativa única y transición de estados de preparación. **Sin pagos online ni envíos web.**
- **Formato estándar de error:**

```json
{
  "error": {
    "code": "CODIGO_DE_ERROR",
    "message": "Descripción legible del problema",
    "details": {}
  }
}
```

---

## 1. Listar productos de una cooperativa

### `GET /api/cooperativas/:cooperativaId/productos`

Devuelve el catálogo de productos de la cooperativa indicada (por defecto solo activos, salvo que se indique `incluirInactivos=true`).

- **Path params:**
  - `cooperativaId` (`number`, entero positivo)
- **Query params opcionales:**
  - `incluirInactivos` (`boolean`, default `false`)

#### Respuesta exitosa `200 OK`

```json
{
  "cooperativaId": 1,
  "productos": [
    {
      "id": 10,
      "cooperativaId": 1,
      "nombre": "Poncho de llama tejido en telar",
      "descripcion": "Tejido artesanal de Tilcara",
      "precio": 45000,
      "stock": 4,
      "activo": true,
      "createdAt": "2026-12-04T22:00:00.000Z"
    }
  ]
}
```

#### Errores posibles
- `400 Bad Request` (`PARAMETRO_INVALIDO`): `cooperativaId` no es un entero positivo.
- `404 Not Found` (`COOPERATIVA_NO_ENCONTRADA`): no existe la cooperativa.

---

## 2. Crear pedido

### `POST /api/pedidos`

Crea un pedido para **una única cooperativa**. Valida que la cooperativa exista, que todos los productos pertenezcan a esa misma cooperativa, estén activos y tengan stock suficiente. Congela el `precio_unitario` vigente al momento de crear el pedido, descuenta el stock en la misma transacción e inicia el estado en `"pendiente"`.

#### Body de entrada

```json
{
  "cooperativaId": 1,
  "compradorNombre": "Lucía Quispe",
  "compradorContacto": "+54 9 388 555-0192",
  "observaciones": "Retira el sábado por la mañana",
  "items": [
    { "productoId": 10, "cantidad": 1 },
    { "productoId": 11, "cantidad": 2 }
  ]
}
```

- `cooperativaId` (`number`, requerido, entero > 0)
- `compradorNombre` (`string`, requerido, no vacío)
- `compradorContacto` (`string`, requerido, no vacío)
- `observaciones` (`string`, opcional)
- `items` (`array` no vacío de `{ productoId: number, cantidad: number }` con `cantidad` entero > 0 y sin `productoId` repetidos)

#### Respuesta exitosa `201 Created`

```json
{
  "id": 101,
  "cooperativaId": 1,
  "compradorNombre": "Lucía Quispe",
  "compradorContacto": "+54 9 388 555-0192",
  "estado": "pendiente",
  "observaciones": "Retira el sábado por la mañana",
  "createdAt": "2026-12-04T22:30:00.000Z",
  "updatedAt": "2026-12-04T22:30:00.000Z",
  "items": [
    {
      "id": 201,
      "pedidoId": 101,
      "productoId": 10,
      "cooperativaId": 1,
      "cantidad": 1,
      "precioUnitario": 45000
    },
    {
      "id": 202,
      "pedidoId": 101,
      "productoId": 11,
      "cooperativaId": 1,
      "cantidad": 2,
      "precioUnitario": 8500
    }
  ],
  "total": 62000
}
```

#### Errores posibles
- `400 Bad Request` (`DATOS_INVALIDOS`): falta un campo obligatorio, `items` está vacío, hay `productoId` duplicados o `cantidad <= 0`.
- `400 Bad Request` (`PRODUCTO_DE_OTRA_COOPERATIVA`): algún `productoId` pertenece a una cooperativa distinta de `cooperativaId`.
- `404 Not Found` (`COOPERATIVA_NO_ENCONTRADA` | `PRODUCTO_NO_ENCONTRADO`): la cooperativa o alguno de los productos no existe.
- `409 Conflict` (`STOCK_INSUFICIENTE`): la cantidad solicitada supera el `stock` disponible del producto.
- `422 Unprocessable Entity` (`PRODUCTO_INACTIVO`): el producto existe pero `activo` es `false`.

---

## 3. Listar pedidos

### `GET /api/pedidos`

Lista pedidos con filtros opcionales por cooperativa y estado de preparación.

- **Query params opcionales:**
  - `cooperativaId` (`number`, entero > 0)
  - `estado` (`"pendiente" | "en_preparacion" | "listo_para_retirar" | "entregado" | "cancelado"`)

#### Respuesta exitosa `200 OK`

```json
{
  "pedidos": [
    {
      "id": 101,
      "cooperativaId": 1,
      "compradorNombre": "Lucía Quispe",
      "compradorContacto": "+54 9 388 555-0192",
      "estado": "pendiente",
      "observaciones": "Retira el sábado por la mañana",
      "createdAt": "2026-12-04T22:30:00.000Z",
      "updatedAt": "2026-12-04T22:30:00.000Z"
    }
  ]
}
```

#### Errores posibles
- `400 Bad Request` (`FILTRO_INVALIDO`): `estado` fuera del conjunto permitido o `cooperativaId` inválido.

---

## 4. Obtener detalle de un pedido

### `GET /api/pedidos/:id`

Devuelve el pedido junto con sus `items` y el `total` calculado.

#### Respuesta exitosa `200 OK`
Misma estructura que la respuesta de `POST /api/pedidos`.

#### Errores posibles
- `400 Bad Request` (`PARAMETRO_INVALIDO`): `id` no es un entero positivo.
- `404 Not Found` (`PEDIDO_NO_ENCONTRADO`): no existe un pedido con ese `id`.

---

## 5. Cambiar estado de preparación del pedido

### `PATCH /api/pedidos/:id/estado`

Actualiza el estado de preparación del pedido siguiendo las transiciones válidas:

- `pendiente` → `en_preparacion` | `cancelado`
- `en_preparacion` → `listo_para_retirar` | `cancelado`
- `listo_para_retirar` → `entregado` | `cancelado`
- `entregado` → *(estado final, sin transiciones)*
- `cancelado` → *(estado final, sin transiciones)*

Al pasar a `cancelado`, se repone el stock de todos los ítems del pedido en la misma transacción.

#### Body de entrada

```json
{
  "estado": "en_preparacion"
}
```

#### Respuesta exitosa `200 OK`

```json
{
  "id": 101,
  "cooperativaId": 1,
  "estado": "en_preparacion",
  "updatedAt": "2026-12-04T22:35:00.000Z"
}
```

#### Errores posibles
- `400 Bad Request` (`ESTADO_INVALIDO`): el valor de `estado` no pertenece a `ESTADOS_PEDIDO`.
- `404 Not Found` (`PEDIDO_NO_ENCONTRADO`): no existe un pedido con ese `id`.
- `409 Conflict` (`TRANSICION_INVALIDA`): el cambio de estado solicitado no está permitido desde el estado actual.
