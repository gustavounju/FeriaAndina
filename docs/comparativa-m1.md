# Comparativa M1

## Herramientas usadas
- **Herramienta A:** Antigravity IDE (primer modelo/ejecución) — rama `feat/m1-...`
- **Herramienta B:** Antigravity IDE con Claude Opus — rama `feat/m1-claude-opus`

## Comparación

| Criterio | Herramienta A | Herramienta B (Claude Opus) |
|---|---|---|
| Tiempo hasta una versión aceptable | [Ej. ~5 min] | [Ej. ~4 min] |
| Correcciones necesarias | [Ej. Ajuste de redondeo / tipado] | [Ej. Ajuste de caso borde / mensaje] |
| Tests (¿pasan? ¿cubren casos borde?) | [Ej. Pasan; cubren los 3 pedidos] | [Ej. Pasan; cubren los 3 pedidos + ...] |
| Fidelidad a AGENTS.md | [Ej. Respetó reglas y alcance en `web/`] | [Ej. Respetó reglas y alcance en `web/`] |

### Evidencia de ejecución
Pegá acá el output real de `npx vitest run` (y/o captura o fragmento del `git diff`) de cada rama.

## Qué acepté, qué corregí y por qué
- **Qué acepté:** [Lo que funcionó bien de entrada en cada corrida.]
- **Qué corregí y por qué:** [Qué cambiaste vos o pediste ajustar y por qué motivo técnico o de consigna.]

## Un caso borde que el prompt no contemplaba
- [Por ejemplo: qué ocurre si `descuento` viene `< 0` o `> 1`, si `precio` es negativo o `0`, si `cantidad` es decimal/fraccionaria o si el redondeo de punto flotante afecta decimales como `.005`.]

## Para qué tarea usaría cada herramienta
- **Herramienta A:** [Cuándo conviene usar esta opción.]
- **Herramienta B (Claude Opus):** [Cuándo conviene usar esta opción.]

## Reflexión
- **¿Qué regla de tu `AGENTS.md` cambió más la respuesta de la IA?** [Tu respuesta.]
- **¿En qué momento sentiste que la herramienta "tomaba decisiones" por vos?** [Tu respuesta.]
- **¿Qué harías distinto si la tarea fuera diez veces más grande?** [Tu respuesta.]