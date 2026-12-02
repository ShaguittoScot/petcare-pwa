---
tags: [adr, decision, documentacion, obsidian]
estado: vigente
actualizado: 2026-12-02
---

# ADR-003: Documentación Organizada con Obsidian en la Raíz del Repositorio

- **Estado:** Aceptado
- **Fecha:** 2026-12-02

## Contexto

Al cierre de la Etapa 4 se requirió centralizar la documentación viva de PetCare para que pueda consultarse y mantenerse de forma coherente desde **Obsidian**, **VS Code** y **Antigravity** sobre los mismos archivos Markdown del repositorio `pet-care`, sin duplicar información ni alterar los documentos originales de Fase 0.

## Decisión

Usar la raíz del repositorio `pet-care` como vault de Obsidian con documentación estructurada en `docs/00-Inicio/` a `docs/06-Decisiones/` y `docs/assets/plantillas/`, configuración mínima versionada en `.obsidian/` (sin plugins comunitarios, enlaces wikilink entre notas de `docs/` y filtros de exclusión para carpetas generadas) e ignorar únicamente el estado personal de Obsidian en `.gitignore`. Mantener `README.md` como puerta de entrada concisa para desarrolladores.

## Consecuencias

- Fuente única de verdad compartida entre Obsidian, VS Code y Antigravity sin sincronizaciones externas.
- Exclusión limpia de `node_modules/`, `dist/`, `.angular/`, `coverage/`, `.git/` y `.vscode/` en la indexación de Obsidian.
- `[Por confirmar]` Comportamiento de navegación de wikilinks `` `[[...]]` `` al visualizar archivos directamente en visores web externos fuera de Obsidian (por ejemplo GitHub).

## Alternativas consideradas

- **Documentación concentrada únicamente en `README.md`:** Descartada por dificultar la separación por áreas (producto, arquitectura, desarrollo, calidad, gestión y ADRs) y generar duplicación.
- **Vault de Obsidian en un directorio separado fuera del repositorio:** Descartada porque rompería la convivencia directa con el código fuente y requeriría mantener copias sincronizadas.
