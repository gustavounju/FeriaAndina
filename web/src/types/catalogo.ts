export interface ProductoCatalogo {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
  activo: boolean;
}

export interface RespuestaCatalogo {
  cooperativaId: number;
  pagina: number;
  limite: number;
  productos: ProductoCatalogo[];
}

export type EstadoCargaCatalogo = "inactivo" | "cargando" | "listo" | "error";

export interface CatalogoState {
  productos: ProductoCatalogo[];
  estado: EstadoCargaCatalogo;
  error: string | null;
}
