import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type {
  CatalogoState,
  ProductoCatalogo,
  RespuestaCatalogo,
} from "../types/catalogo.js";

export interface CargarCatalogoParams {
  cooperativaId: number;
  pagina?: number;
}

const initialState: CatalogoState = {
  productos: [],
  estado: "inactivo",
  error: null,
};

export const cargarCatalogo = createAsyncThunk<
  ProductoCatalogo[],
  CargarCatalogoParams,
  { rejectValue: string }
>(
  "catalogo/cargarCatalogo",
  async ({ cooperativaId, pagina = 1 }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        cooperativaId: String(cooperativaId),
        pagina: String(pagina),
      });
      const respuesta = await fetch(`/productos?${params.toString()}`);

      if (!respuesta.ok) {
        let mensaje = "No se pudo cargar el catálogo";
        try {
          const cuerpoError = (await respuesta.json()) as { error?: unknown };
          if (typeof cuerpoError.error === "string" && cuerpoError.error.trim()) {
            mensaje = cuerpoError.error;
          }
        } catch {
          // Mantiene el mensaje genérico si la respuesta no es JSON válido.
        }
        return rejectWithValue(mensaje);
      }

      const datos = (await respuesta.json()) as RespuestaCatalogo;
      return datos.productos;
    } catch {
      return rejectWithValue("Error de conexión al cargar el catálogo");
    }
  },
);

export const catalogoSlice = createSlice({
  name: "catalogo",
  initialState,
  reducers: {
    limpiarCatalogo(state) {
      state.productos = [];
      state.estado = "inactivo";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = "cargando";
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = "listo";
        state.productos = action.payload;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = "error";
        state.error = action.payload ?? "No se pudo cargar el catálogo";
      });
  },
});

export const { limpiarCatalogo } = catalogoSlice.actions;
export default catalogoSlice.reducer;
