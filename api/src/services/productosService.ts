import { DominioError } from "../errors/dominioError.js";
import type { ProductoCatalogo, ProductosRepository } from "../repositories/productosRepository.js";
import type { Producto } from "../types/dominio.js";

export const TAMANO_PAGINA_CATALOGO = 20;

export interface CatalogoPaginado {
  cooperativaId: number;
  pagina: number;
  limite: number;
  productos: readonly ProductoCatalogo[];
}

export class ProductosService {
  private readonly productosRepo: ProductosRepository;

  public constructor(productosRepo: ProductosRepository) {
    this.productosRepo = productosRepo;
  }

  public async listarCatalogo(
    cooperativaId: number,
    pagina = 1,
  ): Promise<CatalogoPaginado> {
    if (!Number.isInteger(cooperativaId) || cooperativaId <= 0) {
      throw new DominioError(400, "PARAMETRO_INVALIDO", "cooperativaId debe ser un entero positivo");
    }
    if (!Number.isInteger(pagina) || pagina <= 0) {
      throw new DominioError(400, "PARAMETRO_INVALIDO", "pagina debe ser un entero positivo");
    }

    const offset = (pagina - 1) * TAMANO_PAGINA_CATALOGO;
    const productos = await this.productosRepo.listarCatalogoPaginado(
      cooperativaId,
      TAMANO_PAGINA_CATALOGO,
      offset,
    );

    return {
      cooperativaId,
      pagina,
      limite: TAMANO_PAGINA_CATALOGO,
      productos,
    };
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
