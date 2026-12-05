import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal.js";

describe("calcularTotal", () => {
  it("devuelve 0 para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("aplica el descuento de un producto y redondea a 2 decimales", () => {
    // 19.99 * 3 * (1 - 0.15) = 50.9745 -> 50.97
    expect(calcularTotal([{ precio: 19.99, cantidad: 3, descuento: 0.15 }])).toBe(50.97);
  });

  it('lanza "Cantidad inválida" si alguna cantidad es negativa', () => {
    expect(() =>
      calcularTotal([
        { precio: 10, cantidad: 1 },
        { precio: 50, cantidad: -1 },
      ]),
    ).toThrowError("Cantidad inválida");
  });
});
