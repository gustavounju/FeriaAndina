export const ESTADOS_PEDIDO = [
  "pendiente",
  "en_preparacion",
  "listo_para_retirar",
  "entregado",
  "cancelado",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

export interface Cooperativa {
  id: number;
  nombre: string;
  localidad: string;
  referente: string;
  cantidadArtesanos: number;
  createdAt: Date;
}

export interface Producto {
  id: number;
  cooperativaId: number;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  activo: boolean;
  createdAt: Date;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  compradorNombre: string;
  compradorContacto: string;
  estado: EstadoPedido;
  observaciones?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PedidoItem {
  id: number;
  pedidoId: number;
  productoId: number;
  cooperativaId: number;
  cantidad: number;
  precioUnitario: number;
}

export interface NuevoPedidoItem {
  productoId: number;
  cantidad: number;
}

export interface CrearPedidoInput {
  cooperativaId: number;
  compradorNombre: string;
  compradorContacto: string;
  observaciones?: string;
  items: readonly NuevoPedidoItem[];
}

export interface PedidoConItems extends Pedido {
  items: readonly PedidoItem[];
}
