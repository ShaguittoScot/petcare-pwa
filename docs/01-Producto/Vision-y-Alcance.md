---
tags: [producto, vision, alcance, mvp]
estado: vigente
actualizado: 2026-12-02
---

# Visión y Alcance

## Propósito

**PetCare** es una aplicación web diseñada para que propietarios de mascotas centralicen la información esencial de sus animales, su historial de salud y sus recordatorios veterinarios desde móvil o escritorio.

## Público objetivo

- Propietarios individuales de una o varias mascotas que necesitan llevar control básico de fichas, salud y recordatorios.

## Alcance oficial del MVP ([[ADR-004-Alcance-MVP]])

El MVP de PetCare se compone únicamente de **cuatro módulos principales** y una **vista resumen de Inicio**:

1. **Autenticación y cuenta:** registro, inicio y cierre de sesión, y perfil básico del propietario.
2. **Mis mascotas:** crear, consultar, editar, archivar y eliminar mascotas, con información general y fotografía.
3. **Salud:** vacunas, tratamientos/medicamentos e historial de consultas veterinarias.
4. **Recordatorios:** recordatorios de vacunas, tratamientos y consultas veterinarias (pendientes y completados).
5. **Inicio / Dashboard:** resumen de mascotas, actividad de salud y próximos recordatorios _(vista integradora, no módulo independiente)_.

## Estado técnico actual (Fase 1 completada)

- Proyecto base **Angular 21** standalone en español (`es`), preparado para internacionalización futura.
- Sistema visual con **Tailwind CSS 4** + **Angular CDK 21** + **`@lucide/angular`**, sin emojis ni caracteres Unicode como iconos.
- App Shell responsivo, página 404, calidad estática (ESLint + Prettier) y pruebas unitarias con cobertura Vitest V8.
- Las rutas y páginas de features actuales se encuentran en estado _placeholder_ (incluyendo los 12 directorios creados en Fase 1 antes del acotamiento del MVP).

## Fuera del MVP (aplazado a futuras etapas)

- **Alimentación** y horarios de comida.
- **Rutinas** y cuidados diarios.
- **Seguimiento de peso** y evolución histórica.
- **Multiusuario y compartición familiar**.
- **Notificaciones push** (FCM / Cloud Functions).
- **Funcionalidades avanzadas no esenciales** y capacidades **PWA / Firebase** aún no integradas en código (Firebase y PWA se integrarán en las fases siguientes del MVP según [[Roadmap]]).

Ver el estado detallado por módulo en [[Modulos-y-Funcionalidades]].
