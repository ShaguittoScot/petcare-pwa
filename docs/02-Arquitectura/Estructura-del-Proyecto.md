---
tags: [arquitectura, estructura, repositorio, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Estructura del Proyecto

Ubicación raíz del proyecto: `D:\Alpicaciones W\appweprogres\pet-care\`. Para entender el diseño de cada capa, ver [[Arquitectura-Frontend]].

## Árbol real del repositorio (tras Etapa 6B)

```text
pet-care/
├── .git/                                  # Repositorio Git inicializado (rama main)
├── .obsidian/                             # Configuración mínima de Obsidian (sin plugins comunitarios)
├── .vscode/
├── docs/                                  # Vault documental en Markdown (ver [[PetCare-Inicio]])
│   ├── 00-Inicio/
│   ├── 01-Producto/
│   ├── 02-Arquitectura/
│   ├── 03-Desarrollo/
│   ├── 04-Calidad/
│   ├── 05-Gestion/
│   ├── 06-Decisiones/
│   └── assets/plantillas/
├── public/
│   └── favicon.ico
├── src/
│   ├── environments/
│   │   ├── environment.development.ts
│   │   └── environment.ts
│   ├── styles/
│   │   ├── components.css
│   │   └── tokens.css
│   ├── app/
│   │   ├── core/i18n/                     # es.dictionary.ts, locale.service.ts, locale.service.spec.ts
│   │   ├── features/
│   │   │   ├── account/                   # 1. Autenticación y cuenta (account, login, register, forgot-password)
│   │   │   ├── health/                    # 3. Salud (health, vaccines, treatments, consultations, health.routes.ts)
│   │   │   ├── home/                      # Vista resumen Inicio (home.page.ts)
│   │   │   ├── pets/                      # 2. Mis mascotas (pet-list, pet-form, pet-detail, pets.routes.ts)
│   │   │   ├── reminders/                 # 4. Recordatorios (reminders.page.ts)
│   │   │   ├── feeding/                   # [Aplazado Post-MVP] Sin rutas activas
│   │   │   ├── routines/                  # [Aplazado Post-MVP] Sin rutas activas
│   │   │   └── weight/                    # [Aplazado Post-MVP] Sin rutas activas
│   │   ├── layout/                        # app-shell, bottom-nav, side-nav, nav-items.ts
│   │   ├── shared/components/             # confirm-dialog, empty-state, not-found, page-header, status-badge
│   │   ├── app.config.ts
│   │   ├── app.routes.spec.ts
│   │   ├── app.routes.ts
│   │   ├── app.spec.ts
│   │   └── app.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── .editorconfig
├── .gitignore
├── .postcssrc.json
├── .prettierignore
├── .prettierrc
├── angular.json
├── eslint.config.js
├── package-lock.json
├── package.json
├── PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md
├── PETCARE_FASE_0_AUDITORIA_ENTORNO.md
├── README.md
├── tsconfig.app.json
├── tsconfig.json
└── tsconfig.spec.json
```
