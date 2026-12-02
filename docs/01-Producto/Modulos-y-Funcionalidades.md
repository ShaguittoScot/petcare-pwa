---
tags: [producto, modulos, estado, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Módulos y Funcionalidades

**Leyenda de estados:** ✅ Implementado · 🧩 Placeholder · ⏳ Pendiente

## Infraestructura base (Fase 1)

| Capacidad                                                  | Estado | Descripción verificada en el repositorio                                                                                       |
| :--------------------------------------------------------- | :----: | :----------------------------------------------------------------------------------------------------------------------------- |
| **App Shell y navegación responsiva**                      |   ✅   | `AppShellComponent`, `SideNavComponent`, `BottomNavComponent` y `PRIMARY_NAV_ITEMS`.                                           |
| **Componentes UI compartidos**                             |   ✅   | `StatusBadgeComponent`, `PageHeaderComponent`, `EmptyStateComponent`, `ConfirmDialogComponent` (CDK), `NotFoundPageComponent`. |
| **Base de internacionalización (`es`)**                    |   ✅   | `LocaleService` y diccionario tipado `PETCARE_ES_DICTIONARY` (`core/i18n/`).                                                   |
| **Página 404 (`**`)**                                      |   ✅   | `NotFoundPageComponent` dentro de `AppShellComponent` con retorno a `/dashboard`.                                              |
| **Firebase (Auth, Firestore, Storage, App Check)**         |   ⏳   | No integrado aún; planificado para fases posteriores.                                                                          |
| **Guards de autenticación**                                |   ⏳   | Omitidos intencionalmente hasta integrar Firebase Authentication.                                                              |
| **Soporte PWA (`@angular/pwa`, Service Worker, Manifest)** |   ⏳   | Pendiente de instalar y configurar tras la Fase 1.                                                                             |

## Alcance oficial del MVP (4 módulos + vista Inicio)

| Módulo MVP                               | Alcance funcional aprobado ([[ADR-004-Alcance-MVP]])                                      |                                                  Estado actual en código                                                   |
| :--------------------------------------- | :---------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------: |
| **1. Autenticación y cuenta**            | Registro, inicio y cierre de sesión, perfil básico del propietario.                       |                                 🧩 `features/auth/` y `features/settings/` (placeholders)                                  |
| **2. Mis mascotas**                      | Crear, consultar, editar, archivar y eliminar mascotas; información general y fotografía. |                                             🧩 `features/pets/` (placeholders)                                             |
| **3. Salud**                             | Vacunas, tratamientos/medicamentos e historial de consultas veterinarias.                 | 🧩 `features/vaccines/`, `treatments/`, `appointments/`, `medical-history/` (placeholders separados; pendiente consolidar) |
| **4. Recordatorios**                     | Recordatorios de vacunas, tratamientos y consultas (pendientes y completados).            |                                           🧩 `features/reminders/` (placeholder)                                           |
| **Inicio / Dashboard** _(vista resumen)_ | Resumen de mascotas, actividad de salud y próximos recordatorios.                         |                                           🧩 `features/dashboard/` (placeholder)                                           |

## Funcionalidades fuera del MVP (aplazadas)

| Funcionalidad                                     |           Estado actual            | Decisión ([[ADR-004-Alcance-MVP]])      |
| :------------------------------------------------ | :--------------------------------: | :-------------------------------------- |
| **Alimentación y horarios** (`features/feeding/`) | 🧩 Placeholder en código de Fase 1 | Fuera del MVP; aplazada a etapa futura. |
| **Rutinas y cuidados** (`features/routines/`)     | 🧩 Placeholder en código de Fase 1 | Fuera del MVP; aplazada a etapa futura. |
| **Seguimiento de peso** (`features/weight/`)      | 🧩 Placeholder en código de Fase 1 | Fuera del MVP; aplazada a etapa futura. |
| **Multiusuario y compartición familiar**          |           ⏳ No iniciado           | Fuera del MVP; aplazada a etapa futura. |
| **Notificaciones push (FCM)**                     |           ⏳ No iniciado           | Fuera del MVP; aplazada a etapa futura. |

Para el plan técnico de consolidación de las 12 _features_ actuales hacia esta estructura, ver [[Arquitectura-Frontend]].
