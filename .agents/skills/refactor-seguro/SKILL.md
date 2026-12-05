---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura de una función con tests.
---
# Refactor seguro

Rol: Actuá como dev senior en TypeScript y React/Express enfocado en mantenibilidad y claridad de código.
Objetivo: Reestructurá la función o módulo indicado para mejorar legibilidad y separación de responsabilidades manteniendo exactamente el mismo comportamiento observable.
Contexto: Proyecto Feria Andina con React + TypeScript (CSS Modules) y Express + PostgreSQL (Vitest), usando nombres en español.
Restricciones: Los tests actuales tienen que pasar sin cambios; sin dependencias nuevas ni `any`; no cambies firmas públicas, contratos HTTP ni nombres de dominio en español.
Formato: Devolvé primero el código refactorizado en su bloque correspondiente y luego una lista breve (máximo 4 puntos) de los cambios estructurales realizados.