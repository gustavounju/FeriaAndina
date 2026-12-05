import { DominioError } from "./errors/dominioError.js";
import type { PedidosRepository } from "./repositories/pedidosRepository.js";
import type { ProductosRepository } from "./repositories/productosRepository.js";
import { createPedidosRoutes, type PedidosRoutes } from "./routes/pedidosRoutes.js";
import { createProductosRoutes, type ProductosRoutes } from "./routes/productosRoutes.js";
import { PedidosService } from "./services/pedidosService.js";
import { ProductosService } from "./services/productosService.js";

export interface HttpRequest {
  params: Readonly<Record<string, string | undefined>>;
  query: Readonly<Record<string, string | undefined>>;
  body?: unknown;
}

export interface HttpResponse {
  status: number;
  body: unknown;
}

export interface AppDependencies {
  productosRepo: ProductosRepository;
  pedidosRepo: PedidosRepository;
}

export interface App {
  productosRoutes: ProductosRoutes;
  pedidosRoutes: PedidosRoutes;
  ejecutarHandler(handler: (req: HttpRequest) => Promise<HttpResponse>, req: HttpRequest): Promise<HttpResponse>;
}

/**
 * Construye la aplicación desacoplada del servidor HTTP para facilitar
 * pruebas unitarias y de integración sin levantar puertos de red.
 */
export function createApp(deps: AppDependencies): App {
  const productosService = new ProductosService(deps.productosRepo);
  const pedidosService = new PedidosService(deps.pedidosRepo, deps.productosRepo);

  const productosRoutes = createProductosRoutes(productosService);
  const pedidosRoutes = createPedidosRoutes(pedidosService);

  return {
    productosRoutes,
    pedidosRoutes,
    async ejecutarHandler(handler, req) {
      try {
        return await handler(req);
      } catch (error) {
        if (error instanceof DominioError) {
          return {
            status: error.statusCode,
            body: {
              error: {
                code: error.code,
                message: error.message,
                ...(error.details !== undefined ? { details: error.details } : {}),
              },
            },
          };
        }

        return {
          status: 500,
          body: {
            error: {
              code: "ERROR_INTERNO",
              message: "Error interno del servidor",
            },
          },
        };
      }
    },
  };
}
