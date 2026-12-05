import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { DominioError } from "../src/errors/dominioError.js";
import type { FiltroPedidos, PedidosRepository } from "../src/repositories/pedidosRepository.js";
import type { ProductosRepository } from "../src/repositories/productosRepository.js";
import type {
  Cooperativa,
  CrearPedidoInput,
  EstadoPedido,
  Pedido,
  PedidoConItems,
  PedidoItem,
  Producto,
} from "../src/types/dominio.js";

interface RepositoriosEnMemoria {
  productosRepo: ProductosRepository;
  pedidosRepo: PedidosRepository;
  productos: Map<number, Producto>;
}

function crearRepositoriosEnMemoria(): RepositoriosEnMemoria {
  const cooperativas = new Map<number, Cooperativa>([
    [
      1,
      {
        id: 1,
        nombre: "Manos de la Quebrada",
        localidad: "Tilcara",
        referente: "Rosa Vilte",
        cantidadArtesanos: 20,
        createdAt: new Date("2026-12-01T10:00:00.000Z"),
      },
    ],
    [
      2,
      {
        id: 2,
        nombre: "Tejedoras de Purmamarca",
        localidad: "Purmamarca",
        referente: "Elena Cruz",
        cantidadArtesanos: 12,
        createdAt: new Date("2026-12-01T10:00:00.000Z"),
      },
    ],
  ]);

  const productos = new Map<number, Producto>([
    [
      10,
      {
        id: 10,
        cooperativaId: 1,
        nombre: "Poncho de llama tejido en telar",
        descripcion: "Tejido artesanal de Tilcara",
        precio: 45000,
        stock: 5,
        activo: true,
        createdAt: new Date("2026-12-01T10:00:00.000Z"),
      },
    ],
    [
      11,
      {
        id: 11,
        cooperativaId: 1,
        nombre: "Camino de mesa aguayo",
        descripcion: "Telar tradicional",
        precio: 8500,
        stock: 2,
        activo: true,
        createdAt: new Date("2026-12-01T10:00:00.000Z"),
      },
    ],
    [
      20,
      {
        id: 20,
        cooperativaId: 2,
        nombre: "Manta de oveja",
        descripcion: "Otra cooperativa",
        precio: 30000,
        stock: 4,
        activo: true,
        createdAt: new Date("2026-12-01T10:00:00.000Z"),
      },
    ],
  ]);

  const pedidos = new Map<number, PedidoConItems>();
  let nextPedidoId = 100;
  let nextItemId = 200;

  const productosRepo: ProductosRepository = {
    async existeCooperativa(cooperativaId: number): Promise<boolean> {
      return cooperativas.has(cooperativaId);
    },
    async listarPorCooperativa(
      cooperativaId: number,
      incluirInactivos: boolean,
    ): Promise<readonly Producto[]> {
      return [...productos.values()].filter(
        (p) => p.cooperativaId === cooperativaId && (incluirInactivos || p.activo),
      );
    },
    async listarCatalogoPaginado(
      cooperativaId: number,
      limite: number,
      offset: number,
    ): Promise<readonly Producto[]> {
      return [...productos.values()]
        .filter((p) => p.cooperativaId === cooperativaId && p.activo)
        .slice(offset, offset + limite);
    },
    async obtenerPorIds(ids: readonly number[]): Promise<readonly Producto[]> {
      return ids
        .map((id) => productos.get(id))
        .filter((p): p is Producto => p !== undefined);
    },
  };

  const pedidosRepo: PedidosRepository = {
    async crear(input: CrearPedidoInput): Promise<PedidoConItems> {
      for (const item of input.items) {
        const prod = productos.get(item.productoId);
        if (!prod) {
          throw new DominioError(404, "PRODUCTO_NO_ENCONTRADO", `Producto ${item.productoId} no encontrado`);
        }
        if (prod.stock < item.cantidad) {
          throw new DominioError(409, "STOCK_INSUFICIENTE", `Stock insuficiente para ${prod.nombre}`);
        }
      }

      const pedidoId = ++nextPedidoId;
      const now = new Date();
      const itemsCreados: PedidoItem[] = [];

      for (const item of input.items) {
        const prod = productos.get(item.productoId);
        if (!prod) {
          throw new DominioError(404, "PRODUCTO_NO_ENCONTRADO", `Producto ${item.productoId} no encontrado`);
        }
        productos.set(prod.id, { ...prod, stock: prod.stock - item.cantidad });
        itemsCreados.push({
          id: ++nextItemId,
          pedidoId,
          productoId: prod.id,
          cooperativaId: input.cooperativaId,
          cantidad: item.cantidad,
          precioUnitario: prod.precio,
        });
      }

      const pedido: PedidoConItems = {
        id: pedidoId,
        cooperativaId: input.cooperativaId,
        compradorNombre: input.compradorNombre.trim(),
        compradorContacto: input.compradorContacto.trim(),
        estado: "pendiente",
        ...(input.observaciones !== undefined ? { observaciones: input.observaciones } : {}),
        createdAt: now,
        updatedAt: now,
        items: itemsCreados,
      };
      pedidos.set(pedidoId, pedido);
      return pedido;
    },

    async listar(filtro: FiltroPedidos): Promise<readonly Pedido[]> {
      return [...pedidos.values()].filter((p) => {
        if (filtro.cooperativaId !== undefined && p.cooperativaId !== filtro.cooperativaId) {
          return false;
        }
        if (filtro.estado !== undefined && p.estado !== filtro.estado) {
          return false;
        }
        return true;
      });
    },

    async obtenerPorId(id: number): Promise<PedidoConItems | null> {
      return pedidos.get(id) ?? null;
    },

    async actualizarEstado(id: number, nuevoEstado: EstadoPedido): Promise<Pedido | null> {
      const actual = pedidos.get(id);
      if (!actual) {
        return null;
      }

      if (nuevoEstado === "cancelado") {
        for (const item of actual.items) {
          const prod = productos.get(item.productoId);
          if (prod) {
            productos.set(prod.id, { ...prod, stock: prod.stock + item.cantidad });
          }
        }
      }

      const actualizado: PedidoConItems = {
        ...actual,
        estado: nuevoEstado,
        updatedAt: new Date(),
      };
      pedidos.set(id, actualizado);
      return actualizado;
    },
  };

  return { productosRepo, pedidosRepo, productos };
}

describe("Pedidos API — Manos de la Quebrada", () => {
  it("crea un pedido válido de una sola cooperativa, descuenta stock e inicia en 'pendiente'", async () => {
    const { productosRepo, pedidosRepo, productos } = crearRepositoriosEnMemoria();
    const app = createApp({ productosRepo, pedidosRepo });

    const res = await app.ejecutarHandler(app.pedidosRoutes.crear, {
      params: {},
      query: {},
      body: {
        cooperativaId: 1,
        compradorNombre: "Lucía Quispe",
        compradorContacto: "+54 9 388 555-0192",
        items: [
          { productoId: 10, cantidad: 2 },
          { productoId: 11, cantidad: 1 },
        ],
      },
    });

    expect(res.status).toBe(201);
    const body = res.body as {
      estado: string;
      cooperativaId: number;
      total: number;
      items: Array<{ productoId: number; precioUnitario: number; cantidad: number }>;
    };
    expect(body.estado).toBe("pendiente");
    expect(body.cooperativaId).toBe(1);
    expect(body.total).toBe(98500);
    expect(body.items).toHaveLength(2);
    expect(productos.get(10)?.stock).toBe(3);
    expect(productos.get(11)?.stock).toBe(1);
  });

  it("rechaza con 400 si el pedido mezcla productos de distintas cooperativas", async () => {
    const { productosRepo, pedidosRepo, productos } = crearRepositoriosEnMemoria();
    const app = createApp({ productosRepo, pedidosRepo });

    const res = await app.ejecutarHandler(app.pedidosRoutes.crear, {
      params: {},
      query: {},
      body: {
        cooperativaId: 1,
        compradorNombre: "Lucía Quispe",
        compradorContacto: "+54 9 388 555-0192",
        items: [
          { productoId: 10, cantidad: 1 },
          { productoId: 20, cantidad: 1 },
        ],
      },
    });

    expect(res.status).toBe(400);
    expect((res.body as { error: { code: string } }).error.code).toBe("PRODUCTO_DE_OTRA_COOPERATIVA");
    expect(productos.get(10)?.stock).toBe(5);
    expect(productos.get(20)?.stock).toBe(4);
  });

  it("rechaza con 404 si algún producto no existe", async () => {
    const { productosRepo, pedidosRepo } = crearRepositoriosEnMemoria();
    const app = createApp({ productosRepo, pedidosRepo });

    const res = await app.ejecutarHandler(app.pedidosRoutes.crear, {
      params: {},
      query: {},
      body: {
        cooperativaId: 1,
        compradorNombre: "Lucía Quispe",
        compradorContacto: "+54 9 388 555-0192",
        items: [{ productoId: 999, cantidad: 1 }],
      },
    });

    expect(res.status).toBe(404);
    expect((res.body as { error: { code: string } }).error.code).toBe("PRODUCTO_NO_ENCONTRADO");
  });

  it("rechaza con 400 si algún ítem tiene cantidad <= 0", async () => {
    const { productosRepo, pedidosRepo } = crearRepositoriosEnMemoria();
    const app = createApp({ productosRepo, pedidosRepo });

    const res = await app.ejecutarHandler(app.pedidosRoutes.crear, {
      params: {},
      query: {},
      body: {
        cooperativaId: 1,
        compradorNombre: "Lucía Quispe",
        compradorContacto: "+54 9 388 555-0192",
        items: [{ productoId: 10, cantidad: 0 }],
      },
    });

    expect(res.status).toBe(400);
    expect((res.body as { error: { code: string } }).error.code).toBe("DATOS_INVALIDOS");
  });

  it("rechaza con 409 si supera el stock y no descuenta stock a medias", async () => {
    const { productosRepo, pedidosRepo, productos } = crearRepositoriosEnMemoria();
    const app = createApp({ productosRepo, pedidosRepo });

    const res = await app.ejecutarHandler(app.pedidosRoutes.crear, {
      params: {},
      query: {},
      body: {
        cooperativaId: 1,
        compradorNombre: "Lucía Quispe",
        compradorContacto: "+54 9 388 555-0192",
        items: [
          { productoId: 10, cantidad: 2 }, // sí tiene stock (5)
          { productoId: 11, cantidad: 5 }, // supera stock (2)
        ],
      },
    });

    expect(res.status).toBe(409);
    expect((res.body as { error: { code: string } }).error.code).toBe("STOCK_INSUFICIENTE");
    expect(productos.get(10)?.stock).toBe(5);
    expect(productos.get(11)?.stock).toBe(2);
  });

  it("actualiza el estado de preparación del pedido y rechaza transiciones inválidas", async () => {
    const { productosRepo, pedidosRepo, productos } = crearRepositoriosEnMemoria();
    const app = createApp({ productosRepo, pedidosRepo });

    const creado = await app.ejecutarHandler(app.pedidosRoutes.crear, {
      params: {},
      query: {},
      body: {
        cooperativaId: 1,
        compradorNombre: "Lucía Quispe",
        compradorContacto: "+54 9 388 555-0192",
        items: [{ productoId: 10, cantidad: 1 }],
      },
    });
    const pedidoId = String((creado.body as { id: number }).id);

    const enPrep = await app.ejecutarHandler(app.pedidosRoutes.cambiarEstado, {
      params: { id: pedidoId },
      query: {},
      body: { estado: "en_preparacion" },
    });
    expect(enPrep.status).toBe(200);
    expect((enPrep.body as { estado: string }).estado).toBe("en_preparacion");

    const saltoInvalido = await app.ejecutarHandler(app.pedidosRoutes.cambiarEstado, {
      params: { id: pedidoId },
      query: {},
      body: { estado: "entregado" },
    });
    expect(saltoInvalido.status).toBe(409);
    expect((saltoInvalido.body as { error: { code: string } }).error.code).toBe("TRANSICION_INVALIDA");

    const cancelado = await app.ejecutarHandler(app.pedidosRoutes.cambiarEstado, {
      params: { id: pedidoId },
      query: {},
      body: { estado: "cancelado" },
    });
    expect(cancelado.status).toBe(200);
    expect((cancelado.body as { estado: string }).estado).toBe("cancelado");
    expect(productos.get(10)?.stock).toBe(5);
  });
});
