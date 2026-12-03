---
tags: [desarrollo, comandos, convenciones]
estado: vigente
actualizado: 2026-12-02
---

# Comandos y Convenciones

Fuente única de verdad de los scripts definidos en [package.json](../../package.json) y convenciones de código del proyecto.

## Scripts npm disponibles

| Script                  | Comando subyacente                                                         | Propósito                                                                                                  |
| :---------------------- | :------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `npm start`             | `ng serve`                                                                 | Inicia el servidor de desarrollo en `http://localhost:4200/`.                                              |
| `npm run build`         | `ng build`                                                                 | Compila el bundle de producción en `dist/petcare`.                                                         |
| `npm run watch`         | `ng build --watch --configuration development`                             | Compila continuamente en modo desarrollo.                                                                  |
| `npm test`              | `ng test`                                                                  | Ejecuta Vitest en modo interactivo (_watch_).                                                              |
| `npm run test:ci`       | `ng test --watch=false`                                                    | Ejecuta toda la suite de Vitest una sola vez.                                                              |
| `npm run test:coverage` | `ng test --watch=false --coverage`                                         | Ejecuta pruebas unitarias y valida umbrales de cobertura V8.                                               |
| `npm run test:rules`    | `npx firebase-tools emulators:exec --only firestore ...`                   | Ejecuta pruebas de seguridad de `firestore.rules` en el emulador local.                                    |
| `npm run lint`          | `ng lint`                                                                  | Ejecuta ESLint (`angular-eslint`) sobre `src/**/*.ts` y `src/**/*.html`.                                   |
| `npm run lint:fix`      | `ng lint --fix`                                                            | Aplica correcciones automáticas de ESLint cuando es posible.                                               |
| `npm run format`        | `prettier --write .`                                                       | Formatea el repositorio según [.prettierrc](../../.prettierrc) y [.prettierignore](../../.prettierignore). |
| `npm run format:check`  | `prettier --check .`                                                       | Verifica que todos los archivos cumplan el formato Prettier.                                               |
| `npm run emulators`     | `npx firebase-tools emulators:start --project demo-petcare`                | Inicia Auth, Firestore y Storage Emulators locales.                                                        |
| `npm run validate`      | `npm run format:check && npm run lint && npm run test:ci && npm run build` | Compuerta integral previa a cualquier integración.                                                         |
| `npm run ng`            | `ng`                                                                       | Acceso directo al CLI local de Angular.                                                                    |

## Convenciones de código y nomenclatura

1. **Selectores Angular ([eslint.config.js](../../eslint.config.js)):**
   - Componentes: `kebab-case` con prefijo `pc` o `app` (ej. `pc-app-shell`, `pc-status-badge`, `app-root`).
   - Directivas: `camelCase` con prefijo `pc` o `app`.
2. **Arquitectura de componentes:**
   - 100 % standalone (`@angular-eslint/prefer-standalone`).
   - Detección de cambios `ChangeDetectionStrategy.OnPush` obligatoria (`@angular-eslint/prefer-on-push-component-change-detection`).
   - Prohibido el uso de `any` (`@typescript-eslint/no-explicit-any`).
   - Botones con atributo `type` explícito (`@angular-eslint/template/button-has-type`).
3. **Nomenclatura de archivos:**
   - Páginas de ruta: `*.page.ts` (ej. `dashboard.page.ts`, `not-found.page.ts`).
   - Componentes reutilizables: `*.component.ts` (ej. `status-badge.component.ts`).
   - Servicios: `*.service.ts` (ej. `locale.service.ts`).
   - Pruebas unitarias: `*.spec.ts`.
4. **Estilos e iconografía:**
   - Usar únicamente tokens definidos en [tokens.css](../../src/styles/tokens.css) y patrones de [components.css](../../src/styles/components.css).
   - Usar iconos SVG de `@lucide/angular` (`LucideDynamicIcon` e importación explícita de iconos). Prohibido usar emojis o caracteres Unicode como sustitutos de iconos.
5. **Idioma:**
   - Textos de interfaz en español centralizados en [es.dictionary.ts](../../src/app/core/i18n/es.dictionary.ts) y consumidos vía `LocaleService`.
