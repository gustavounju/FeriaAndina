import { DominioError } from "../errors/dominioError.js";
import type { ProductosRepository } from "../repositories/productosRepository.js";
import type { Producto } from "../types/dominio.js";

export class ProductosService {
  private readonly productosRepo: ProductosRepository;

  public constructor(productosRepo: ProductosRepository) {
    this.productosRepo = productosRepo;
  }

  public async listarPorCooperativa(
    cooperativaId: number,
    incluirInactivos = false,
  ): Promise<readonly Producto[]> {
    if (!Number.isInteger(cooperativaId) || cooperativaId <= 0) {
      throw new DominioError(400, "PARAMETRO_INVALIDO", "cooperativaId debe ser un entero positivo");
    }

    const existe = await this.productosRepo.existeCooperativa(cooperativaId);
    if (!existe) {
      throw new DominioError(404, "COOPERATIVA_NO_ENCONTRADA", "Cooperativa no encontrada");
    }

    return this.productosRepo.listarPorCooperativa(cooperativaId, incluirInactivos);
  }
}
