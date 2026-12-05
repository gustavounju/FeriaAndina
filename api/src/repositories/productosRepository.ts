import type { Producto } from "../types/dominio.js";

export interface ProductoCatalogo {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
  activo: boolean;
}

export interface ProductosRepository {
  existeCooperativa(cooperativaId: number): Promise<boolean>;
  listarPorCooperativa(
    cooperativaId: number,
    incluirInactivos: boolean,
  ): Promise<readonly Producto[]>;
  listarCatalogoPaginado(
    cooperativaId: number,
    limite: number,
    offset: number,
  ): Promise<readonly ProductoCatalogo[]>;
  obtenerPorIds(ids: readonly number[]): Promise<readonly Producto[]>;
}
