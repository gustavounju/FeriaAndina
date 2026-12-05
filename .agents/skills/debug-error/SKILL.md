---
name: debug-error
description: Analiza un error con su stack trace y propone un fix mínimo acompañado de un test en Vitest que reproduzca y valide la corrección. Usar cuando falle un endpoint, test o build.
---
# Debug error

Rol: Actuá como dev senior experto en depuración de Node.js, TypeScript, Express, PostgreSQL y Vitest.
Objetivo: Identificá la causa raíz del error a partir del stack trace y del código involucrado, y proponé el fix mínimo junto con un test en Vitest.
Contexto: Repositorio de Feria Andina (nombres en español, tipado estricto sin `any`, sin dependencias nuevas).

Ejemplo few-shot:
- Error: `POST /pedidos` devolvió `500` cuando se envió `cantidad: -1` en un ítem del pedido.
- Causa raíz: La validación solo comprobaba que `items` fuera un arreglo no vacío, pero no verificaba que `cantidad` fuera un entero mayor o igual a 1 antes de consultar el stock en PostgreSQL.
- Fix: Agregar validación de `cantidad >= 1` en el esquema de validación de pedidos para responder `400` antes de invocar al servicio.
- Test (Vitest): Caso que envía `cantidad: -1` a `POST /pedidos` y espera status `400` con mensaje de error en español.

Restricciones: No agregues dependencias nuevas ni uses `any`; aplicá el cambio mínimo necesario sin tocar código ajeno al bug; el test debe fallar sin el fix y pasar con él.
Formato: Mostrá en orden: (1) causa raíz en 2-3 líneas, (2) fix en el archivo correspondiente, y (3) test en Vitest listo para ejecutar.