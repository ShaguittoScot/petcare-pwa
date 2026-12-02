---
tags: [calidad, pruebas, vitest, accesibilidad]
estado: vigente
actualizado: 2026-12-02
---

# Estrategia de Pruebas

## Stack de pruebas configurado

- **Runner:** **Vitest** (`4.1.12`) integrado mediante `@angular/build:unit-test` en [angular.json](../../angular.json).
- **Entorno DOM:** `jsdom` (`28.1.0`), configurado en [tsconfig.spec.json](../../tsconfig.spec.json) con `"types": ["vitest/globals"]`.
- **Cobertura:** `@vitest/coverage-v8` (`4.1.12`) con reportes `text`, `text-summary` y `html` (salida en `coverage/petcare/`).

## Configuración y umbrales de cobertura

Definidos en `projects.petcare.architect.test.options` dentro de [angular.json](../../angular.json):

- **Inclusión:** `src/app/**/*.ts`.
- **Exclusiones justificadas:**
  - `src/app/**/*.spec.ts` (archivos de pruebas).
  - `src/app/app.config.ts` (manifiesto declarativo de arranque usado por `bootstrapApplication` en `main.ts`, sin lógica condicional).
  - `src/app/shared/components/index.ts` (archivo _barrel_ de reexportación sin lógica).
- **Umbrales mínimos:**
  - Líneas: **70 %**
  - Sentencias: **70 %**
  - Funciones: **70 %**
  - Ramas: **60 %**

## Alcance por tipo de prueba

1. **Servicios (`core/`):** Validación de señales (`LocaleService`) y futuros servicios de dominio / utilidades puras.
2. **Componentes standalone (`shared/`, `layout/`):** Inputs con `setInput()`, ramas condicionales, iconos SVG de `@lucide/angular` e integración real con `@angular/cdk/dialog` (`Dialog.open`, confirmación, cancelación y cierre con `Escape`).
3. **Router y navegación:** Navegación real con `RouterTestingHarness` y `withComponentInputBinding()`, lazy loading de features, redirección raíz `''` → `/dashboard`, binding de `:petId`, ruta 404 (`**`) y cambio real de `routerLinkActive` en `AppShellComponent`.
4. **Accesibilidad automatizada:** Verificación en pruebas de roles (`alertdialog`, `status`), atributos ARIA (`aria-modal`, `aria-labelledby`, `aria-describedby`, `aria-live`, `aria-label` en landmarks `<aside>` y `<nav>`), `type="button"` y enlaces con nombre accesible.
5. **Pendiente para fases posteriores:**
   - Pruebas de formularios reactivos cuando se implementen vistas de captura.
   - Pruebas de integración contra **Firebase Local Emulator Suite** (Rules de Firestore/Storage y Auth) en la fase de integración backend.

Ver los resultados ejecutados en [[Resultados-de-Validacion]].
