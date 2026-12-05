# Diseño de la API de Pedidos · Feria Andina (MVP)

## 1. Modelo de datos (PostgreSQL)

Reglas acordadas para el MVP:
- Cada pedido pertenece a una única cooperativa y puede incluir uno o más productos de esa misma cooperativa.
- El stock disponible de cada producto descuenta al crear el pedido (dentro de una transacción).
- Quedan fuera del alcance del MVP: pasarelas de pago online, cálculo de envíos y pedidos multi-cooperativa.

### Tablas

- **`cooperativas`**
  - `id` (SERIAL / UUID, PK)
  - `nombre` (VARCHAR, NOT NULL)
  - `activa` (BOOLEAN, NOT NULL, DEFAULT true)
  - `creado_en` (TIMESTAMP, NOT NULL, DEFAULT now())

- **`productos`**
  - `id` (SERIAL / UUID, PK)
  - `cooperativa_id` (FK -> `cooperativas.id`, NOT NULL)
  - `nombre` (VARCHAR, NOT NULL)
  - `precio_pesos` (INTEGER o NUMERIC(12,2), NOT NULL)
  - `stock_disponible` (INTEGER, NOT NULL, CHECK (`stock_disponible >= 0`))
  - `activo` (BOOLEAN, NOT NULL, DEFAULT true)
  - `creado_en` (TIMESTAMP, NOT NULL, DEFAULT now())

- **`pedidos`**
  - `id` (SERIAL / UUID, PK)
  - `cooperativa_id` (FK -> `cooperativas.id`, NOT NULL)
  - `estado` (VARCHAR, NOT NULL) — valores del MVP: `PENDIENTE`, `CONFIRMADO`, `CANCELADO`
  - `total_pesos` (INTEGER o NUMERIC(12,2), NOT NULL)
  - `creado_en` (TIMESTAMP, NOT NULL, DEFAULT now())

- **`pedido_items`**
  - `id` (SERIAL / UUID, PK)
  - `pedido_id` (FK -> `pedidos.id`, NOT NULL)
  - `producto_id` (FK -> `productos.id`, NOT NULL)
  - `cantidad` (INTEGER, NOT NULL, CHECK (`cantidad > 0`))
  - `precio_unitario_pesos` (INTEGER o NUMERIC(12,2), NOT NULL)

### Relaciones
- `cooperativas` (1) -> (N) `productos`
- `cooperativas` (1) -> (N) `pedidos`
- `pedidos` (1) -> (N) `pedido_items` <- (N) `productos`

---

## 2. Contrato de endpoints

### `POST /pedidos` — Crear pedido
- **Body:**
  ```json
  {
    "cooperativaId": 1,
    "items": [
      { "productoId": 10, "cantidad": 2 }
    ]
  }