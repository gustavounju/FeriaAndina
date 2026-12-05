import { configureStore } from "@reduxjs/toolkit";
import catalogoReducer from "./catalogoSlice.js";

export function crearStore() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
    },
  });
}

export const store = crearStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
