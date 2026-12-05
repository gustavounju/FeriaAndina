import type { DbClient } from "../db/conexion.js";
import { DominioError } from "../errors/dominioError.js";
import type {
  CrearPedidoInput,
  EstadoPedido,
  Pedido,
  PedidoConItems,
  PedidoItem,
} from "../types/dominio.js";
import type { FiltroPedidos, PedidosRepository } from "./pedidosRepository.js";

interface ProductoLockRow {
  id: number;
  cooperativa_id: number;
  nombre: string;
  precio: string | number;
  stock: number;
  activo: boolean;
}

interface PedidoRow {
  id: number;
  cooperativa_id: number;
  comprador_nombre: string;
  comprador_contacto: string;
  estado: EstadoPedido;
  observaciones: string | null;
  created_at: Date;
  updated_at: Date;
}

interface PedidoItemRow {
  id: number;
  pedido_id: number;
  producto_id: number;
  cooperativa_id: number;
  cantidad: number;
  precio_unitario: string | number;
}

function mapPedido(row: PedidoRow): Pedido {
  return {
    id: row.id,
    cooperativaId: row.cooperativa_id,
    compradorNombre: row.comprador_nombre,
    compradorContacto: row.comprador_contacto,
    estado: row.estado,
    observaciones: row.observaciones,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPedidoItem(row: PedidoItemRow): PedidoItem {
  return {
    id: row.id,
    pedidoId: row.pedido_id,
    productoId: row.producto_id,
    cooperativaId: row.cooperativa_id,
    cantidad: row.cantidad,
    precioUnitario: Number(row.precio_unitario),
  };
}

export class PgPedidosRepository implements PedidosRepository {
  private readonly db: DbClient;

  public constructor(db: DbClient) {
    this.db = db;
  }

  public async crear(input: CrearPedidoInput): Promise<PedidoConItems> {
    return this.db.withTransaction(async (tx) => {
      const productoIds = input.items.map((item) => item.productoId);
      const prodRes = await tx.query<ProductoLockRow>(
        `SELECT id, cooperativa_id, nombre, precio, stock, activo
         FROM productos
         WHERE id = ANY($1::int[])
         ORDER BY id
         FOR UPDATE`,
        [productoIds],
      );

      const productosPorId = new Map(prodRes.rows.map((row) => [row.id, row]));

      for (const item of input.items) {
        const prod = productosPorId.get(item.productoId);
        if (!prod) {
          throw new DominioError(404, "PRODUCTO_NO_ENCONTRADO", `Producto ${item.productoId} no encontrado`);
        }
        if (prod.cooperativa_id !== input.cooperativaId) {
          throw new DominioError(
            400,
            "PRODUCTO_DE_OTRA_COOPERATIVA",
            "No se pueden mezclar productos de distintas cooperativas en un mismo pedido",
          );
        }
        if (!prod.activo) {
          throw new DominioError(422, "PRODUCTO_INACTIVO", `El producto ${prod.nombre} está inactivo`);
        }
        if (prod.stock < item.cantidad) {
          throw new DominioError(409, "STOCK_INSUFICIENTE", `Stock insuficiente para ${prod.nombre}`);
        }
      }

      const pedidoRes = await tx.query<PedidoRow>(
        `INSERT INTO pedidos (cooperativa_id, comprador_nombre, comprador_contacto, estado, observaciones)
         VALUES ($1, $2, $3, 'pendiente', $4)
         RETURNING id, cooperativa_id, comprador_nombre, comprador_contacto, estado, observaciones, created_at, updated_at`,
        [
          input.cooperativaId,
          input.compradorNombre.trim(),
          input.compradorContacto.trim(),
          input.observaciones ?? null,
        ],
      );

      const pedidoRow = pedidoRes.rows[0];
      if (!pedidoRow) {
        throw new Error("No se pudo insertar el pedido");
      }

      const itemsCreados: PedidoItem[] = [];

      for (const item of input.items) {
        const prod = productosPorId.get(item.productoId);
        if (!prod) {
          throw new DominioError(404, "PRODUCTO_NO_ENCONTRADO", `Producto ${item.productoId} no encontrado`);
        }

        const stockRes = await tx.query<{ id: number }>(
          `UPDATE productos
           SET stock = stock - $1
           WHERE id = $2 AND cooperativa_id = $3 AND stock >= $1
           RETURNING id`,
          [item.cantidad, item.productoId, input.cooperativaId],
        );

        if (stockRes.rowCount === 0) {
          throw new DominioError(409, "STOCK_INSUFICIENTE", `Stock insuficiente para ${prod.nombre}`);
        }

        const itemRes = await tx.query<PedidoItemRow>(
          `INSERT INTO pedido_items (pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario`,
          [pedidoRow.id, item.productoId, input.cooperativaId, item.cantidad, Number(prod.precio)],
        );

        const itemRow = itemRes.rows[0];
        if (!itemRow) {
          throw new Error("No se pudo insertar el ítem del pedido");
        }
        itemsCreados.push(mapPedidoItem(itemRow));
      }

      return {
        ...mapPedido(pedidoRow),
        items: itemsCreados,
      };
    });
  }

  public async listar(filtro: FiltroPedidos): Promise<readonly Pedido[]> {
    const condiciones: string[] = [];
    const params: unknown[] = [];

    if (filtro.cooperativaId !== undefined) {
      params.push(filtro.cooperativaId);
      condiciones.push(`cooperativa_id = $${params.length}`);
    }
    if (filtro.estado !== undefined) {
      params.push(filtro.estado);
      condiciones.push(`estado = $${params.length}`);
    }

    const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(" AND ")}` : "";
    const res = await this.db.query<PedidoRow>(
      `SELECT id, cooperativa_id, comprador_nombre, comprador_contacto, estado, observaciones, created_at, updated_at
       FROM pedidos
       ${whereClause}
       ORDER BY created_at DESC, id DESC`,
      params,
    );

    return res.rows.map(mapPedido);
  }

  public async obtenerPorId(id: number): Promise<PedidoConItems | null> {
    const pedidoRes = await this.db.query<PedidoRow>(
      `SELECT id, cooperativa_id, comprador_nombre, comprador_contacto, estado, observaciones, created_at, updated_at
       FROM pedidos
       WHERE id = $1`,
      [id],
    );

    const pedidoRow = pedidoRes.rows[0];
    if (!pedidoRow) {
      return null;
    }

    const itemsRes = await this.db.query<PedidoItemRow>(
      `SELECT id, pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario
       FROM pedido_items
       WHERE pedido_id = $1
       ORDER BY id`,
      [id],
    );

    return {
      ...mapPedido(pedidoRow),
      items: itemsRes.rows.map(mapPedidoItem),
    };
  }

  public async actualizarEstado(id: number, nuevoEstado: EstadoPedido): Promise<Pedido | null> {
    return this.db.withTransaction(async (tx) => {
      const pedidoRes = await tx.query<PedidoRow>(
        `UPDATE pedidos
         SET estado = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING id, cooperativa_id, comprador_nombre, comprador_contacto, estado, observaciones, created_at, updated_at`,
        [nuevoEstado, id],
      );

      const actualizado = pedidoRes.rows[0];
      if (!actualizado) {
        return null;
      }

      if (nuevoEstado === "cancelado") {
        const itemsRes = await tx.query<{ producto_id: number; cantidad: number }>(
          `SELECT producto_id, cantidad
           FROM pedido_items
           WHERE pedido_id = $1`,
          [id],
        );

        for (const item of itemsRes.rows) {
          await tx.query(
            `UPDATE productos
             SET stock = stock + $1
             WHERE id = $2 AND cooperativa_id = $3`,
            [item.cantidad, item.producto_id, actualizado.cooperativa_id],
          );
        }
      }

      return mapPedido(actualizado);
    });
  }
}
