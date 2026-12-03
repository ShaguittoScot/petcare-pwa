---
tags: [gestion, roadmap, riesgos, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Roadmap

## Fases del proyecto (alineado a [[ADR-004-Alcance-MVP]])

| Fase              | Alcance principal                                                                                                                                                         | Estado                         |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------- |
| **Fase 0**        | Auditoría del entorno (`0.1`) y diseño de arquitectura técnica (`0.2`).                                                                                                   | ✅ Completada                  |
| **Fase 1**        | Base frontend Angular 21, Tailwind 4 + CDK 21, calidad (ESLint/Prettier/Vitest) y documentación Obsidian.                                                                 | ✅ Completada                  |
| **Etapa 6A y 6B** | Inicialización de Git (`main`) y reorganización frontend a los **4 módulos del MVP + vista Inicio** con rutas en español.                                                 | ✅ Completada                  |
| **Fase 7**        | Integración base de Firebase (`@angular/fire`, `firebase`), `firebase.credentials.ts` protegido, `AuthService`, `FirestoreBaseService`, reglas, índices y Emulator Suite. | ✅ Completada                  |
| **Fase 8**        | Módulo **Mis mascotas** (`features/pets/`, `PetService`, `Pet` model, formularios reactivos, archivado/eliminación y pruebas de reglas en Emulator Suite).                | ✅ Completada                  |
| **Fase 9**        | Módulo **Cuenta y autenticación** (`AuthService`, `UserProfileService`, `authGuard`, `publicOnlyGuard`, login/registro/recuperación/perfil y reglas `users/{uid}`).       | ✅ Completada                  |
| **Fase 10**       | Módulo **Salud** (`HealthService`, modelos de vacunas/tratamientos/consultas, integración en detalle de mascota, limpieza en cascada y reglas en Emulator Suite).         | ✅ Completada                  |
| **Fase 11**       | Módulo **Recordatorios** (`RemindersService` híbrido sin duplicación de Salud, `RemindersPageComponent`, filtros Próximos/Pendientes/Completados y reglas `reminders`).   | ✅ Completada                  |
| **Fase 12**       | Vista resumen **Inicio** (`HomePageComponent` conectada a `PetService`, `HealthService` y `RemindersService` con datos reales y accesos rápidos).                         | ✅ Completada                  |
| **Fase 13+**      | Fotografías de mascotas (Firebase Storage) y soporte PWA (`@angular/pwa`).                                                                                                | ⏳ Pendiente `[Por confirmar]` |
| **Fase 3**        | Implementación funcional del MVP: Autenticación y cuenta, Mis mascotas, Salud, Recordatorios e Inicio (resumen).                                                          | ⏳ Pendiente `[Por confirmar]` |
| **Post-MVP**      | Alimentación, rutinas, seguimiento de peso, multiusuario/compartición familiar y notificaciones push.                                                                     | ⏳ Aplazada                    |

## Pendientes y riesgos confirmados

1. **Credenciales reales de Firebase:** Configuradas localmente en `src/environments/firebase.credentials.ts` (excluido de Git). Pendiente desplegar `firestore.rules` actualizado tras autorización explícita.
2. **Firebase Storage no habilitado en Spark:** Las fotografías de mascotas quedan pendientes para una etapa posterior.
3. **Componentes PWA faltantes:** Aún no están instalados ni configurados `@angular/service-worker`, `@angular/pwa`, `manifest.webmanifest`, `ngsw-config.json` ni los iconos PWA en `assets/icons/`.
4. **Inspección visual en navegador pendiente:** En las auditorías previas Chrome DevTools no estaba conectado (`DevToolsActivePort` ausente), por lo que la verificación visual directa en navegador queda pendiente de revisión manual con `npm start`.
5. **Riesgos arquitectónicos heredados de Fase 0.2** (a validar al implementar Firebase/PWA):
   - Bloqueo de `signInWithPopup` en iOS PWA _standalone_ (mitigación diseñada: Email/Password + `signInWithRedirect` vía `/__/auth`).
   - Imposibilidad de subir archivos a Firebase Storage sin conexión (mitigación diseñada: bloqueo en UI cuando `isOnline() === false`).
   - Límites de cuota del Spark Plan (mitigación diseñada: compresión en cliente, límite de 5 MB y App Check).
