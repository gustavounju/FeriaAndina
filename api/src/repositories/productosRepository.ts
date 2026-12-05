import type { Producto } from "../types/dominio.js";

export interface ProductosRepository {
  existeCooperativa(cooperativaId: number): Promise<boolean>;
  listarPorCooperativa(
    cooperativaId: number,
    incluirInactivos: boolean,
  ): Promise<readonly Producto[]>;
  obtenerPorIds(ids: readonly number[]): Promise<readonly Producto[]>;
}
