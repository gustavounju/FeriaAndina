import { DominioError } from "../errors/dominioError.js";
import type { FiltroPedidos } from "../repositories/pedidosRepository.js";
import type { PedidosService } from "../services/pedidosService.js";
import { ESTADOS_PEDIDO, type CrearPedidoInput, type EstadoPedido } from "../types/dominio.js";
import type { HttpRequest, HttpResponse } from "../app.js";

export interface PedidosRoutes {
  crear(req: HttpRequest): Promise<HttpResponse>;
  listar(req: HttpRequest): Promise<HttpResponse>;
  obtenerPorId(req: HttpRequest): Promise<HttpResponse>;
  cambiarEstado(req: HttpRequest): Promise<HttpResponse>;
}

function esEstadoPedido(valor: unknown): valor is EstadoPedido {
  return typeof valor === "string" && (ESTADOS_PEDIDO as readonly string[]).includes(valor);
}

export function createPedidosRoutes(pedidosService: PedidosService): PedidosRoutes {
  return {
    async crear(req: HttpRequest): Promise<HttpResponse> {
      const body = req.body as Partial<CrearPedidoInput> | undefined;
      if (!body || typeof body !== "object") {
        throw new DominioError(400, "DATOS_INVALIDOS", "Body JSON requerido");
      }

      if (!Array.isArray(body.items)) {
        throw new DominioError(400, "DATOS_INVALIDOS", "items debe ser un arreglo");
      }

      const items = body.items.map((raw) => {
        if (!raw || typeof raw !== "object") {
          throw new DominioError(400, "DATOS_INVALIDOS", "Cada ítem debe ser un objeto válido");
        }
        const item = raw as { productoId?: unknown; cantidad?: unknown };
        return {
          productoId: Number(item.productoId),
          cantidad: Number(item.cantidad),
        };
      });

      const input: CrearPedidoInput = {
        cooperativaId: Number(body.cooperativaId),
        compradorNombre: typeof body.compradorNombre === "string" ? body.compradorNombre : "",
        compradorContacto: typeof body.compradorContacto === "string" ? body.compradorContacto : "",
        ...(typeof body.observaciones === "string" ? { observaciones: body.observaciones } : {}),
        items,
      };

      const pedido = await pedidosService.crearPedido(input);
      return { status: 201, body: pedido };
    },

    async listar(req: HttpRequest): Promise<HttpResponse> {
      const filtro: FiltroPedidos = {};
      if (req.query["cooperativaId"] !== undefined) {
        const coopId = Number(req.query["cooperativaId"]);
        if (!Number.isInteger(coopId) || coopId <= 0) {
          throw new DominioError(400, "FILTRO_INVALIDO", "cooperativaId debe ser un entero positivo");
        }
        filtro.cooperativaId = coopId;
      }
      if (req.query["estado"] !== undefined) {
        if (!esEstadoPedido(req.query["estado"])) {
          throw new DominioError(400, "FILTRO_INVALIDO", "estado de pedido inválido");
        }
        filtro.estado = req.query["estado"];
      }

      const pedidos = await pedidosService.listarPedidos(filtro);
      return { status: 200, body: { pedidos } };
    },

    async obtenerPorId(req: HttpRequest): Promise<HttpResponse> {
      const id = Number(req.params["id"]);
      const pedido = await pedidosService.obtenerPedido(id);
      return { status: 200, body: pedido };
    },

    async cambiarEstado(req: HttpRequest): Promise<HttpResponse> {
      const id = Number(req.params["id"]);
      const body = req.body as { estado?: unknown } | undefined;
      if (!body || !esEstadoPedido(body.estado)) {
        throw new DominioError(400, "ESTADO_INVALIDO", "estado de pedido inválido");
      }

      const actualizado = await pedidosService.cambiarEstado(id, body.estado);
      return {
        status: 200,
        body: {
          id: actualizado.id,
          cooperativaId: actualizado.cooperativaId,
          estado: actualizado.estado,
          updatedAt: actualizado.updatedAt,
        },
      };
    },
  };
}
