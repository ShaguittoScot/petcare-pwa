---
tags: [arquitectura, angular, frontend, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Arquitectura Frontend

Este documento describe **el porqué y el cómo** de la arquitectura implementada tras la reorganización hacia el alcance oficial del MVP ([[ADR-004-Alcance-MVP]]). Para consultar el árbol de carpetas y archivos, ver [[Estructura-del-Proyecto]].

## Documentos de referencia (Fase 0)

- [Auditoría del Entorno y Compatibilidad Tecnológica (Fase 0.1)](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md)
- [Diseño de Arquitectura Técnica (Fase 0.2)](../../PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md)

## Decisiones estructurales implementadas

1. **Angular 21 Standalone (sin `NgModule`):**
   - Arranque mediante `bootstrapApplication` en [main.ts](../../src/main.ts) y proveedores centralizados en [app.config.ts](../../src/app/app.config.ts).
   - Todos los componentes usan `ChangeDetectionStrategy.OnPush` y declaran sus dependencias en `imports`.
2. **Separación por capas:**
   - `core/`: infraestructura transversal e idioma (`LocaleService`, `PETCARE_ES_DICTIONARY`).
   - `shared/`: componentes visuales agnósticos al dominio (`StatusBadgeComponent`, `PageHeaderComponent`, `EmptyStateComponent`, `ConfirmDialogComponent`, `NotFoundPageComponent`).
   - `layout/`: estructura del App Shell (`AppShellComponent`, `SideNavComponent`, `BottomNavComponent`) alimentada por `PRIMARY_NAV_ITEMS` (`NavItem`).
   - `features/`: reorganizado en los **4 módulos del MVP** (`account/`, `pets/`, `health/`, `reminders/`) + vista resumen `home/`. Los directorios aplazados (`feeding/`, `routines/`, `weight/`) permanecen en disco sin rutas activas.
3. **Estado reactivo con Signals + RxJS:** Sin NgRx.
4. **Enrutamiento diferido y compatible ([app.routes.ts](../../src/app/app.routes.ts)):**
   - Rutas principales en español: `/inicio`, `/mascotas`, `/salud`, `/recordatorios` y `/cuenta`.
   - Rutas de acceso (`/cuenta/acceso`, `/cuenta/registro`, `/cuenta/recuperar`) fuera del App Shell; perfil (`/cuenta`), módulos MVP y `404` (`**`) dentro del App Shell.
   - Redirecciones compatibles desde rutas previas (`/dashboard`, `/pets`, `/appointments`, `/reminders`, `/settings`, `/auth/*`) hacia las rutas MVP vigentes.
   - Sin guards ficticios hasta integrar Firebase Authentication.
5. **Capa visual e iconografía:**
   - **Tailwind CSS 4** ([tokens.css](../../src/styles/tokens.css), [components.css](../../src/styles/components.css)) + **Angular CDK 21** + **`@lucide/angular`** (`LucideDynamicIcon`, sin emojis ni Unicode).

Ver decisiones registradas en [[ADR-001-Stack-Tecnologico]], [[ADR-002-Arquitectura-Frontend]] y [[ADR-004-Alcance-MVP]].
