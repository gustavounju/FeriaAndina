import express, { type Express, type Request, type Response, Router } from "express";
import { DominioError } from "../errors/dominioError.js";
import type { ProductosRepository } from "../repositories/productosRepository.js";
import { ProductosService } from "../services/productosService.js";

export interface ConsultaCatalogoValidada {
  cooperativaId: number;
  pagina: number;
}

function parsearEnteroPositivo(valor: unknown, nombreCampo: string): number {
  if (typeof valor !== "string" || !/^[1-9]\d*$/.test(valor.trim())) {
    throw new DominioError(
      400,
      "PARAMETRO_INVALIDO",
      `${nombreCampo} debe ser un entero positivo`,
    );
  }

  const numero = Number.parseInt(valor.trim(), 10);
  if (!Number.isSafeInteger(numero) || numero <= 0) {
    throw new DominioError(
      400,
      "PARAMETRO_INVALIDO",
      `${nombreCampo} debe ser un entero positivo`,
    );
  }

  return numero;
}

export function validarConsultaCatalogo(
  query: Request["query"],
): ConsultaCatalogoValidada {
  const rawCooperativaId = query["cooperativaId"];
  if (rawCooperativaId === undefined) {
    throw new DominioError(400, "PARAMETRO_INVALIDO", "cooperativaId es obligatorio");
  }

  const cooperativaId = parsearEnteroPositivo(rawCooperativaId, "cooperativaId");
  const rawPagina = query["pagina"];
  const pagina =
    rawPagina === undefined ? 1 : parsearEnteroPositivo(rawPagina, "pagina");

  return { cooperativaId, pagina };
}

export function crearProductosRouter(productosRepo: ProductosRepository): Router {
  const router = Router();
  const productosService = new ProductosService(productosRepo);

  router.get("/productos", async (req: Request, res: Response): Promise<void> => {
    try {
      const { cooperativaId, pagina } = validarConsultaCatalogo(req.query);
      const catalogo = await productosService.listarCatalogo(cooperativaId, pagina);
      res.status(200).json(catalogo);
    } catch (error) {
      if (error instanceof DominioError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }

      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  return router;
}

export function crearAppExpressProductos(productosRepo: ProductosRepository): Express {
  const app = express();
  app.use(express.json());
  app.use(crearProductosRouter(productosRepo));
  return app;
}
