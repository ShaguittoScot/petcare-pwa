---
tags: [desarrollo, instalacion, entorno]
estado: vigente
actualizado: 2026-12-02
---

# Instalación y Configuración

## Requisitos del entorno local (verificados)

De acuerdo con [Auditoría del Entorno (Fase 0.1)](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md) y [package.json](../../package.json):

| Herramienta        | Versión verificada | Notas                                                               |
| :----------------- | :----------------- | :------------------------------------------------------------------ |
| **Node.js**        | `v22.14.0`         | Compatible con Angular 21 (`^20.19.0 \|\| ^22.12.0 \|\| ^24.0.0`).  |
| **npm**            | `10.9.2`           | Gestor de paquetes declarado en `packageManager`.                   |
| **Git**            | `2.45.2.windows.1` | Repositorio pendiente de `git init` controlado al cierre de Fase 1. |
| **Java (JDK/JRE)** | `22.0.1`           | Requerido en fases futuras para Firebase Local Emulator Suite.      |

## Instalación inicial

Desde la raíz del proyecto (`D:\Alpicaciones W\appweprogres\pet-care\`):

```bash
npm install
```

> **Nota sobre incidencia conocida en `npm@10.9.2`:** Durante la inicialización de Etapa 1 sin `package-lock.json`, `npm@10.9.2` arrojó `Cannot read properties of null (reading 'edgesOut')` al resolver peer dependencies opcionales de Vitest; se resolvió con `npm install --legacy-peer-deps`. Con `package-lock.json` ya generado, las instalaciones posteriores han funcionado con `npm install` normal.

## Ejecución en desarrollo

```bash
npm start
```

Levanta el servidor de desarrollo de Angular (`ng serve`) en `http://localhost:4200/` utilizando [environment.development.ts](../../src/environments/environment.development.ts) (`production: false`).

## Entornos configurados

- [environment.ts](../../src/environments/environment.ts): configuración de producción (`production: true`).
- [environment.development.ts](../../src/environments/environment.development.ts): configuración de desarrollo (`production: false`), reemplazada automáticamente mediante `fileReplacements` en [angular.json](../../angular.json).

_(Firebase aún no está configurado en `environments/`)._

Para consultar todos los scripts npm y reglas de estilo, ver [[Comandos-y-Convenciones]].
