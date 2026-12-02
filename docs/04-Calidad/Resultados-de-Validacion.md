---
tags: [calidad, validacion, cobertura]
estado: vigente
actualizado: 2026-12-02
---

# Resultados de Validación

Registro exclusivo de ejecuciones reales verificadas sobre el repositorio.

## 2026-12-02 — Cierre de Subetapa 4C (Validación integral)

- **Alcance:** Suite completa tras incorporar el script `validate` en [package.json](../../package.json) y ampliar pruebas de profundidad en Subetapa 4B.
- **Estado de repositorio Git:** `[Por confirmar]` (aún no se ha ejecutado `git init` en el repositorio).

| Verificación              | Comando                 |   Resultado   | Detalle observado                                                                                                                                                            |
| :------------------------ | :---------------------- | :-----------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Árbol de dependencias** | `npm ls --depth=0`      | ✅ Código `0` | Sin dependencias faltantes, inválidas ni incompatibles.                                                                                                                      |
| **Formato Prettier**      | `npm run format:check`  | ✅ Código `0` | _"All matched files use Prettier code style!"_                                                                                                                               |
| **Lint ESLint**           | `npm run lint`          | ✅ Código `0` | _"All files pass linting."_                                                                                                                                                  |
| **Pruebas unitarias**     | `npm run test:ci`       | ✅ Código `0` | **5 archivos pasados, 19 pruebas pasadas** (`locale.service.spec.ts`: 2, `app.spec.ts`: 2, `shared-components.spec.ts`: 6, `app-shell.spec.ts`: 3, `app.routes.spec.ts`: 6). |
| **Cobertura V8**          | `npm run test:coverage` | ✅ Código `0` | Statements `100 %` (`414/414`), Branches `100 %` (`291/291`), Functions `100 %` (`72/72`), Lines `100 %` (`236/236`). Umbrales `70/70/70/60` cumplidos.                      |
| **Build de producción**   | `npm run build`         | ✅ Código `0` | Salida en `dist/petcare` (`301.17 kB` inicial / `77.00 kB` transferido + chunks lazy).                                                                                       |
| **Validación integral**   | `npm run validate`      | ✅ Código `0` | Secuencia `format:check && lint && test:ci && build` completada sin errores.                                                                                                 |

> **Lectura crítica de cobertura:** Los archivos de rutas y páginas _placeholder_ sin lógica condicional alcanzan `100 %` al ser cargados por `RouterTestingHarness`; el comportamiento condicional probado corresponde a `ConfirmDialogComponent`, `StatusBadgeComponent`, `PageHeaderComponent`, `EmptyStateComponent`, `PetFormPageComponent`, `PetDetailPageComponent`, `NotFoundPageComponent`, `AppShellComponent` y `LocaleService`.
