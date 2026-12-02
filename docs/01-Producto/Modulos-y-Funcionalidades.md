---
tags: [producto, modulos, estado, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Módulos y Funcionalidades

**Leyenda de estados:** ✅ Implementado · 🧩 Placeholder · ⏳ Pendiente

## Infraestructura base

| Capacidad                                                  | Estado | Descripción verificada en el repositorio                                                                                                             |
| :--------------------------------------------------------- | :----: | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| **App Shell y navegación responsiva**                      |   ✅   | `AppShellComponent`, `SideNavComponent`, `BottomNavComponent` y `PRIMARY_NAV_ITEMS` (`/inicio`, `/mascotas`, `/salud`, `/recordatorios`, `/cuenta`). |
| **Componentes UI compartidos**                             |   ✅   | `StatusBadgeComponent`, `PageHeaderComponent`, `EmptyStateComponent`, `ConfirmDialogComponent` (CDK), `NotFoundPageComponent`.                       |
| **Base de internacionalización (`es`)**                    |   ✅   | `LocaleService` y diccionario tipado `PETCARE_ES_DICTIONARY` (`core/i18n/`).                                                                         |
| **Página 404 (`**`)**                                      |   ✅   | `NotFoundPageComponent` dentro de `AppShellComponent` con retorno a `/inicio`.                                                                       |
| **Firebase (Auth, Firestore, Storage, App Check)**         |   ⏳   | No integrado aún; planificado para la siguiente fase.                                                                                                |
| **Guards de autenticación**                                |   ⏳   | Omitidos intencionalmente hasta integrar Firebase Authentication.                                                                                    |
| **Soporte PWA (`@angular/pwa`, Service Worker, Manifest)** |   ⏳   | Pendiente de instalar y configurar tras la Fase 1.                                                                                                   |

## Alcance oficial del MVP (4 módulos + vista Inicio)

| Módulo MVP                               | Rutas principales                                                                                 | Alcance funcional aprobado ([[ADR-004-Alcance-MVP]])                                      | Estado actual en código  |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------- | :----------------------: |
| **1. Autenticación y cuenta**            | `/cuenta`, `/cuenta/acceso`, `/cuenta/registro`, `/cuenta/recuperar`                              | Registro, inicio y cierre de sesión, perfil básico del propietario.                       |  🧩 `features/account/`  |
| **2. Mis mascotas**                      | `/mascotas`, `/mascotas/nueva`, `/mascotas/:petId`, `/mascotas/:petId/editar`                     | Crear, consultar, editar, archivar y eliminar mascotas; información general y fotografía. |   🧩 `features/pets/`    |
| **3. Salud**                             | `/salud`, `/salud/vacunas`, `/salud/tratamientos`, `/salud/consultas`, `/mascotas/:petId/salud/*` | Vacunas, tratamientos/medicamentos e historial de consultas veterinarias.                 |  🧩 `features/health/`   |
| **4. Recordatorios**                     | `/recordatorios`                                                                                  | Recordatorios de vacunas, tratamientos y consultas (pendientes y completados).            | 🧩 `features/reminders/` |
| **Inicio / Dashboard** _(vista resumen)_ | `/inicio`                                                                                         | Resumen de mascotas, actividad de salud y próximos recordatorios.                         |   🧩 `features/home/`    |

## Funcionalidades fuera del MVP (aplazadas)

| Funcionalidad                                     |                 Estado actual                  | Decisión ([[ADR-004-Alcance-MVP]])      |
| :------------------------------------------------ | :--------------------------------------------: | :-------------------------------------- |
| **Alimentación y horarios** (`features/feeding/`) | 🧩 Archivos conservados fuera de rutas activas | Fuera del MVP; aplazada a etapa futura. |
| **Rutinas y cuidados** (`features/routines/`)     | 🧩 Archivos conservados fuera de rutas activas | Fuera del MVP; aplazada a etapa futura. |
| **Seguimiento de peso** (`features/weight/`)      | 🧩 Archivos conservados fuera de rutas activas | Fuera del MVP; aplazada a etapa futura. |
| **Multiusuario y compartición familiar**          |                 ⏳ No iniciado                 | Fuera del MVP; aplazada a etapa futura. |
| **Notificaciones push (FCM)**                     |                 ⏳ No iniciado                 | Fuera del MVP; aplazada a etapa futura. |

Ver el detalle técnico en [[Arquitectura-Frontend]] y [[Estructura-del-Proyecto]].
