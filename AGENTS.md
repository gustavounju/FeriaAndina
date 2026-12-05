# AGENTS.md — Feria Andina (Cardón Software)

## Stack del proyecto
- **Frontend (`web/`)**: TypeScript, React, Vite y **Vitest** para pruebas unitarias.
- **Backend (`api/`)**: Node.js / TypeScript (según la estructura vigente en `api/`).
- **Documentación**: Markdown en `docs/`.

## Comandos frecuentes
- Instalar dependencias: `npm install` (o `pnpm install` / `yarn` según el lockfile del repo).
- Ejecutar tests en `web/`: `cd web && npx vitest run` (o `npm test`).
- Compilar / verificar tipos en `web/`: `cd web && npx tsc --noEmit`.

## Convenciones de código
- Escribir código en TypeScript estricto (`strict: true`); evitar `any` salvo justificación explícita.
- Nombres en español para el dominio de negocio (`calcularTotal`, `Cantidad inválida`) y en inglés/camelCase para variables técnicas locales o helpers genéricos.
- Funciones puras y pequeñas cuando sea posible; validar entradas en los límites del dominio.
- Tests unitarios junto al módulo o en su carpeta correspondiente usando `describe`, `it` / `test` y `expect` de `vitest`.

## Qué NO debe hacer la IA
- **No** crear, modificar ni sugerir valores reales de archivos `.env` ni exponer tokens, claves o credenciales.
- **No** instalar dependencias nuevas ni modificar archivos de configuración global (`package.json`, `tsconfig.json`, workflows) sin pedirlo o explicarlo claramente.
- **No** tocar archivos fuera del alcance de la tarea solicitada (por ejemplo, no modificar `api/` si la tarea es solo en `web/`).
- **No** inventar rutas, endpoints o librerías que no existan en el proyecto.