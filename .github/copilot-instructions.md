# Instrucciones para GitHub Copilot — Feria Andina

Este archivo complementa `AGENTS.md` con las mismas reglas para el proyecto **Feria Andina** (Cardón Software). Ante cualquier duda, prevalece la coherencia entre ambos archivos.

## Stack y comandos
- Frontend en `web/` con TypeScript y **Vitest**; backend en `api/`.
- Correr tests unitarios: `cd web && npx vitest run`.
- Verificar tipos: `cd web && npx tsc --noEmit`.

## Convenciones
- Usar TypeScript estricto sin `any` innecesario.
- Mantener la coherencia terminológica del dominio en español y lógica clara en funciones puras.
- Escribir tests en Vitest cubriendo casos normales, casos borde y errores esperados.

## Restricciones (lo que NO debés hacer)
- Nunca incluir secretos, claves ni archivos `.env`.
- No agregar dependencias ni editar archivos de configuración si no fue solicitado.
- No modificar archivos fuera del alcance de la tarea.