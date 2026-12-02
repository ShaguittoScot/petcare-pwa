---
tags: [gestion, historial, avances]
estado: vigente
actualizado: 2026-12-02
---

# Historial de Avances

Bitácora cronológica de hitos comprobables del proyecto.

| Fecha                       | Fase / Etapa                      | Hito verificado                                                                                                                                                                                                                                                       |
| :-------------------------- | :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **2026-12-01**              | **Fase 0.1**                      | Auditoría de entorno local (Windows 11, Node `v22.14.0`, npm `10.9.2`, Git `2.45.2`, Java `22.0.1`) y matriz de compatibilidad documentada en [Auditoría del Entorno](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md).                                                     |
| **2026-12-01**              | **Fase 0.2**                      | Diseño de arquitectura técnica, modelo de datos Firestore, Security Rules (`collectionGroup`) y estrategia offline documentados en [Arquitectura Técnica](../../PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md).                                                            |
| **2026-12-01**              | **Fase 1 · Etapa 1**              | Inicialización de Angular `21.2.31` standalone en la raíz del proyecto, configuración de TypeScript estricto y archivos `environments/`.                                                                                                                              |
| **2026-12-01**              | **Fase 1 · Etapa 2**              | Integración de Tailwind CSS `4.3.5` (`@tailwindcss/postcss`), Angular CDK `21.2.14`, tokens visuales en `src/styles/` y componentes compartidos (`StatusBadge`, `PageHeader`, `EmptyState`, `ConfirmDialog`).                                                         |
| **2026-12-01**              | **Fase 1 · Etapa 3**              | Creación de `core/i18n/`, `layout/` (`AppShell`, `SideNav`, `BottomNav`, `NavItem`), features _placeholder_ con rutas lazy-loaded, página `404` y migración de iconografía a `@lucide/angular@1.85.0` sin emojis.                                                     |
| **2026-12-01**              | **Fase 1 · Subetapa 4A**          | Configuración de ESLint (`angular-eslint@21.4.0`), `eslint-config-prettier`, `.prettierignore`, scripts `lint`/`format` y `ChangeDetectionStrategy.OnPush` en `App`.                                                                                                  |
| **2026-12-01 / 2026-12-02** | **Fase 1 · Subetapa 4B**          | Instalación de `@vitest/coverage-v8@4.1.12`, configuración de umbrales `70/70/70/60` en `angular.json` y ampliación de pruebas unitarias/a11y/CDK Dialog/Router.                                                                                                      |
| **2026-12-02**              | **Fase 1 · Subetapa 4C**          | Incorporación y ejecución exitosa de `npm run validate` (`format:check && lint && test:ci && build`).                                                                                                                                                                 |
| **2026-12-02**              | **Fase 1 · Etapa 5**              | Creación del vault documental Obsidian en `docs/`, `.obsidian/` y actualización de [README.md](../../README.md).                                                                                                                                                      |
| **2026-12-02**              | **Etapa 6A (Git)**                | Inicialización de Git en `main`, actualización de `.gitignore` (secretos/entorno/Obsidian personal) y commit inicial de Fase 1 (`e74e7c6`).                                                                                                                           |
| **2026-12-02**              | **Etapa 6B (Reorganización MVP)** | Reorganización frontend a `home/`, `account/`, `pets/`, `health/`, `reminders/` con rutas en español (`/inicio`, `/mascotas`, `/salud`, `/recordatorios`, `/cuenta`), redirecciones compatibles y módulos aplazados fuera de rutas activas ([[ADR-004-Alcance-MVP]]). |
