---
tags: [arquitectura, angular, frontend, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Arquitectura Frontend

Este documento describe **el porqué y el cómo** de la arquitectura implementada en la Fase 1 y la propuesta de simplificación para el alcance oficial del MVP ([[ADR-004-Alcance-MVP]]). Para el árbol real y la estructura objetivo en disco, ver [[Estructura-del-Proyecto]].

## Documentos de referencia (Fase 0)

- [Auditoría del Entorno y Compatibilidad Tecnológica (Fase 0.1)](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md)
- [Diseño de Arquitectura Técnica (Fase 0.2)](../../PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md)

## Decisiones estructurales implementadas (Fase 1)

1. **Angular 21 Standalone (sin `NgModule`):**
   - Arranque mediante `bootstrapApplication` en [main.ts](../../src/main.ts) y proveedores centralizados en [app.config.ts](../../src/app/app.config.ts).
   - Todos los componentes usan `ChangeDetectionStrategy.OnPush` y declaran sus dependencias en `imports`.
2. **Separación por capas:**
   - `core/`: infraestructura transversal e idioma (`LocaleService`, `PETCARE_ES_DICTIONARY`).
   - `shared/`: componentes visuales agnósticos al dominio (`StatusBadgeComponent`, `PageHeaderComponent`, `EmptyStateComponent`, `ConfirmDialogComponent`, `NotFoundPageComponent`).
   - `layout/`: estructura del App Shell (`AppShellComponent`, `SideNavComponent`, `BottomNavComponent`) alimentada por `PRIMARY_NAV_ITEMS` (`NavItem`).
   - `features/`: actualmente contiene 12 directorios _placeholder_ generados en Fase 1.
3. **Estado reactivo con Signals + RxJS:** Sin NgRx.
4. **Enrutamiento diferido (`loadComponent` / `loadChildren`):**
   - Configurado en [app.routes.ts](../../src/app/app.routes.ts) con `withComponentInputBinding()`, `/auth/*` fuera del App Shell, rutas principales y `404` (`**`) dentro del App Shell, y sin guards ficticios.
5. **Capa visual e iconografía:**
   - **Tailwind CSS 4** ([tokens.css](../../src/styles/tokens.css), [components.css](../../src/styles/components.css)) + **Angular CDK 21** + **`@lucide/angular`** (`LucideDynamicIcon`, sin emojis ni Unicode).

## Reorganización propuesta para el MVP (pendiente de autorización en código)

Conforme a [[ADR-004-Alcance-MVP]], se propone simplificar las **12 features actuales** hacia **4 módulos principales + vista resumen de Inicio**:

| Feature actual (Fase 1)                                                                             | Destino propuesto en MVP                                                           | Justificación                                                                                                                                 |
| :-------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `features/auth/` + `features/settings/`                                                             | **1. Autenticación y cuenta** (`features/account/` o `features/auth/` + `/cuenta`) | Unifica registro, login, cierre de sesión y perfil básico del propietario.                                                                    |
| `features/pets/`                                                                                    | **2. Mis mascotas** (`features/pets/`)                                             | Conserva CRUD completo (crear, consultar, editar, archivar, eliminar), ficha general y fotografía.                                            |
| `features/vaccines/`, `features/treatments/`, `features/appointments/`, `features/medical-history/` | **3. Salud** (`features/health/`)                                                  | Consolida vacunas, tratamientos/medicamentos e historial de consultas veterinarias bajo un solo módulo clínico (global y por mascota).        |
| `features/reminders/`                                                                               | **4. Recordatorios** (`features/reminders/`)                                       | Gestiona recordatorios de vacunas, tratamientos y consultas (pendientes y completados).                                                       |
| `features/dashboard/`                                                                               | **Inicio / Dashboard** (`layout/` o `features/home/`)                              | Pasa a ser la **vista resumen** del App Shell (resumen de mascotas, actividad de salud y próximos recordatorios), no un módulo independiente. |
| `features/feeding/`, `features/routines/`, `features/weight/`                                       | **Fuera del MVP**                                                                  | Se retiran de rutas y código activo cuando se autorice la limpieza, conservando su diseño en Fase 0.2 para etapas futuras.                    |

### Navegación simplificada propuesta para el App Shell

Con esta estructura, la navegación principal (`PRIMARY_NAV_ITEMS`) se alinea a 4–5 destinos directos sin rutas huérfanas:

1. **Inicio** (`/inicio` o `/dashboard`) — Vista resumen.
2. **Mascotas** (`/pets`) — Módulo _Mis mascotas_.
3. **Salud** (`/salud` o `/pets/:petId/salud`) — Módulo _Salud_.
4. **Recordatorios** (`/reminders`) — Módulo _Recordatorios_.
5. **Cuenta** (`/cuenta`) — Perfil básico del propietario y cierre de sesión dentro de _Autenticación y cuenta_.

Ver decisiones registradas en [[ADR-001-Stack-Tecnologico]], [[ADR-002-Arquitectura-Frontend]] y [[ADR-004-Alcance-MVP]].
