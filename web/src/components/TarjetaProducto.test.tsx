import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ProductoCatalogo } from "../types/catalogo.js";
import { TarjetaProducto } from "./TarjetaProducto.js";

describe("TarjetaProducto", () => {
  it("muestra nombre, precio en pesos y stock disponible", () => {
    const producto: ProductoCatalogo = {
      id: 10,
      cooperativaId: 1,
      nombre: "Poncho de llama tejido en telar",
      precio: 45000,
      stock: 4,
      activo: true,
    };

    render(<TarjetaProducto producto={producto} />);

    expect(
      screen.getByRole("heading", { name: "Poncho de llama tejido en telar" }),
    ).toBeDefined();
    expect(screen.getByText(/\$45/)).toBeDefined();
    expect(screen.getByText("Stock: 4")).toBeDefined();
  });

  it('muestra exactamente "Sin stock" cuando stock === 0', () => {
    const productoSinStock: ProductoCatalogo = {
      id: 11,
      cooperativaId: 1,
      nombre: "Camino de mesa aguayo",
      precio: 8500,
      stock: 0,
      activo: true,
    };

    render(<TarjetaProducto producto={productoSinStock} />);

    expect(
      screen.getByRole("heading", { name: "Camino de mesa aguayo" }),
    ).toBeDefined();
    expect(screen.getByText("Sin stock")).toBeDefined();
  });
});
