---
tags: [arquitectura, estructura, repositorio, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Estructura del Proyecto

Ubicación raíz del proyecto: `D:\Alpicaciones W\appweprogres\pet-care\`. Para entender el diseño de cada capa y la propuesta MVP, ver [[Arquitectura-Frontend]].

## Árbol real actual del repositorio (verificado)

> Estado vigente en disco al cierre de la Fase 1. No se han eliminado ni movido las 12 _features_ _placeholder_.

```text
pet-care/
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
│   │   ├── features/                      # 12 placeholders actuales de Fase 1
│   │   │   ├── appointments/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── feeding/
│   │   │   ├── medical-history/
│   │   │   ├── pets/
│   │   │   ├── reminders/
│   │   │   ├── routines/
│   │   │   ├── settings/
│   │   │   ├── treatments/
│   │   │   ├── vaccines/
│   │   │   └── weight/
│   │   ├── layout/                        # app-shell, bottom-nav, side-nav, nav-items.ts
│   │   ├── shared/components/             # confirm-dialog, empty-state, not-found, page-header, status-badge
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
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

## Estructura simplificada propuesta para el MVP (pendiente de autorización)

Al autorizarse la reorganización descrita en [[ADR-004-Alcance-MVP]], `src/app/` quedaría simplificada a los **4 módulos del MVP + vista Inicio**:

```text
src/app/
├── core/
│   ├── i18n/                              # Diccionario español y LocaleService
│   ├── firebase/                          # (Fase 2) Configuración modular Firebase
│   └── guards/                            # (Fase 2) Guards reales de Firebase Auth
├── shared/
│   └── components/                        # StatusBadge, PageHeader, EmptyState, ConfirmDialog, NotFound
├── layout/                                # AppShell, SideNav, BottomNav, nav-items.ts
└── features/
    ├── account/                           # 1. Autenticación y cuenta (login, registro, perfil básico)
    ├── home/                              # Vista resumen Inicio/Dashboard (mascotas, salud y recordatorios)
    ├── pets/                              # 2. Mis mascotas (CRUD, ficha general, foto)
    ├── health/                            # 3. Salud (vacunas, tratamientos/medicamentos, historial de consultas)
    └── reminders/                         # 4. Recordatorios (vacunas, tratamientos, consultas; pendientes/completados)
```
