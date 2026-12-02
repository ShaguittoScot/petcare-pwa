# PetCare

Aplicación web para la gestión integral de mascotas (ficha clínica, vacunas, tratamientos, consultas veterinarias, alimentación, rutinas, peso y recordatorios).

> **Estado actual:** Base frontend (Fase 1) completada con páginas _placeholder_, calidad estática y pruebas unitarias. La integración con Firebase y capacidades PWA se encuentra pendiente para fases posteriores.

## Tecnologías principales

- **Framework:** Angular `21.2.x` (Standalone Components, Signals + RxJS, Lazy Loading)
- **Lenguaje:** TypeScript `~5.9.2` (modo estricto)
- **Estilos y UI:** Tailwind CSS `4.3.5` (`@tailwindcss/postcss`) + Angular CDK `21.2.14`
- **Iconografía:** `@lucide/angular` `1.85.0`
- **Calidad y pruebas:** ESLint (`angular-eslint` `21.4.0`), Prettier `3.x`, Vitest `4.1.12` + `@vitest/coverage-v8`

## Requisitos

- **Node.js:** `v22.14.0` (compatible con `^20.19.0 || ^22.12.0 || ^24.0.0`)
- **npm:** `10.9.2`

## Instalación

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm start
```

Abrir `http://localhost:4200/` en el navegador.

## Comandos de calidad esenciales

```bash
npm run format:check   # Verifica formato Prettier
npm run lint           # Ejecuta ESLint (angular-eslint)
npm run test:ci        # Ejecuta pruebas unitarias con Vitest
npm run build          # Genera build de producción en dist/petcare
npm run validate       # Ejecuta la secuencia completa anterior
```

## Documentación del proyecto

- Índice documental completo (Obsidian / Markdown): [PetCare-Inicio.md](docs/00-Inicio/PetCare-Inicio.md)
- Lista completa de scripts y convenciones: [Comandos-y-Convenciones.md](docs/03-Desarrollo/Comandos-y-Convenciones.md)
- Documentos base de Fase 0: [Auditoría del Entorno](PETCARE_FASE_0_AUDITORIA_ENTORNO.md) · [Arquitectura Técnica](PETCARE_FASE_0_2_ARQUITECTURA_TECNICA.md)
