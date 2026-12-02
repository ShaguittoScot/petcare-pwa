---
tags: [adr, decision, stack]
estado: vigente
actualizado: 2026-12-02
---

# ADR-001: Stack Tecnológico Base de PetCare

- **Estado:** Aceptado
- **Fecha:** 2026-12-01

## Contexto

La [Auditoría del Entorno (Fase 0.1)](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md) verificó que el equipo de desarrollo cuenta con Node.js `v22.14.0`, npm `10.9.2` y Java `22.0.1`. Se requería seleccionar un stack moderno, estable y compatible con el entorno existente para construir PetCare sobre Firebase Spark Plan en etapas posteriores.

## Decisión

Adoptar **Angular 21.x LTS** (`21.2.26`), **TypeScript 5.9** (`5.9.3`), **Tailwind CSS 4** (`4.3.5` vía `@tailwindcss/postcss`), **Angular CDK 21** (`21.2.14`), **`@lucide/angular`** (`1.85.0`) y **Vitest 4** (`4.1.12` + `@vitest/coverage-v8`).

## Consecuencias

- Compatibilidad directa con Node.js `v22.14.0` sin actualizar el runtime instalado.
- Bundle ligero con utilidades CSS purgadas y componentes modales accesibles mediante Angular CDK sin el peso completo de Angular Material.
- Iconografía SVG uniforme y libre de emojis o caracteres Unicode.
- Pruebas unitarias y cobertura V8 integradas nativamente en `@angular/build:unit-test`.

## Alternativas consideradas

- **Angular 22.x:** Descartado en Fase 0.1 por exigir Node.js `>=22.22.3` y tener `@angular/fire` v22 en fase RC.
- **Angular 20.x:** Descartado en Fase 0.1 por encontrarse finalizando su ciclo LTS (noviembre 2026).
- **Angular Material (M3):** Descartado en Fase 0.2 frente a Tailwind CSS + Angular CDK por mayor tamaño de bundle y menor flexibilidad visual _mobile-first_.
- **`lucide-angular`:** Descartado tras quedar marcado como _deprecated_ en npm a favor de `@lucide/angular`.
