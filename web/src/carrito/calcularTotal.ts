export interface ItemCarrito {
  precio: number;
  cantidad: number;
  descuento?: number;
}

/**
 * Calcula el total de los ítems del carrito aplicando descuentos opcionales (0 a 1),
 * redondeado a 2 decimales.
 */
export function calcularTotal(items: readonly ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    if (item.cantidad < 0) {
      throw new Error("Cantidad inválida");
    }

    const discount = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - discount);
  }

  return Math.round((total + Number.EPSILON) * 100) / 100;
}
