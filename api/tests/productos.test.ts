import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import type { ProductoCatalogo, ProductosRepository } from "../src/repositories/productosRepository.js";
import { crearAppExpressProductos } from "../src/routes/productosCatalogoRouter.js";

function crearRepoMock(productos: readonly ProductoCatalogo[] = []): ProductosRepository {
  return {
    existeCooperativa: vi.fn(async () => true),
    listarPorCooperativa: vi.fn(async () => []),
    listarCatalogoPaginado: vi.fn(async () => productos),
    obtenerPorIds: vi.fn(async () => []),
  };
}

describe("GET /productos", () => {
  it("devuelve 200 con productos paginados de 20 por página para cooperativaId válido", async () => {
    const productosMock: ProductoCatalogo[] = [
      {
        id: 10,
        cooperativaId: 1,
        nombre: "Poncho de llama tejido en telar",
        precio: 45000,
        stock: 4,
        activo: true,
      },
      {
        id: 11,
        cooperativaId: 1,
        nombre: "Camino de mesa aguayo",
        precio: 8500,
        stock: 0,
        activo: true,
      },
    ];
    const repo = crearRepoMock(productosMock);
    const app = crearAppExpressProductos(repo);

    const res = await request(app).get("/productos?cooperativaId=1&pagina=2");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      cooperativaId: 1,
      pagina: 2,
      limite: 20,
      productos: productosMock,
    });
    expect(repo.listarCatalogoPaginado).toHaveBeenCalledWith(1, 20, 20);
  });

  it("devuelve 400 con { error } cuando falta cooperativaId", async () => {
    const repo = crearRepoMock();
    const app = crearAppExpressProductos(repo);

    const res = await request(app).get("/productos");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "cooperativaId es obligatorio" });
    expect(repo.listarCatalogoPaginado).not.toHaveBeenCalled();
  });

  it("devuelve 400 con { error } cuando cooperativaId o pagina no son enteros positivos", async () => {
    const repo = crearRepoMock();
    const app = crearAppExpressProductos(repo);

    const resCoop = await request(app).get("/productos?cooperativaId=abc");
    expect(resCoop.status).toBe(400);
    expect(resCoop.body).toEqual({ error: "cooperativaId debe ser un entero positivo" });

    const resPagina = await request(app).get("/productos?cooperativaId=1&pagina=0");
    expect(resPagina.status).toBe(400);
    expect(resPagina.body).toEqual({ error: "pagina debe ser un entero positivo" });
  });
});
