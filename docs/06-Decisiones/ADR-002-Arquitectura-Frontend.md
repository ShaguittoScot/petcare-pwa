---
tags: [adr, decision, arquitectura]
estado: vigente
actualizado: 2026-12-02
---

# ADR-002: Arquitectura Frontend Standalone, Signals y Rutas Diferidas

- **Estado:** Aceptado
- **Fecha:** 2026-12-01

## Contexto

El [Diseño de Arquitectura Técnica (Fase 0.2)](../../PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md) definió 12 módulos funcionales para PetCare, con necesidad de arranque rápido, separación clara de responsabilidades, soporte inicial en español preparado para i18n y ausencia de autenticación simulada antes de integrar Firebase.

## Decisión

Estructurar el frontend con **100 % Standalone Components** (`ChangeDetectionStrategy.OnPush`), capas `core/`, `shared/`, `layout/` y `features/`, estado reactivo mediante **Angular Signals + RxJS** (sin NgRx), **enrutamiento diferido** (`loadComponent`/`loadChildren` con `withComponentInputBinding()`) incluyendo página `404` (`**`), `LocaleService` en español (`es`) y sin guards ficticios hasta la integración de Firebase Auth.

## Consecuencias

- Reducción de boilerplate al prescindir de `NgModule` y de librerías de estado globales como NgRx.
- Carga bajo demanda de cada feature mediante chunks lazy-loaded independientes.
- Ausencia de falsa sensación de seguridad al postergar los guards de ruta hasta tener autenticación real.
- `[Por confirmar]` Necesidad de refactorizar o ampliar el diccionario `LocaleService` si en fases futuras se adopta `@angular/localize` para múltiples idiomas en tiempo de compilación.

## Alternativas consideradas

- **Arquitectura basada en `NgModule`:** Descartada por mayor boilerplate y menor eficiencia de _tree-shaking_.
- **NgRx Store / NgRx SignalStore:** Descartado porque Cloud Firestore actuará como caché reactiva local en IndexedDB en fases posteriores, lo que duplicaría el estado en memoria.
- **Redirección silenciosa de `**` a `/dashboard`:** Descartada durante la auditoría de Etapa 3 a favor de `NotFoundPageComponent` (404) dentro del App Shell.
