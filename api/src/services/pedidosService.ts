import { DominioError } from "../errors/dominioError.js";
import type { FiltroPedidos, PedidosRepository } from "../repositories/pedidosRepository.js";
import type { ProductosRepository } from "../repositories/productosRepository.js";
import type {
  CrearPedidoInput,
  EstadoPedido,
  Pedido,
  PedidoConItems,
} from "../types/dominio.js";

export const TRANSICIONES_ESTADO_VALIDAS: Readonly<Record<EstadoPedido, readonly EstadoPedido[]>> = {
  pendiente: ["en_preparacion", "cancelado"],
  en_preparacion: ["listo_para_retirar", "cancelado"],
  listo_para_retirar: ["entregado", "cancelado"],
  entregado: [],
  cancelado: [],
};

export interface PedidoDetalleConTotal extends PedidoConItems {
  total: number;
}

export class PedidosService {
  private readonly pedidosRepo: PedidosRepository;
  private readonly productosRepo: ProductosRepository;

  public constructor(pedidosRepo: PedidosRepository, productosRepo: ProductosRepository) {
    this.pedidosRepo = pedidosRepo;
    this.productosRepo = productosRepo;
  }

  public async crearPedido(input: CrearPedidoInput): Promise<PedidoDetalleConTotal> {
    if (!Number.isInteger(input.cooperativaId) || input.cooperativaId <= 0) {
      throw new DominioError(400, "DATOS_INVALIDOS", "cooperativaId debe ser un entero positivo");
    }
    if (!input.compradorNombre.trim() || !input.compradorContacto.trim()) {
      throw new DominioError(400, "DATOS_INVALIDOS", "compradorNombre y compradorContacto son obligatorios");
    }
    if (input.items.length === 0) {
      throw new DominioError(400, "DATOS_INVALIDOS", "El pedido debe incluir al menos un ítem");
    }

    const existeCoop = await this.productosRepo.existeCooperativa(input.cooperativaId);
    if (!existeCoop) {
      throw new DominioError(404, "COOPERATIVA_NO_ENCONTRADA", "Cooperativa no encontrada");
    }

    const idsSolicitados = input.items.map((item) => item.productoId);
    if (new Set(idsSolicitados).size !== idsSolicitados.length) {
      throw new DominioError(400, "DATOS_INVALIDOS", "No se permiten productos repetidos en el pedido");
    }

    for (const item of input.items) {
      if (!Number.isInteger(item.productoId) || item.productoId <= 0) {
        throw new DominioError(400, "DATOS_INVALIDOS", "productoId debe ser un entero positivo");
      }
      if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
        throw new DominioError(400, "DATOS_INVALIDOS", "La cantidad debe ser un entero positivo");
      }
    }

    const productos = await this.productosRepo.obtenerPorIds(idsSolicitados);
    const porId = new Map(productos.map((p) => [p.id, p]));

    for (const item of input.items) {
      const producto = porId.get(item.productoId);
      if (!producto) {
        throw new DominioError(404, "PRODUCTO_NO_ENCONTRADO", `Producto ${item.productoId} no encontrado`);
      }
      if (producto.cooperativaId !== input.cooperativaId) {
        throw new DominioError(
          400,
          "PRODUCTO_DE_OTRA_COOPERATIVA",
          "No se pueden mezclar productos de distintas cooperativas en un mismo pedido",
        );
      }
      if (!producto.activo) {
        throw new DominioError(422, "PRODUCTO_INACTIVO", `El producto ${producto.nombre} está inactivo`);
      }
      if (producto.stock < item.cantidad) {
        throw new DominioError(409, "STOCK_INSUFICIENTE", `Stock insuficiente para ${producto.nombre}`);
      }
    }

    const creado = await this.pedidosRepo.crear(input);
    return {
      ...creado,
      total: calcularTotalPedido(creado),
    };
  }

  public async listarPedidos(filtro: FiltroPedidos): Promise<readonly Pedido[]> {
    return this.pedidosRepo.listar(filtro);
  }

  public async obtenerPedido(id: number): Promise<PedidoDetalleConTotal> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DominioError(400, "PARAMETRO_INVALIDO", "id debe ser un entero positivo");
    }

    const pedido = await this.pedidosRepo.obtenerPorId(id);
    if (!pedido) {
      throw new DominioError(404, "PEDIDO_NO_ENCONTRADO", "Pedido no encontrado");
    }

    return {
      ...pedido,
      total: calcularTotalPedido(pedido),
    };
  }

  public async cambiarEstado(id: number, nuevoEstado: EstadoPedido): Promise<Pedido> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new DominioError(400, "PARAMETRO_INVALIDO", "id debe ser un entero positivo");
    }

    const actual = await this.pedidosRepo.obtenerPorId(id);
    if (!actual) {
      throw new DominioError(404, "PEDIDO_NO_ENCONTRADO", "Pedido no encontrado");
    }

    const permitidos = TRANSICIONES_ESTADO_VALIDAS[actual.estado];
    if (!permitidos.includes(nuevoEstado)) {
      throw new DominioError(
        409,
        "TRANSICION_INVALIDA",
        `No se puede pasar de '${actual.estado}' a '${nuevoEstado}'`,
      );
    }

    const actualizado = await this.pedidosRepo.actualizarEstado(id, nuevoEstado);
    if (!actualizado) {
      throw new DominioError(404, "PEDIDO_NO_ENCONTRADO", "Pedido no encontrado");
    }

    return actualizado;
  }
}

function calcularTotalPedido(pedido: PedidoConItems): number {
  const total = pedido.items.reduce(
    (acc, item) => acc + item.precioUnitario * item.cantidad,
    0,
  );
  return Math.round((total + Number.EPSILON) * 100) / 100;
}
