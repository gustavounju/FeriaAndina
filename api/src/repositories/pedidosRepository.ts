import type {
  CrearPedidoInput,
  EstadoPedido,
  Pedido,
  PedidoConItems,
} from "../types/dominio.js";

export interface FiltroPedidos {
  cooperativaId?: number;
  estado?: EstadoPedido;
}

export interface PedidosRepository {
  crear(input: CrearPedidoInput): Promise<PedidoConItems>;
  listar(filtro: FiltroPedidos): Promise<readonly Pedido[]>;
  obtenerPorId(id: number): Promise<PedidoConItems | null>;
  actualizarEstado(id: number, nuevoEstado: EstadoPedido): Promise<Pedido | null>;
}
