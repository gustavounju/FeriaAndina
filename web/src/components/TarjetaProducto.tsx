import type { ProductoCatalogo } from "../types/catalogo.js";
import styles from "./TarjetaProducto.module.css";

export interface TarjetaProductoProps {
  producto: ProductoCatalogo;
}

function formatearPrecioPesos(precio: number): string {
  return `$${precio.toLocaleString("es-AR")}`;
}

export function TarjetaProducto({ producto }: TarjetaProductoProps) {
  const sinStock = producto.stock === 0;

  return (
    <article className={styles.tarjeta}>
      <h3 className={styles.nombre}>{producto.nombre}</h3>
      <p className={styles.precio}>{formatearPrecioPesos(producto.precio)}</p>
      <p className={sinStock ? styles.sinStock : styles.stock}>
        {sinStock ? "Sin stock" : `Stock: ${producto.stock}`}
      </p>
    </article>
  );
}
