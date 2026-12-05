export interface ItemCarrito {
  precio: number;
  cantidad: number;
  /** Descuento entre 0 y 1 (por ejemplo, 0.15 = 15%). */
  descuento?: number;
}

/**
 * Calcula el total del carrito aplicando el descuento opcional de cada ítem.
 * Devuelve el resultado redondeado a 2 decimales.
 * @throws Error("Cantidad inválida") si algún ítem tiene cantidad negativa.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }
    const descuento = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - descuento);
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
