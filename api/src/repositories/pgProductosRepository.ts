import type { DbClient } from "../db/conexion.js";
import type { Producto } from "../types/dominio.js";
import type { ProductoCatalogo, ProductosRepository } from "./productosRepository.js";

interface ProductoRow {
  id: number;
  cooperativa_id: number;
  nombre: string;
  descripcion: string | null;
  precio: string | number;
  stock: number;
  activo: boolean;
  created_at: Date;
}

interface ProductoCatalogoRow {
  id: number;
  cooperativa_id: number;
  nombre: string;
  precio: string | number;
  stock: number;
  activo: boolean;
}

function mapProducto(row: ProductoRow): Producto {
  return {
    id: row.id,
    cooperativaId: row.cooperativa_id,
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: Number(row.precio),
    stock: row.stock,
    activo: row.activo,
    createdAt: row.created_at,
  };
}

function mapProductoCatalogo(row: ProductoCatalogoRow): ProductoCatalogo {
  return {
    id: row.id,
    cooperativaId: row.cooperativa_id,
    nombre: row.nombre,
    precio: Number(row.precio),
    stock: row.stock,
    activo: row.activo,
  };
}

export class PgProductosRepository implements ProductosRepository {
  private readonly db: DbClient;

  public constructor(db: DbClient) {
    this.db = db;
  }

  public async existeCooperativa(cooperativaId: number): Promise<boolean> {
    const res = await this.db.query<{ id: number }>(
      "SELECT id FROM cooperativas WHERE id = $1",
      [cooperativaId],
    );
    return res.rowCount > 0;
  }

  public async listarPorCooperativa(
    cooperativaId: number,
    incluirInactivos: boolean,
  ): Promise<readonly Producto[]> {
    const sql = incluirInactivos
      ? "SELECT id, cooperativa_id, nombre, descripcion, precio, stock, activo, created_at FROM productos WHERE cooperativa_id = $1 ORDER BY id"
      : "SELECT id, cooperativa_id, nombre, descripcion, precio, stock, activo, created_at FROM productos WHERE cooperativa_id = $1 AND activo = TRUE ORDER BY id";

    const res = await this.db.query<ProductoRow>(sql, [cooperativaId]);
    return res.rows.map(mapProducto);
  }

  public async listarCatalogoPaginado(
    cooperativaId: number,
    limite: number,
    offset: number,
  ): Promise<readonly ProductoCatalogo[]> {
    const res = await this.db.query<ProductoCatalogoRow>(
      `SELECT id, cooperativa_id, nombre, precio, stock, activo
       FROM productos
       WHERE cooperativa_id = $1 AND activo = TRUE
       ORDER BY id
       LIMIT $2 OFFSET $3`,
      [cooperativaId, limite, offset],
    );

    return res.rows.map(mapProductoCatalogo);
  }

  public async obtenerPorIds(ids: readonly number[]): Promise<readonly Producto[]> {
    if (ids.length === 0) {
      return [];
    }

    const res = await this.db.query<ProductoRow>(
      "SELECT id, cooperativa_id, nombre, descripcion, precio, stock, activo, created_at FROM productos WHERE id = ANY($1::int[])",
      [ids],
    );
    return res.rows.map(mapProducto);
  }
}
