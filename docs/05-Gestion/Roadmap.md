---
tags: [gestion, roadmap, riesgos, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Roadmap

## Fases del proyecto (alineado a [[ADR-004-Alcance-MVP]])

| Fase                                 | Alcance principal                                                                                                                                        | Estado                         |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------- |
| **Fase 0**                           | Auditoría del entorno (`0.1`) y diseño de arquitectura técnica (`0.2`).                                                                                  | ✅ Completada                  |
| **Fase 1**                           | Base frontend Angular 21, Tailwind 4 + CDK 21, calidad (ESLint/Prettier/Vitest) y documentación Obsidian.                                                | ✅ Completada                  |
| **Reorganización MVP** _(propuesta)_ | Simplificar las 12 _features_ placeholder actuales a los **4 módulos del MVP + vista Inicio** y ajustar navegación/rutas (`[[Arquitectura-Frontend]]`).  | ⏳ Pendiente de autorización   |
| **Fase 2**                           | Integración de Firebase (Auth, Firestore, Storage, App Check), guards reales y soporte PWA (`@angular/pwa`, `manifest.webmanifest`, `ngsw-config.json`). | ⏳ Pendiente `[Por confirmar]` |
| **Fase 3**                           | Implementación funcional del MVP: Autenticación y cuenta, Mis mascotas, Salud, Recordatorios e Inicio (resumen).                                         | ⏳ Pendiente `[Por confirmar]` |
| **Post-MVP**                         | Alimentación, rutinas, seguimiento de peso, multiusuario/compartición familiar y notificaciones push.                                                    | ⏳ Aplazada                    |

## Pendientes y riesgos confirmados

1. **Firebase no integrado aún:** No existen todavía `@angular/fire`, `firebase`, `firebase.json`, `firestore.rules`, `storage.rules` ni `firestore.indexes.json` en el proyecto.
2. **Componentes PWA faltantes:** Aún no están instalados ni configurados `@angular/service-worker`, `@angular/pwa`, `manifest.webmanifest`, `ngsw-config.json` ni los iconos PWA en `assets/icons/`.
3. **Desalineación temporal entre código de Fase 1 y alcance MVP:** El código actual mantiene los 12 directorios _placeholder_ de Fase 1 hasta que se autorice la reorganización hacia los 4 módulos MVP.
4. **Repositorio Git sin inicializar:** La Fase 1 se ejecutó con `--skip-git`; se recomienda inicializar Git antes de continuar con cambios de código.
5. **Inspección visual en navegador pendiente:** En la auditoría de Etapa 3 y revisión de entrega, Chrome DevTools no estaba conectado (`DevToolsActivePort` ausente), por lo que la verificación visual directa en navegador queda pendiente de revisión manual con `npm start`.
6. **Riesgos arquitectónicos heredados de Fase 0.2** (a validar al implementar Firebase/PWA):
   - Bloqueo de `signInWithPopup` en iOS PWA _standalone_ (mitigación diseñada: Email/Password + `signInWithRedirect` vía `/__/auth`).
   - Imposibilidad de subir archivos a Firebase Storage sin conexión (mitigación diseñada: bloqueo en UI cuando `isOnline() === false`).
   - Límites de cuota del Spark Plan (mitigación diseñada: compresión en cliente, límite de 5 MB y App Check).
