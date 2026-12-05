# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
- Asistente de código con IA en entorno de desarrollo sobre `FeriAndina` (Windows 10, TypeScript estricto, Vitest).

## Decisiones sobre el código de la IA
### 1. Consulta SQL parametrizada y selección acotada de columnas en `pgProductosRepository.ts`
- Decisión: 🟢 aceptar
- Por qué: evita inyección SQL usando `$1`, `$2`, `$3` y trae solo las columnas necesarias (`id`, `cooperativa_id`, `nombre`, `precio`, `stock`, `activo`).
- Qué cambié: verifiqué que no quedara concatenación de strings ni `SELECT *` y mantuve el mapeo tipado hacia `ProductoCatalogo`.

### 2. Validación de `cooperativaId` y `pagina` con respuesta `400` en `productosCatalogoRouter.ts`
- Decisión: 🟡 ajustar
- Por qué: un `cooperativaId` faltante, no numérico o menor/igual a 0, o una `pagina` inválida, debe devolver `400` con `{ error }` sin exponer errores internos de PostgreSQL ni devolver `500`.
- Qué cambié: ajusté la validación estricta de enteros positivos y el formato de respuesta `{ error: "..." }` antes de invocar al servicio.

### 3. Clave estable y estado asíncrono en `Catalogo.tsx` y `catalogoSlice.ts`
- Decisión: 🟡 ajustar
- Por qué: usar el índice del array como `key` rompe la identidad al reordenar o paginar, y los estados `cargando`, `listo` y `error` con `createAsyncThunk` evitan `any` y duplicar estado en `useState`.
- Qué cambié: confirmé `key={producto.id}`, tipado estricto en `catalogoSlice.ts` y renderizado explícito de `"Sin stock"` cuando `stock === 0` en `TarjetaProducto.tsx`.

## Prueba de los tests
- Rompí temporalmente la condición `producto.stock === 0 ? "Sin stock" : ...` en `TarjetaProducto.tsx` (haciendo que muestre siempre el stock numérico) y corrí los tests: falló el test de `@testing-library/react` que verifica `"Sin stock"`, confirmando que el test detecta regresiones en esa regla. Luego restauré el código original y volví a ejecutar los tests.

## Lo que sumaría al AGENTS.md
- Exigir que todo endpoint nuevo valide parámetros de entrada devolviendo `400` con `{ error }` antes de consultar la base, y prohibir `key={index}` en listas dinámicas.