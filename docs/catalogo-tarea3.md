# Tarea 3 — Catálogo de Productos (`GET /productos` y Frontend Redux Toolkit)

## 1. Backend — Endpoint `GET /productos`

- **Implementación:** [productosCatalogoRouter.ts](../api/src/routes/productosCatalogoRouter.ts), [productosService.ts](../api/src/services/productosService.ts) y [pgProductosRepository.ts](../api/src/repositories/pgProductosRepository.ts).
- **Tests HTTP (`supertest`):** [productos.test.ts](../api/tests/productos.test.ts).

### Parámetros de consulta (`query`)
| Parámetro | Obligatorio | Tipo / Regla | Default |
|---|---|---|---|
| `cooperativaId` | Sí | Entero positivo (`>= 1`) | — |
| `pagina` | No | Entero positivo (`>= 1`) | `1` |

- **Tamaño fijo de página:** `20` productos (`TAMANO_PAGINA_CATALOGO = 20`, `offset = (pagina - 1) * 20`).

### Columnas seleccionadas y consulta parametrizada
La consulta PostgreSQL utiliza parámetros posicionales (`$1`, `$2`, `$3`) y selecciona únicamente las columnas necesarias para el catálogo:

```sql
SELECT id, cooperativa_id, nombre, precio, stock, activo
FROM productos
WHERE cooperativa_id = $1 AND activo = TRUE
ORDER BY id
LIMIT $2 OFFSET $3
```

### Respuestas
- **`200 OK`:**
  ```json
  {
    "cooperativaId": 1,
    "pagina": 1,
    "limite": 20,
    "productos": [
      {
        "id": 10,
        "cooperativaId": 1,
        "nombre": "Poncho de llama tejido en telar",
        "precio": 45000,
        "stock": 4,
        "activo": true
      }
    ]
  }
  ```
- **`400 Bad Request`:** cuando falta `cooperativaId`, o `cooperativaId` / `pagina` no son enteros positivos. Devuelve `{ "error": "..." }` sin exponer detalles internos ni devolver `500` por parseo inválido.

---

## 2. Frontend (`web/`) — Catálogo con Redux Toolkit y CSS Modules

### Estado global (`Redux Toolkit`)
- **Tipos:** [catalogo.ts](../web/src/types/catalogo.ts) (`ProductoCatalogo`, `RespuestaCatalogo`, `EstadoCargaCatalogo`, `CatalogoState`).
- **Slice y thunk:** [catalogoSlice.ts](../web/src/store/catalogoSlice.ts) define `cargarCatalogo` con `createAsyncThunk` contra `GET /productos?cooperativaId=...&pagina=...`, manejando los estados `"inactivo" | "cargando" | "listo" | "error"`.
- **Store y hooks tipados:** [store.ts](../web/src/store/store.ts) (`crearStore`, `store`, `RootState`, `AppDispatch`) y [hooks.ts](../web/src/store/hooks.ts) (`useAppDispatch`, `useAppSelector`).

### Componentes y estilos
- **`Catalogo`:** [Catalogo.tsx](../web/src/components/Catalogo.tsx). Despacha `cargarCatalogo({ cooperativaId, pagina })` al montar o al cambiar `cooperativaId` / `pagina`, muestra estados de carga (`role="status"`) o error (`role="alert"`), y renderiza `<TarjetaProducto key={producto.id} producto={producto} />`.
- **`TarjetaProducto`:** [TarjetaProducto.tsx](../web/src/components/TarjetaProducto.tsx) con estilos en [TarjetaProducto.module.css](../web/src/components/TarjetaProducto.module.css). Muestra nombre, precio en pesos (`$`) y stock; cuando `producto.stock === 0`, muestra exactamente `"Sin stock"`.
- **Tests (`Testing Library`):** [TarjetaProducto.test.tsx](../web/src/components/TarjetaProducto.test.tsx) valida el renderizado por rol y texto, incluyendo el caso `stock === 0` (`"Sin stock"`).
