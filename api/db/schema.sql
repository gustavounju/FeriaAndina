-- Esquema PostgreSQL — Feria Andina (Paso 1: Modelo de datos)
-- Caso testigo: Cooperativa "Manos de la Quebrada" (Tilcara, Rosa Vilte, 20 artesanos)

CREATE TABLE cooperativas (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre TEXT NOT NULL,
  localidad TEXT NOT NULL,
  referente TEXT NOT NULL,
  cantidad_artesanos INTEGER NOT NULL CHECK (cantidad_artesanos >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE productos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Permite validar por FK compuesta que un pedido no mezcle productos de otra cooperativa.
  CONSTRAINT uq_productos_id_cooperativa UNIQUE (id, cooperativa_id)
);

CREATE TABLE pedidos (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  comprador_nombre TEXT NOT NULL,
  comprador_contacto TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'en_preparacion', 'listo_para_retirar', 'entregado', 'cancelado')),
  observaciones TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Permite validar por FK compuesta que todos los ítems pertenezcan a la cooperativa del pedido.
  CONSTRAINT uq_pedidos_id_cooperativa UNIQUE (id, cooperativa_id)
);

CREATE TABLE pedido_items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pedido_id INTEGER NOT NULL,
  producto_id INTEGER NOT NULL,
  cooperativa_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
  CONSTRAINT uq_pedido_items_pedido_producto UNIQUE (pedido_id, producto_id),
  CONSTRAINT fk_pedido_items_pedido_coop
    FOREIGN KEY (pedido_id, cooperativa_id)
    REFERENCES pedidos(id, cooperativa_id)
    ON DELETE CASCADE,
  CONSTRAINT fk_pedido_items_producto_coop
    FOREIGN KEY (producto_id, cooperativa_id)
    REFERENCES productos(id, cooperativa_id)
    ON DELETE RESTRICT
);

CREATE INDEX idx_productos_cooperativa_id ON productos(cooperativa_id);
CREATE INDEX idx_pedidos_cooperativa_estado ON pedidos(cooperativa_id, estado);
CREATE INDEX idx_pedido_items_pedido_id ON pedido_items(pedido_id);
