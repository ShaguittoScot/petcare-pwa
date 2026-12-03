---
tags: [producto, modulos, estado, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Módulos y Funcionalidades

**Leyenda de estados:** ✅ Implementado · 🧩 Placeholder · ⏳ Pendiente

## Infraestructura base

| Capacidad                                                   | Estado | Descripción verificada en el repositorio                                                                                                                                     |
| :---------------------------------------------------------- | :----: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **App Shell y navegación responsiva**                       |   ✅   | `AppShellComponent`, `SideNavComponent`, `BottomNavComponent` y `PRIMARY_NAV_ITEMS` (`/inicio`, `/mascotas`, `/salud`, `/recordatorios`, `/cuenta`).                         |
| **Componentes UI compartidos**                              |   ✅   | `StatusBadgeComponent`, `PageHeaderComponent`, `EmptyStateComponent`, `ConfirmDialogComponent` (CDK), `NotFoundPageComponent`.                                               |
| **Base de internacionalización (`es`)**                     |   ✅   | `LocaleService` y diccionario tipado `PETCARE_ES_DICTIONARY` (`core/i18n/`).                                                                                                 |
| **Página 404 (`**`)**                                       |   ✅   | `NotFoundPageComponent` dentro de `AppShellComponent` con retorno a `/inicio`.                                                                                               |
| **Infraestructura Firebase (Auth + Firestore + Emulators)** |   ✅   | `@angular/fire` + `firebase` configurados con `AuthService`, `FirestoreBaseService`, `FirebaseStatusService`, `firestore.rules`, `firestore.indexes.json` y `firebase.json`. |
| **Credenciales reales de Firebase Console**                 |   ✅   | Configuradas manualmente por el usuario en `src/environments/firebase.credentials.ts` (ignorado en Git).                                                                     |
| **Firebase Storage (fotos de mascotas)**                    |   ⏳   | No habilitado en esta fase Spark; fotografías de mascotas pendientes.                                                                                                        |
| **Guards de autenticación**                                 |   ✅   | `authGuard` y `publicOnlyGuard` conectados en `app.routes.ts` esperando inicialización de `AuthService`.                                                                     |
| **Soporte PWA (`@angular/pwa`, Service Worker, Manifest)**  |   ⏳   | Pendiente de instalar y configurar tras la Fase 1.                                                                                                                           |

## Alcance oficial del MVP (4 módulos + vista Inicio)

| Módulo MVP                               | Rutas principales                                                                                 | Alcance funcional aprobado ([[ADR-004-Alcance-MVP]])                                              | Estado actual en código  |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------ | :----------------------: |
| **1. Autenticación y cuenta**            | `/cuenta`, `/cuenta/acceso`, `/cuenta/registro`, `/cuenta/recuperar`                              | Registro, inicio y cierre de sesión, recuperación de contraseña y perfil básico del propietario.  |  ✅ `features/account/`  |
| **2. Mis mascotas**                      | `/mascotas`, `/mascotas/nueva`, `/mascotas/:petId`, `/mascotas/:petId/editar`                     | Crear, consultar, editar, archivar y eliminar mascotas; información general _(fotos pendientes)_. |   ✅ `features/pets/`    |
| **3. Salud**                             | `/salud`, `/salud/vacunas`, `/salud/tratamientos`, `/salud/consultas`, `/mascotas/:petId/salud/*` | Vacunas, tratamientos/medicamentos e historial de consultas veterinarias por mascota.             |  ✅ `features/health/`   |
| **4. Recordatorios**                     | `/recordatorios`                                                                                  | Próximos, pendientes y completados de vacunas, tratamientos y consultas sin duplicar Salud.       | ✅ `features/reminders/` |
| **Inicio / Dashboard** _(vista resumen)_ | `/inicio`                                                                                         | Resumen de mascotas activas, recordatorios próximos/vencidos, tratamientos y actividad de salud.  |   ✅ `features/home/`    |

## Funcionalidades fuera del MVP (aplazadas)

| Funcionalidad                                     |                 Estado actual                  | Decisión ([[ADR-004-Alcance-MVP]])      |
| :------------------------------------------------ | :--------------------------------------------: | :-------------------------------------- |
| **Alimentación y horarios** (`features/feeding/`) | 🧩 Archivos conservados fuera de rutas activas | Fuera del MVP; aplazada a etapa futura. |
| **Rutinas y cuidados** (`features/routines/`)     | 🧩 Archivos conservados fuera de rutas activas | Fuera del MVP; aplazada a etapa futura. |
| **Seguimiento de peso** (`features/weight/`)      | 🧩 Archivos conservados fuera de rutas activas | Fuera del MVP; aplazada a etapa futura. |
| **Multiusuario y compartición familiar**          |                 ⏳ No iniciado                 | Fuera del MVP; aplazada a etapa futura. |
| **Notificaciones push (FCM)**                     |                 ⏳ No iniciado                 | Fuera del MVP; aplazada a etapa futura. |

Ver el detalle técnico en [[Arquitectura-Frontend]] y [[Estructura-del-Proyecto]].
