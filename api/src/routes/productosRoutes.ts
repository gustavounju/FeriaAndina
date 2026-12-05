import type { ProductosService } from "../services/productosService.js";
import type { HttpRequest, HttpResponse } from "../app.js";

export interface ProductosRoutes {
  listarPorCooperativa(req: HttpRequest): Promise<HttpResponse>;
}

export function createProductosRoutes(productosService: ProductosService): ProductosRoutes {
  return {
    async listarPorCooperativa(req: HttpRequest): Promise<HttpResponse> {
      const cooperativaId = Number(req.params["cooperativaId"]);
      const incluirInactivos = req.query["incluirInactivos"] === "true";
      const productos = await productosService.listarPorCooperativa(
        cooperativaId,
        incluirInactivos,
      );

      return {
        status: 200,
        body: { cooperativaId, productos },
      };
    },
  };
}
