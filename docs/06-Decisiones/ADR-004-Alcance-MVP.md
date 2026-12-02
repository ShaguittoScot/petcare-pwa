---
tags: [adr, decision, producto, mvp]
estado: vigente
actualizado: 2026-12-02
---

# ADR-004: Definición y Acotamiento del Alcance Oficial del MVP

- **Estado:** Aceptado
- **Fecha:** 2026-12-02

## Contexto

En el [Diseño de Arquitectura Técnica (Fase 0.2)](../../PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md) y en la Etapa 3 de la Fase 1 se crearon inicialmente 12 _features_ en estado _placeholder_ (`auth`, `dashboard`, `pets`, `medical-history`, `vaccines`, `treatments`, `appointments`, `feeding`, `routines`, `weight`, `reminders`, `settings`). Para enfocar la entrega del Producto Mínimo Viable (MVP), reducir complejidad y acelerar la implementación funcional sobre Firebase, se decidió acotar el alcance oficial del MVP.

## Decisión

Limitar el MVP de **PetCare** a **cuatro módulos principales** más una vista resumen de inicio:

1. **Autenticación y cuenta:** registro, inicio/cierre de sesión y perfil básico del propietario.
2. **Mis mascotas:** crear, consultar, editar, archivar y eliminar mascotas (información general y fotografía).
3. **Salud:** vacunas, tratamientos/medicamentos e historial de consultas veterinarias.
4. **Recordatorios:** recordatorios de vacunas, tratamientos y consultas veterinarias (pendientes y completados).
5. **Inicio / Dashboard:** vista resumen de mascotas, actividad de salud y próximos recordatorios (no se considera un módulo independiente).

Quedan **fuera del MVP** para etapas posteriores: alimentación, rutinas, seguimiento de peso, multiusuario y compartición familiar, notificaciones push y funcionalidades avanzadas no esenciales.

## Consecuencias

- Simplificación futura de la estructura de `features/` y rutas (consolidando `vaccines`, `treatments`, `appointments` y `medical-history` dentro de **Salud**, y retirando del MVP `feeding`, `routines` y `weight`).
- Menor superficie de modelos Firestore, formularios y pruebas requeridas para lanzar la primera versión funcional.
- Los 12 _placeholders_ creados en Fase 1 permanecen intactos en el código fuente hasta que se autorice explícitamente su reorganización.
- `[Por confirmar]` Momento exacto de limpieza de las rutas _placeholder_ actuales (antes o al inicio de la Fase 2).

## Alternativas consideradas

- **Mantener los 12 módulos completos dentro del MVP:** Descartado por ampliar innecesariamente el esfuerzo inicial frente a las necesidades esenciales de lanzamiento.
