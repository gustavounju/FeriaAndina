import { useEffect } from "react";
import { cargarCatalogo } from "../store/catalogoSlice.js";
import { useAppDispatch, useAppSelector } from "../store/hooks.js";
import { TarjetaProducto } from "./TarjetaProducto.js";

export interface CatalogoProps {
  cooperativaId: number;
  pagina?: number;
}

export function Catalogo({ cooperativaId, pagina = 1 }: CatalogoProps) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((state) => state.catalogo);

  useEffect(() => {
    void dispatch(cargarCatalogo({ cooperativaId, pagina }));
  }, [dispatch, cooperativaId, pagina]);

  if (estado === "cargando") {
    return <p role="status">Cargando productos...</p>;
  }

  if (estado === "error") {
    return <p role="alert">{error ?? "Error al cargar el catálogo"}</p>;
  }

  if (estado === "listo" && productos.length === 0) {
    return <p>No hay productos disponibles para esta cooperativa.</p>;
  }

  return (
    <section aria-label="Catálogo de productos">
      {productos.map((producto) => (
        <TarjetaProducto key={producto.id} producto={producto} />
      ))}
    </section>
  );
}
