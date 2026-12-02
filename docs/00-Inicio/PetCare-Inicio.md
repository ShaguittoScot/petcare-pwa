---
tags: [inicio, indice, petcare]
estado: vigente
actualizado: 2026-12-02
---

# PetCare — Índice Documental

Base documental técnica y funcional de **PetCare**, aplicación web orientada a la gestión esencial de mascotas. Para la descripción completa de producto, consulta [[Vision-y-Alcance]].

## Estado actual del proyecto

- **Fase actual:** **Fase 1 (Base Frontend) completada y validada** — arquitectura standalone en Angular 21, Tailwind CSS 4 + Angular CDK 21, iconografía `@lucide/angular`, calidad estática (ESLint + Prettier) y pruebas unitarias con cobertura Vitest V8 (`npm run validate` con código `0`).
- **Alcance MVP oficial definido ([[ADR-004-Alcance-MVP]]):** 4 módulos principales (**Autenticación y cuenta**, **Mis mascotas**, **Salud**, **Recordatorios**) + vista resumen **Inicio**.
- **Pendiente para fases posteriores:** Reorganización de los 12 _placeholders_ actuales hacia la estructura MVP, integración de Firebase (Auth, Firestore, Storage, App Check) y capacidades PWA (`@angular/pwa`, Service Worker, Manifest).

## Navegación por secciones

### 01 · Producto

- [[Vision-y-Alcance]] — Propósito, alcance oficial del MVP y funcionalidades aplazadas.
- [[Modulos-y-Funcionalidades]] — Estado real de cada módulo (✅ 🧩 ⏳) y qué queda fuera del MVP.

### 02 · Arquitectura

- [[Arquitectura-Frontend]] — Decisiones actuales y propuesta de reorganización a 4 módulos MVP.
- [[Estructura-del-Proyecto]] — Árbol real actual y estructura simplificada propuesta para el MVP.
- Documentos base de Fase 0: [Auditoría del Entorno (Fase 0.1)](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md) · [Arquitectura Técnica (Fase 0.2)](../../PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md).

### 03 · Desarrollo

- [[Instalacion-y-Configuracion]] — Requisitos del entorno, instalación y ejecución local.
- [[Comandos-y-Convenciones]] — Scripts npm completos, selectores y reglas de estilo.

### 04 · Calidad

- [[Estrategia-de-Pruebas]] — Enfoque con Vitest, cobertura V8 y accesibilidad.
- [[Resultados-de-Validacion]] — Registros verificados de lint, formato, pruebas y build.

### 05 · Gestión

- [[Roadmap]] — Fases planificadas, pendientes confirmados y riesgos.
- [[Historial-de-Avances]] — Bitácora cronológica de hitos verificados.

### 06 · Decisiones (ADRs)

| ADR                                | Título                                                                    | Estado   | Fecha      |
| :--------------------------------- | :------------------------------------------------------------------------ | :------- | :--------- |
| [[ADR-001-Stack-Tecnologico]]      | Stack tecnológico base (Angular 21 LTS, Tailwind 4, CDK 21, Vitest)       | Aceptado | 2026-12-01 |
| [[ADR-002-Arquitectura-Frontend]]  | Arquitectura frontend standalone, Signals + RxJS y rutas diferidas        | Aceptado | 2026-12-01 |
| [[ADR-003-Documentacion-Obsidian]] | Organización documental con Obsidian en la raíz del repositorio           | Aceptado | 2026-12-02 |
| [[ADR-004-Alcance-MVP]]            | Definición y acotamiento del alcance oficial del MVP (4 módulos + Inicio) | Aceptado | 2026-12-02 |

- Plantilla para nuevas decisiones: [ADR-Plantilla](../assets/plantillas/ADR-Plantilla.md).
- Guía rápida para desarrolladores: [README principal](../../README.md).
