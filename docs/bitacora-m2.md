# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Antigravity IDE, usando el contexto de `AGENTS.md`, `docs/api-pedidos.md` y las skills en `.agents/skills/`, revisando cada paso antes de avanzar.

## Cadena de prompts
### Paso 1 · Modelo de datos
- Prompt: [Pegá acá el prompt exacto que usaste para el modelo de datos de cooperativas, productos y pedidos]
- Qué revisé: Que el modelo cubriera cooperativas, productos y pedidos con sus relaciones, descuento de stock al crear el pedido y sin tablas ni lógica de pagos o envíos fuera del MVP.
- Qué corregí y por qué: [Anotá qué ajustaste en el modelo, p. ej., verificar que el stock descuente al crear el pedido y mantener el alcance acotado al MVP]

### Paso 2 · Contrato de endpoints
- Prompt: [Pegá acá el prompt que usaste tomando como base el modelo aprobado del paso 1]
- Qué revisé: Que los endpoints para crear pedido, consultarlo y cambiar su estado coincidieran con las entidades del modelo y usaran códigos HTTP claros (`200`, `201`, `400`, `404`).
- Qué corregí y por qué: [Anotá qué ajustaste en rutas, body, respuestas o códigos de error]

### Paso 3 · Estructura en Express
- Prompt: [Pegá acá el prompt que usaste tomando modelo y contrato aprobados]
- Qué revisé: La organización de carpetas y responsabilidades dentro de `api/src/` (`routes`, `services`, `errors`, `contracts`, `repositories`, `types`, `db`) y la coherencia con `AGENTS.md`.
- Qué corregí y por qué: [Anotá qué ajustaste en la estructura, p. ej., mantener la lógica de negocio y validación separada de las rutas]

### Paso 4 · Validaciones y errores
- Prompt: [Pegá acá el prompt que usaste tomando los pasos 1 a 3 aprobados]
- Qué revisé: Que cada validación indicara qué se controla en cada endpoint y qué código HTTP devuelve ante datos inválidos, falta de stock o recursos inexistentes.
- Qué corregí y por qué: [Anotá qué ajustaste en los casos de error o códigos HTTP]

## Una decisión que tomó el equipo (y no la IA)
[Escribí aquí una decisión concreta tomada por el equipo, por ejemplo: limitar el MVP a pedidos de una sola cooperativa, descontar stock al crear el pedido y dejar pagos y envíos fuera de esta etapa.]

## Qué skill usaría más y por qué
`nuevo-endpoint` (o `debug-error`), porque [explicá en 1-2 líneas por qué te resulta más útil en el día a día del repo, por ejemplo apoyarse en `docs/api-pedidos.md` o validar bugs con tests antes de cerrar el cambio].