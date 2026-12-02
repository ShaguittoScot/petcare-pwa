# PetCare — Fase 0.2: Diseño de Arquitectura Técnica

> **Propósito:** Definir la arquitectura técnica integral de **PetCare** (PWA de gestión de mascotas) a partir de las decisiones tecnológicas y restricciones validadas en la [Fase 0.1: Auditoría del Entorno y Compatibilidad Tecnológica](file:///d:/Alpicaciones%20W/appweprogres/pet-care/PETCARE_FASE_0_AUDITORIA_ENTORNO.md), incorporando las decisiones aprobadas del proyecto y la auditoría completa de cobertura funcional.
>
> **Restricción cumplida:** Documento exclusivamente de diseño arquitectónico. No se inicializó el proyecto Angular, no se instalaron dependencias, no se crearon recursos en Firebase ni se generó código fuente de aplicación.

---

## 0. Decisiones aprobadas (base vinculante para la Fase 1)

| Área | Decisión aprobada | Impacto arquitectónico |
| :--- | :--- | :--- |
| **Capa UI / Estilos** | **Tailwind CSS + Angular CDK** | Diseño *mobile-first* ligero con purgado automático de CSS y primitivos accesibles del CDK (diálogos, overlays, a11y) sin el peso de Angular Material completo. |
| **Recordatorios y Notificaciones** | **Enfoque híbrido MVP en Firebase Spark Plan** | Recordatorios internos unificados + exportación estándar `.ics` a calendario nativo, sin costo de servidor. FCM y Cloud Functions quedan diferidos para una fase posterior. |
| **Ubicación del proyecto** | **`D:\Alpicaciones W\appweprogres\pet-care\`** | El proyecto Angular se inicializará directamente en la raíz del repositorio actual, sin subcarpetas redundantes. |
| **Idioma e Internacionalización** | **Español inicial + arquitectura lista para i18n** | Toda la interfaz inicial estará en español (`es`), centralizando textos, formatos de fecha/número y preferencias de idioma (`preferredLocale`) para habilitar i18n futura sin refactorizar componentes. |

---

## 1. Arquitectura general y estructura modular Angular

### 1.1 Visión general del sistema

PetCare se diseñará como una **Progressive Web App (PWA) Serverless** construida sobre **Angular 21.x LTS** (100 % *Standalone Components*, sin `NgModule`), **Tailwind CSS + Angular CDK** y **Firebase** (Authentication, Cloud Firestore con persistencia offline, Storage, Hosting y App Check), conectada mediante la API modular de **`@angular/fire@^21.0.0`** y **`firebase@^12.0.0`**.

```mermaid
flowchart TB
    subgraph Client["Cliente PWA (Angular 21 Standalone + Tailwind + CDK)"]
        UI["Features UI (Auth, Dashboard, Mascotas, Salud, Rutinas, Alimentación, Calendario, Ajustes)"]
        Layout["Layout Shell (Nav Responsiva, Banner Offline, Update Toast, iOS Hint)"]
        State["Core Services (Signals + RxJS Interop + i18n)"]
        SW["Angular Service Worker (ngsw-worker.js)"]
        IDB["IndexedDB (Firestore Local Cache + Assets/Media Cache)"]
    end

    subgraph Firebase["Backend Serverless (Firebase Spark Plan)"]
        Auth["Firebase Auth (Email/Password + Google)"]
        FS["Cloud Firestore (Datos por usuario + Rules + Índices)"]
        Storage["Firebase Storage (Fotos y Documentos + Rules)"]
        AppCheck["Firebase App Check (ReCaptchaV3)"]
        Hosting["Firebase Hosting (SPA + Cache-Control)"]
    end

    UI --> Layout
    UI --> State
    State -->|"API Modular @angular/fire v21"| Auth
    State -->|"API Modular @angular/fire v21"| FS
    State -->|"API Modular @angular/fire v21"| Storage
    FS <-->|"Persistencia Multi-Tab"| IDB
    SW <-->|"App Shell & DataGroups"| IDB
    AppCheck -.->|"Protección de tráfico"| FS
    AppCheck -.->|"Protección de tráfico"| Storage
    Hosting -->|"Entrega HTTPS"| Client
```

### 1.2 Decisiones arquitectónicas clave

1. **Standalone Components + Lazy Loading:** 100 % *Standalone Components* con configuración centralizada en `app.config.ts` y carga diferida por ruta (`loadComponent` / `loadChildren`). Elimina boilerplate de `NgModule`, optimiza el *tree-shaking* y reduce el bundle inicial en móvil.
2. **Gestión de estado con Angular Signals + RxJS:** Se descartan NgRx Store y NgRx SignalStore porque Cloud Firestore ya actúa como caché reactiva local en IndexedDB. Los servicios de dominio exponen `Signal`s reactivos mediante `toSignal()` e interop con RxJS, manteniendo un diccionario en memoria de mascotas (`petsById`) para evitar duplicar datos en Firestore.
3. **Capa visual con Tailwind CSS + Angular CDK:** Tailwind CSS aporta utilidades *mobile-first* y diseño consistente mediante tokens; Angular CDK (`@angular/cdk/dialog`, `@angular/cdk/a11y`, `@angular/cdk/overlay`) resuelve accesibilidad, foco y modales sin acoplar estilos de Material Design.
4. **Preparación para internacionalización (i18n):**
   * Configuración de `LOCALE_ID` en español (`es-MX` / `es`) desde `app.config.ts`.
   * Prohibición de textos *hardcodeados* dispersos en lógica de servicios: los estados (`vaccine`, `scheduled`, `active`) se almacenan como códigos internos estables en inglés y se traducen en la capa de presentación mediante pipes/diccionarios tipados (`i18n` / `@angular/localize` o servicio de traducción ligero), facilitando añadir inglés u otros idiomas en el futuro.

---

## 2. Módulos funcionales y sus responsabilidades

La aplicación se organiza en cuatro capas: **`core`** (infraestructura transversal), **`layout`** (App Shell), **`shared`** (UI reutilizable y pipes) y **`features`** (módulos de negocio desacoplados).

| Capa / Feature | Ruta base | Responsabilidades principales |
| :--- | :--- | :--- |
| **`core/auth`** | — | `AuthService` (`user()` signal, login Email/Password, Google OAuth con `signInWithRedirect`, registro, recuperación de contraseña, cierre de sesión), `authGuard` y `publicOnlyGuard`. |
| **`core/pwa`** | — | `PwaUpdateService` (`SwUpdate.versionUpdates`), `PwaInstallService` (`beforeinstallprompt` + detección iOS standalone), `NetworkStatusService` (`isOnline()`). |
| **`core/firebase`** | — | Providers modulares (`provideFirebaseApp`, `provideAuth`, `provideFirestore` con caché persistente, `provideStorage`, `provideAppCheck`), manejo centralizado de errores. |
| **`core/i18n`** | — | `LocaleService` y diccionarios de etiquetas/mensajes en español (`es`) preparados para conmutación futura de idioma. |
| **`layout`** | `/` | `AppShellComponent`: barra superior, navegación inferior móvil / barra lateral escritorio, indicador de estado de sincronización/offline, toast de actualización PWA. |
| **`features/auth`** | `/auth/*` | Login, Registro y Recuperación de contraseña. |
| **`features/dashboard`** | `/dashboard` | Resumen diario: recordatorios vencidos/próximos, tomas de medicamentos activas, rutinas pendientes del día, citas próximas y tarjetas de mascotas. |
| **`features/pets`** | `/pets/*` | Gestión de múltiples mascotas (alta, edición, archivo, perfil integral con pestañas), compresión de foto en cliente y vista de **Historial médico consolidado**. |
| **`features/medical-history`** | `/pets/:petId/history` | Línea de tiempo clínica unificada por mascota que agrega consultas veterinarias, vacunas/desparasitaciones, tratamientos y evolución de peso sin duplicar colecciones. |
| **`features/vaccines`** | `/pets/:petId/vaccines` | Registro de vacunas y desparasitaciones, cálculo de próxima dosis, lote, clínica, comprobante adjunto y generación de recordatorio vinculado. |
| **`features/treatments`** | `/pets/:petId/treatments` | Tratamientos y medicamentos activos/finalizados: fármaco, dosis, frecuencia, vía de administración, fechas de inicio/fin, registro de tomas y recordatorio asociado. |
| **`features/appointments`** | `/appointments` y `/pets/:petId/appointments` | Consultas y citas veterinarias (programadas, completadas, canceladas), clínica, veterinario, motivo, diagnóstico/indicaciones, adjuntos y exportación `.ics`. |
| **`features/feeding`** | `/pets/:petId/feeding` | Planes de alimentación y horarios: tipo de alimento, marca, porción/unidad, horarios diarios, restricciones/alergias y registro rápido de cumplimiento. |
| **`features/routines`** | `/pets/:petId/routines` | Rutinas y cuidados (paseos, baño, cepillado, corte de uñas, limpieza dental): frecuencia, última ejecución, próxima fecha y check-in diario. |
| **`features/weight`** | `/pets/:petId/weight` | Seguimiento de peso y evolución: historial cronológico, gráfico/tendencia de variación y actualización del peso vigente de la mascota. |
| **`features/reminders`** | `/reminders` | Centro unificado de recordatorios y vista calendario mensual/semanal vinculada a mascotas, vacunas, tratamientos, consultas y rutinas + exportación `.ics`. |
| **`features/settings`** | `/settings` | Perfil del propietario (`displayName`, foto, preferencias de idioma y días de anticipación), estado de instalación PWA, estado de caché y cierre de sesión. |
| **`shared`** | — | Componentes CDK/Tailwind (`EmptyState`, `ConfirmDialog`, `StatusBadge`, `SyncStatusChip`, `OfflineImage`, `CalendarExportButton`), pipes (`PetAgePipe`, `DaysUntilPipe`, `WeightDeltaPipe`, `TranslateLabelPipe`) y utilidades (`image-compressor.ts`, `ics-generator.ts`). |

---

## 3. Modelo completo de datos de Cloud Firestore

### 3.1 Principios de diseño del modelo

1. **Aislamiento jerárquico bajo `users/{uid}`:** Todas las entidades del usuario cuelgan de su documento raíz `users/{uid}`, simplificando el aislamiento en Security Rules.
2. **Cero duplicaciones innecesarias:**
   * **No** se duplica `petName` ni `petSpecies` dentro de `vaccines`, `treatments`, `appointments`, `routines` o `reminders`. Dado que `PetService` mantiene cargadas las mascotas activas del usuario (típicamente 1–10), la UI resuelve el nombre y avatar de cada mascota en memoria mediante `petId`, evitando inconsistencias al renombrar una mascota.
   * **No** se crea una colección separada para el *Historial médico*: este es una **vista agregada en cliente** que combina cronológicamente `appointments` (consultas), `vaccines` (vacunas/desparasitación), `treatments` (tratamientos) y `weightEntries` (evolución de peso).
   * **Excepción justificada (`ownerUid`):** Los subdocumentos que pueden consultarse transversalmente mediante `collectionGroup` (`vaccines`, `treatments`, `appointments`, `routines`) incluyen `ownerUid` porque las reglas de seguridad de `collectionGroup` en Firestore exigen validar la propiedad sobre el propio documento.
   * **Peso vigente (`currentWeightKg`):** Se almacena como caché de lectura rápida en `pets/{petId}` y se recalcula atómicamente mediante *WriteBatch* al agregar o eliminar una entrada en `weightEntries`, tomando siempre la medición con `recordedAt` más reciente (o `null` si no quedan registros), evitando sobrescrituras erróneas cuando se registran pesos retroactivos.
3. **Recordatorios polimórficos unificados (`users/{uid}/reminders/{reminderId}`) e integridad referencial:**
   * En lugar de duplicar campos de recordatorio en 5 colecciones distintas, existe una colección directa bajo el usuario (`users/{uid}/reminders/{reminderId}`). Esto permite consultar toda la agenda/calendario del usuario en una sola lectura sin `collectionGroup` y vincular cada recordatorio a cualquier entidad (`pet`, `vaccine`, `treatment`, `appointment`, `routine`) mediante `petId`, `targetType` y `targetId`.
   * **Prevención de duplicados:** Todo recordatorio derivado automáticamente de una entidad origen usa un **ID determinístico** (`{targetType}_{targetId}`, ej. `vaccine_vac_rabia_2026`), garantizando unicidad incluso en escrituras offline sin consultas previas. Los recordatorios manuales generales (`targetType: 'pet'`, `targetId: null`) usan ID autogenerado.
   * **Prevención de huérfanos y fechas obsoletas (`WriteBatch`):**
     * Al **modificar** la fecha/estado de una vacuna, tratamiento, cita o rutina, el servicio actualiza su recordatorio vinculado en el mismo `WriteBatch` (por ejemplo, marcándolo `completed` o `dismissed` si la cita se completa o cancela).
     * Al **eliminar** una vacuna, tratamiento, cita o rutina, el mismo `WriteBatch` elimina el recordatorio `{targetType}_{targetId}`.
     * Para **mascotas**, se prioriza el **archivado lógico (`isArchived: true`)** pasando sus recordatorios pendientes a `dismissed` en un `WriteBatch`. Si se ejecuta borrado definitivo, se eliminan en lote sus recordatorios asociados y subcolecciones; además, la UI descarta defensivamente cualquier recordatorio cuyo `petId` no exista en `petsById()`.
   * **Referencias opcionales suaves:** En `treatments`, `appointmentId` es una referencia informativa opcional; si la consulta origen se elimina, el tratamiento conserva su historial y la UI simplemente oculta el enlace a la consulta.

### 3.2 Esquema de colecciones y campos

#### 1. `users/{uid}` (Perfil del propietario y preferencias)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `email` | `string` | Sí | Correo electrónico del propietario. |
| `displayName` | `string` | Sí | Nombre visible (1–80 caracteres). |
| `photoUrl` | `string \| null` | No | Avatar del propietario. |
| `preferredLocale` | `string` | Sí | Idioma preferido (`'es'` por defecto; preparado para i18n). |
| `reminderLeadDays` | `number` | Sí | Días de anticipación por defecto para alertas (ej. `7`, `15`). |
| `createdAt` | `timestamp` | Sí | Fecha de creación. |
| `updatedAt` | `timestamp` | Sí | Última actualización. |

*(Nota: no se duplica `uid` dentro del documento porque ya es el ID del documento `users/{uid}`).*

#### 2. `users/{uid}/pets/{petId}` (Mascotas)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid`. |
| `name` | `string` | Sí | Nombre de la mascota (1–50 caracteres). |
| `species` | `string` | Sí | `'dog' \| 'cat' \| 'bird' \| 'rabbit' \| 'other'`. |
| `breed` | `string` | No | Raza o mestizo (máx. 60 caracteres). |
| `sex` | `string` | Sí | `'male' \| 'female' \| 'unknown'`. |
| `birthDate` | `timestamp \| null` | No | Fecha de nacimiento real o estimada. |
| `currentWeightKg` | `number \| null` | No | Último peso registrado en kg (`> 0` y `< 200`). |
| `microchipId` | `string \| null` | No | Identificador de microchip. |
| `photoUrl` | `string \| null` | No | URL de descarga en Storage. |
| `photoPath` | `string \| null` | No | Ruta interna en Storage para reemplazo/borrado limpio. |
| `medicalAlerts` | `string` | No | Alergias, condiciones crónicas o notas clínicas clave (máx. 500 caracteres). |
| `isArchived` | `boolean` | Sí | `false` por defecto; permite archivar conservando el historial. |
| `createdAt` | `timestamp` | Sí | Fecha de registro. |
| `updatedAt` | `timestamp` | Sí | Última modificación. |

#### 3. `users/{uid}/pets/{petId}/vaccines/{vaccineId}` (Vacunas y desparasitación)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid` (para `collectionGroup` seguro). |
| `petId` | `string` | Sí | ID de la mascota padre. |
| `name` | `string` | Sí | Nombre de la vacuna o antiparasitario. |
| `category` | `string` | Sí | `'vaccine' \| 'deworming_internal' \| 'deworming_external'`. |
| `appliedDate` | `timestamp \| null` | No | Fecha de aplicación (`null` si está pendiente). |
| `nextDoseDate` | `timestamp \| null` | No | Fecha estimada de refuerzo. |
| `status` | `string` | Sí | `'applied' \| 'scheduled'`. |
| `clinicName` | `string` | No | Clínica o veterinario. |
| `batchNumber` | `string` | No | Lote del biológico/producto. |
| `attachmentUrl` | `string \| null` | No | URL de comprobante/cartilla en Storage. |
| `attachmentPath` | `string \| null` | No | Ruta en Storage. |
| `notes` | `string` | No | Observaciones o reacciones. |
| `createdAt` | `timestamp` | Sí | Creación. |
| `updatedAt` | `timestamp` | Sí | Actualización. |

#### 4. `users/{uid}/pets/{petId}/treatments/{treatmentId}` (Tratamientos y medicamentos)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid` (para `collectionGroup` seguro). |
| `petId` | `string` | Sí | ID de la mascota padre. |
| `medicationName` | `string` | Sí | Nombre del medicamento o terapia (1–80 caracteres). |
| `dosage` | `string` | Sí | Dosis (ej. *"1 tableta"*, *"2.5 ml"*). |
| `frequencyHours` | `number \| null` | No | Intervalo en horas (ej. `8`, `12`, `24`). |
| `scheduleTimes` | `string[]` | No | Horarios sugeridos en formato `HH:mm` (ej. `["08:00", "20:00"]`). |
| `administrationRoute` | `string` | Sí | `'oral' \| 'topical' \| 'injectable' \| 'otic' \| 'ophthalmic' \| 'other'`. |
| `startDate` | `timestamp` | Sí | Inicio del tratamiento. |
| `endDate` | `timestamp \| null` | No | Fin previsto (`null` si es crónico/indefinido). |
| `status` | `string` | Sí | `'active' \| 'completed' \| 'paused'`. |
| `prescribedBy` | `string` | No | Veterinario que recetó. |
| `appointmentId` | `string \| null` | No | Referencia opcional a la consulta donde se recetó. |
| `notes` | `string` | No | Indicaciones (ej. *"Con alimento"*). |
| `createdAt` | `timestamp` | Sí | Creación. |
| `updatedAt` | `timestamp` | Sí | Actualización. |

#### 5. `users/{uid}/pets/{petId}/appointments/{appointmentId}` (Consultas y citas veterinarias)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid` (para `collectionGroup` seguro). |
| `petId` | `string` | Sí | ID de la mascota padre. |
| `title` | `string` | Sí | Motivo de la consulta/cita. |
| `dateTime` | `timestamp` | Sí | Fecha y hora. |
| `clinicName` | `string` | No | Clínica veterinaria. |
| `vetName` | `string` | No | Médico veterinario. |
| `location` | `string` | No | Dirección o referencia. |
| `status` | `string` | Sí | `'scheduled' \| 'completed' \| 'cancelled'`. |
| `diagnosis` | `string` | No | Hallazgos o diagnóstico registrado tras la consulta. |
| `notes` | `string` | No | Indicaciones previas o posteriores. |
| `attachmentUrl` | `string \| null` | No | Receta o estudio adjunto en Storage. |
| `attachmentPath` | `string \| null` | No | Ruta en Storage. |
| `createdAt` | `timestamp` | Sí | Creación. |
| `updatedAt` | `timestamp` | Sí | Actualización. |

#### 6. `users/{uid}/pets/{petId}/feedingPlans/{planId}` (Alimentación y horarios)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid`. |
| `petId` | `string` | Sí | ID de la mascota padre. |
| `foodName` | `string` | Sí | Tipo o marca de alimento (ej. *"Croqueta adulto salmón"*). |
| `foodType` | `string` | Sí | `'dry' \| 'wet' \| 'barf' \| 'homemade' \| 'prescription' \| 'other'`. |
| `portionAmount` | `number` | Sí | Cantidad por toma (`> 0`). |
| `portionUnit` | `string` | Sí | `'g' \| 'ml' \| 'cups' \| 'units'`. |
| `feedingTimes` | `string[]` | Sí | Lista de horarios `HH:mm` (ej. `["07:30", "19:30"]`). |
| `isActive` | `boolean` | Sí | Permite mantener histórico de dietas anteriores. |
| `notes` | `string` | No | Suplementos, hidratación o restricciones. |
| `createdAt` | `timestamp` | Sí | Creación. |
| `updatedAt` | `timestamp` | Sí | Actualización. |

#### 7. `users/{uid}/pets/{petId}/routines/{routineId}` (Rutinas y cuidados)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid` (para `collectionGroup` seguro). |
| `petId` | `string` | Sí | ID de la mascota padre. |
| `title` | `string` | Sí | Nombre de la rutina (ej. *"Paseo matutino"*, *"Baño"*, *"Corte de uñas"*). |
| `category` | `string` | Sí | `'walk' \| 'bath' \| 'grooming' \| 'dental' \| 'exercise' \| 'other'`. |
| `frequency` | `string` | Sí | `'daily' \| 'weekly' \| 'biweekly' \| 'monthly' \| 'custom'`. |
| `intervalDays` | `number \| null` | No | Días entre repeticiones cuando `frequency === 'custom'`. |
| `preferredTime` | `string \| null` | No | Hora sugerida `HH:mm`. |
| `lastCompletedAt` | `timestamp \| null` | No | Última vez que se marcó como realizada. |
| `nextDueAt` | `timestamp \| null` | No | Próxima fecha sugerida. |
| `isActive` | `boolean` | Sí | Activa o pausada. |
| `notes` | `string` | No | Detalles (ej. *"Shampoo hipoalergénico"*). |
| `createdAt` | `timestamp` | Sí | Creación. |
| `updatedAt` | `timestamp` | Sí | Actualización. |

#### 8. `users/{uid}/pets/{petId}/weightEntries/{entryId}` (Seguimiento de peso y evolución)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `ownerUid` | `string` | Sí | Igual a `uid`. |
| `petId` | `string` | Sí | ID de la mascota padre. |
| `weightKg` | `number` | Sí | Peso medido en kilogramos (`> 0` y `< 200`). |
| `recordedAt` | `timestamp` | Sí | Fecha de la medición. |
| `notes` | `string` | No | Contexto (ej. *"En ayunas"*, *"Control trimestral"*). |
| `createdAt` | `timestamp` | Sí | Creación. |

#### 9. `users/{uid}/reminders/{reminderId}` (Recordatorios unificados y calendario)
| Campo | Tipo | Requerido | Descripción |
| :--- | :--- | :--- | :--- |
| `petId` | `string` | Sí | Mascota asociada (para filtrar por mascota y resolver nombre en UI). |
| `targetType` | `string` | Sí | `'pet' \| 'vaccine' \| 'treatment' \| 'appointment' \| 'routine'`. |
| `targetId` | `string \| null` | No | ID del documento origen (`vaccineId`, `treatmentId`, `appointmentId`, `routineId` o `null` si es recordatorio general de la mascota). |
| `title` | `string` | Sí | Título legible del recordatorio. |
| `dueAt` | `timestamp` | Sí | Fecha y hora objetivo del recordatorio. |
| `recurrence` | `string` | Sí | `'none' \| 'daily' \| 'weekly' \| 'monthly' \| 'yearly'`. |
| `status` | `string` | Sí | `'pending' \| 'completed' \| 'dismissed'`. |
| `notes` | `string` | No | Notas breves. |
| `createdAt` | `timestamp` | Sí | Creación. |
| `updatedAt` | `timestamp` | Sí | Actualización. |

### 3.3 Índices compuestos requeridos (`firestore.indexes.json`)

1. **`pets` (subcolección):** `isArchived ASC, name ASC`
2. **`reminders` (subcolección de usuario):** `status ASC, dueAt ASC` y `petId ASC, status ASC, dueAt ASC`
3. **`vaccines` (`COLLECTION_GROUP`):** `ownerUid ASC, nextDoseDate ASC`
4. **`treatments` (`COLLECTION_GROUP`):** `ownerUid ASC, status ASC, startDate DESC`
5. **`appointments` (`COLLECTION_GROUP`):** `ownerUid ASC, status ASC, dateTime ASC`
6. **`routines` (`COLLECTION_GROUP`):** `ownerUid ASC, isActive ASC, nextDueAt ASC`
7. **`weightEntries` (subcolección):** `recordedAt DESC` *(índice simple automático, sin índice compuesto requerido)*

---

## 4. Ejemplos de documentos y relaciones

### 4.1 Diagrama entidad-relación

```mermaid
erDiagram
    USER ||--o{ PET : "posee"
    USER ||--o{ REMINDER : "gestiona en agenda"
    PET ||--o{ VACCINE : "registra"
    PET ||--o{ TREATMENT : "sigue"
    PET ||--o{ APPOINTMENT : "asiste"
    PET ||--o{ FEEDING_PLAN : "tiene"
    PET ||--o{ ROUTINE : "cumple"
    PET ||--o{ WEIGHT_ENTRY : "evoluciona"
    REMINDER }o--o| VACCINE : "targetType=vaccine"
    REMINDER }o--o| TREATMENT : "targetType=treatment"
    REMINDER }o--o| APPOINTMENT : "targetType=appointment"
    REMINDER }o--o| ROUTINE : "targetType=routine"
```

### 4.2 Ejemplos ilustrativos de documentos JSON

**`users/usr_9f8a2b1c/pets/pet_luna_01/treatments/trt_antibiotico_01`**
```json
{
  "ownerUid": "usr_9f8a2b1c",
  "petId": "pet_luna_01",
  "medicationName": "Amoxicilina + Ácido Clavulánico",
  "dosage": "250 mg (1 tableta)",
  "frequencyHours": 12,
  "scheduleTimes": ["08:00", "20:00"],
  "administrationRoute": "oral",
  "startDate": "2026-12-01T08:00:00Z",
  "endDate": "2026-12-08T20:00:00Z",
  "status": "active",
  "prescribedBy": "Dr. Carlos Ruiz",
  "appointmentId": "apt_control_dic",
  "notes": "Administrar después de comer.",
  "createdAt": "2026-12-01T10:20:00Z",
  "updatedAt": "2026-12-01T10:20:00Z"
}
```

**`users/usr_9f8a2b1c/pets/pet_luna_01/feedingPlans/feed_adulto_01`**
```json
{
  "ownerUid": "usr_9f8a2b1c",
  "petId": "pet_luna_01",
  "foodName": "Croqueta Hipoalergénica Salmón",
  "foodType": "dry",
  "portionAmount": 180,
  "portionUnit": "g",
  "feedingTimes": ["07:30", "19:30"],
  "isActive": true,
  "notes": "Sin premios con pollo. Agua fresca disponible todo el día.",
  "createdAt": "2026-12-01T10:25:00Z",
  "updatedAt": "2026-12-01T10:25:00Z"
}
```

**`users/usr_9f8a2b1c/pets/pet_luna_01/routines/rtn_bano_01`**
```json
{
  "ownerUid": "usr_9f8a2b1c",
  "petId": "pet_luna_01",
  "title": "Baño con shampoo dermatológico",
  "category": "bath",
  "frequency": "biweekly",
  "intervalDays": 14,
  "preferredTime": "10:00",
  "lastCompletedAt": "2026-11-20T10:30:00Z",
  "nextDueAt": "2026-12-04T10:00:00Z",
  "isActive": true,
  "notes": "Secar bien las orejas al terminar.",
  "createdAt": "2026-11-20T10:30:00Z",
  "updatedAt": "2026-11-20T10:30:00Z"
}
```

**`users/usr_9f8a2b1c/pets/pet_luna_01/weightEntries/wgt_2026_12`**
```json
{
  "ownerUid": "usr_9f8a2b1c",
  "petId": "pet_luna_01",
  "weightKg": 26.4,
  "recordedAt": "2026-12-01T09:00:00Z",
  "notes": "Control mensual en clínica.",
  "createdAt": "2026-12-01T09:05:00Z"
}
```

**`users/usr_9f8a2b1c/reminders/rem_001`**
```json
{
  "petId": "pet_luna_01",
  "targetType": "vaccine",
  "targetId": "vac_rabia_2026",
  "title": "Refuerzo antirrábica anual",
  "dueAt": "2026-12-10T09:00:00Z",
  "recurrence": "yearly",
  "status": "pending",
  "notes": "Llevar cartilla física.",
  "createdAt": "2026-12-01T10:30:00Z",
  "updatedAt": "2026-12-01T10:30:00Z"
}
```

---

## 5. Seguridad de Firebase Authentication, Firestore y Storage

### 5.1 Firebase Authentication
* **Métodos habilitados:** **Email/Password** (flujo principal universal) y **Google OAuth**.
* **Compatibilidad PWA iOS (`standalone`):** Evitar `signInWithPopup` en móvil/standalone; usar `signInWithRedirect` + `getRedirectResult()` con proxy de dominio en Firebase Hosting (`/__/auth/*`) para evitar bloqueos de cookies de terceros en Safari.
* **Persistencia:** `browserLocalPersistence` para mantener sesión offline.

### 5.2 Protección de `collectionGroup` y Security Rules en Cloud Firestore

Las consultas `collectionGroup` (por ejemplo, `collectionGroup('vaccines')` o `collectionGroup('appointments')`) operan sobre cualquier documento con ese nombre de subcolección en toda la base de datos, por lo que **no pueden depender del segmento `{uid}` de la ruta**. Para protegerlas herméticamente se aplican tres reglas conjuntas:

1. **Denegación global por defecto:** `match /{document=**} { allow read, write: if false; }`.
2. **Reglas por colección en la ruta jerárquica:**
   * **`users/{uid}`:** `allow read, create, update: if request.auth != null && request.auth.uid == uid;` (validando tipos y límites de `displayName`, `preferredLocale`, `reminderLeadDays`).
   * **`users/{uid}/pets/{petId}`:**
     * `allow read, delete: if request.auth != null && request.auth.uid == uid;`
     * `allow create`: exige `request.resource.data.ownerUid == uid`.
     * `allow update`: exige inmutabilidad `request.resource.data.ownerUid == resource.data.ownerUid`.
   * **`users/{uid}/reminders/{reminderId}`:** `allow read, write: if request.auth != null && request.auth.uid == uid;` (validando `targetType`, `status`, `recurrence` y `petId`; no requiere `collectionGroup`).
   * **Subcolecciones de mascota (`vaccines`, `treatments`, `appointments`, `feedingPlans`, `routines`, `weightEntries`):**
     * `allow read, delete: if request.auth != null && request.auth.uid == uid;`
     * `allow create`: `request.auth != null && request.auth.uid == uid && request.resource.data.ownerUid == uid && request.resource.data.petId == petId`.
     * `allow update`: `request.auth != null && request.auth.uid == uid && request.resource.data.ownerUid == resource.data.ownerUid && request.resource.data.petId == resource.data.petId` (inmutabilidad estricta de dueño y mascota en las 6 subcolecciones).
3. **Reglas explícitas para `collectionGroup` (solo lectura acotada por `ownerUid`):**
   * `match /{path=**}/vaccines/{vaccineId}` → `allow read: if request.auth != null && resource.data.ownerUid == request.auth.uid;`
   * `match /{path=**}/treatments/{treatmentId}` → `allow read: if request.auth != null && resource.data.ownerUid == request.auth.uid;`
   * `match /{path=**}/appointments/{appointmentId}` → `allow read: if request.auth != null && resource.data.ownerUid == request.auth.uid;`
   * `match /{path=**}/routines/{routineId}` → `allow read: if request.auth != null && resource.data.ownerUid == request.auth.uid;`
   * *(Nota: `feedingPlans` y `weightEntries` incluyen `ownerUid` por consistencia en la subcolección, pero no habilitan `collectionGroup` porque siempre se consultan por mascota).*
   * **Obligación del cliente:** Toda consulta `collectionGroup` debe incluir `.where('ownerUid', '==', currentUid)`; de lo contrario, Firestore rechazará la consulta completa por no poder demostrar cumplimiento de la regla.

4. **Validación de campos y tamaños:** Validar tipos (`string`, `number`, `timestamp`, `bool`), rangos (`weightKg > 0 && weightKg < 200`, `portionAmount > 0`), enums permitidos y límites de longitud en cadenas (`<= 500` caracteres en notas) para prevenir abuso de almacenamiento.

### 5.3 Firebase Storage Rules y App Check
* **Rutas:** `users/{uid}/pets/{petId}/profile/{fileName}` y `users/{uid}/pets/{petId}/attachments/{fileName}`.
* **Reglas:** `request.auth != null && request.auth.uid == uid`, `request.resource.size < 5 * 1024 * 1024` (5 MB máx.) y `request.resource.contentType.matches('image/(jpeg|png|webp)|application/pdf')`.
* **Compresión en cliente:** Redimensionar imágenes a máx. `1200px` (WebP/JPEG calidad `0.8`) antes de subirlas.
* **App Check:** `ReCaptchaV3Provider` en producción + debug token en desarrollo/emulador.

---

## 6. Estrategia offline y sincronización

PetCare diferencia explícitamente **tres estados de disponibilidad** para dar transparencia total al usuario:

### 6.1 Distinción de estados offline y capacidades Firestore vs. Storage

| Estado | Mecanismo de detección | Comportamiento y representación visual |
| :--- | :--- | :--- |
| **1. Datos sincronizados** | `isOnline() === true`, `snapshot.metadata.fromCache === false` y `snapshot.metadata.hasPendingWrites === false` | Operación normal con servidor. Estado *"Al día"* discreto en Ajustes. |
| **2. Datos en caché local (posiblemente desactualizados)** | `snapshot.metadata.fromCache === true` y `hasPendingWrites === false` | Ocurre sin conexión o antes de completar la primera sincronización con servidor. La UI muestra los datos locales de IndexedDB junto con el banner discreto *"Modo sin conexión (mostrando copia local)"*. |
| **3. Escrituras pendientes** | `snapshot.metadata.hasPendingWrites === true` (cola IndexedDB de Firestore) | Los cambios (incluidos los `WriteBatch`) se reflejan al instante de forma optimista y muestran un badge **"Pendiente de sincronizar"** hasta que el servidor confirma la escritura. |
| **4. Archivos no descargados (sin conexión)** | `isOnline() === false` + recurso de Storage ausente en caché del Service Worker (`ngsw-config.json` `dataGroups`) | **Firebase Storage no posee caché ni cola offline nativa.** `OfflineImageComponent` intercepta `(error)` cuando `!isOnline()` y muestra un **placeholder offline** (*"Foto no descargada en este dispositivo"*). Las descargas de PDFs no cacheados y las **subidas de nuevos archivos** quedan bloqueadas con aviso claro (*"Requiere conexión a internet"*). |

* **Conflictos entre dispositivos:** Cloud Firestore resuelve conflictos de escritura concurrente offline mediante *Last-Write-Wins* (última escritura recibida por el servidor). Para minimizar sobrescrituras accidentales de campos no editados cuando un mismo usuario opera desde dos dispositivos offline, las ediciones parciales usarán **`updateDoc` a nivel de campo** (evitando `setDoc` completo) junto con `updatedAt` de servidor (`serverTimestamp()`).

### 6.2 Configuración técnica de caché
* **Service Worker (`ngsw-config.json`):** `assetGroups` en `prefetch` para el App Shell (`index.html`, JS, CSS, manifest) y `lazy` para iconos; `dataGroups` (`strategy: "performance"`, `maxSize: 80`, `maxAge: "30d"`) para URLs de imágenes de `https://firebasestorage.googleapis.com/**` ya visualizadas.
* **Firestore:** `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`.
* **Actualizaciones (`SwUpdate`):** Detección de `VERSION_READY` para notificar actualización y `Cache-Control: no-cache` para `ngsw.json` e `index.html` en `firebase.json`.

---

## 7. Recordatorios y notificaciones (Enfoque híbrido MVP aprobado)

1. **Alcance MVP (Firebase Spark Plan — sin costo):**
   * **Centro unificado de recordatorios (`/reminders` + Dashboard):** Muestra alertas clasificadas en *Vencidos*, *Hoy*, *Próximos N días* (según `reminderLeadDays` del propietario), vinculadas a mascotas, vacunas, tratamientos, consultas y rutinas.
   * **Exportación estándar `.ics` (`CalendarExportService`):** Desde cualquier cita, próxima vacuna, tratamiento o recordatorio, el usuario puede descargar/abrir un archivo `.ics` compatible con Google Calendar, Apple Calendar y Outlook, delegando las notificaciones nativas del sistema operativo sin necesidad de servidores ni Plan Blaze.
   * **Notificación Web local opcional (en primer plano):** Si la PWA está abierta y el usuario otorga permiso tras un gesto explícito, puede recibir avisos locales para tomas de medicamentos o rutinas del día.
2. **Preparación para Fase posterior (Blaze Plan + FCM):**
   * La estructura de `reminders` ya contempla `dueAt`, `recurrence` y `status`, por lo que añadir en el futuro `users/{uid}/fcmTokens/{tokenId}` + Cloud Function programada será puramente aditivo y no requerirá migrar el modelo principal.

---

## 8. Navegación y experiencia de usuario

### 8.1 Mapa de rutas (`app.routes.ts`)

| Ruta | Feature / Componente | Guard | Propósito |
| :--- | :--- | :--- | :--- |
| `/auth/login`, `/auth/register`, `/auth/forgot-password` | `features/auth` | `publicOnlyGuard` | Acceso y recuperación de cuenta. |
| `/dashboard` | `features/dashboard` | `authGuard` | Resumen diario, alertas, tratamientos activos y rutinas de hoy. |
| `/pets` | `features/pets` | `authGuard` | Listado de múltiples mascotas (activas/archivadas). |
| `/pets/new`, `/pets/:petId/edit` | `features/pets` | `authGuard` | Alta y edición de mascota. |
| `/pets/:petId` | `features/pets` | `authGuard` | Ficha integral con pestañas: *Resumen*, *Historial médico*, *Vacunas*, *Tratamientos*, *Consultas*, *Alimentación*, *Rutinas* y *Peso*. |
| `/pets/:petId/history` | `features/medical-history` | `authGuard` | Línea de tiempo clínica unificada. |
| `/pets/:petId/vaccines` | `features/vaccines` | `authGuard` | Vacunas y desparasitación. |
| `/pets/:petId/treatments` | `features/treatments` | `authGuard` | Tratamientos y medicamentos. |
| `/pets/:petId/appointments` | `features/appointments` | `authGuard` | Consultas veterinarias de la mascota. |
| `/pets/:petId/feeding` | `features/feeding` | `authGuard` | Planes de alimentación y horarios. |
| `/pets/:petId/routines` | `features/routines` | `authGuard` | Rutinas y cuidados. |
| `/pets/:petId/weight` | `features/weight` | `authGuard` | Seguimiento de peso y evolución. |
| `/appointments` | `features/appointments` | `authGuard` | Agenda global de consultas veterinarias. |
| `/reminders` | `features/reminders` | `authGuard` | Recordatorios unificados y vista calendario. |
| `/settings` | `features/settings` | `authGuard` | Perfil del propietario, preferencias (idioma, días de aviso) y estado PWA. |

### 8.2 Navegación adaptativa (Tailwind + CDK)
* **Móvil (`< 768px`):** Barra inferior fija con 5 destinos clave (*Inicio*, *Mascotas*, *Calendario*, *Consultas*, *Ajustes*) + botón de acción rápida contextual.
* **Escritorio/Tablet (`>= 768px`):** Barra lateral fija (*Side Rail*) + cabecera superior.
* **Onboarding PWA:** Captura de `beforeinstallprompt` en Chromium y guía visual paso a paso en Safari iOS cuando `!isStandalone`.

---

## 9. Estructura de directorios y archivos

Proyecto Angular ubicado directamente en **`D:\Alpicaciones W\appweprogres\pet-care\`**:

```text
pet-care/
├── .editorconfig
├── eslint.config.js
├── .firebaserc
├── .gitignore
├── angular.json
├── tailwind.config.js                 # (o configuración CSS v4 según versión instalada en Fase 1)
├── firebase.json                      # Hosting (rewrites + no-cache ngsw), Firestore, Storage, Emulators
├── firestore.indexes.json             # Índices compuestos y collectionGroup
├── firestore.rules                    # Reglas de seguridad Firestore
├── ngsw-config.json                   # Caché App Shell + dataGroups Storage
├── package.json
├── storage.rules                      # Reglas de seguridad Storage
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.spec.json
└── src/
    ├── index.html
    ├── main.ts
    ├── manifest.webmanifest
    ├── styles.css                     # Directivas Tailwind + Design Tokens + estilos CDK overlay
    ├── assets/
    │   └── icons/                     # Iconos PWA (72x72 ... 512x512 + maskable)
    ├── environments/
    │   ├── environment.ts
    │   └── environment.development.ts
    └── app/
        ├── app.component.ts
        ├── app.config.ts              # Providers: Router, ServiceWorker, Firebase modular, LOCALE_ID ('es')
        ├── app.routes.ts
        ├── core/
        │   ├── guards/                # auth.guard.ts, public-only.guard.ts
        │   ├── i18n/                  # locale.service.ts, es.dictionary.ts
        │   ├── models/                # user, pet, vaccine, treatment, appointment, feeding, routine, weight, reminder
        │   └── services/              # auth, pet, vaccine, treatment, appointment, feeding, routine, weight, reminder, storage, calendar-export, network-status, pwa-install, pwa-update
        ├── layout/
        │   ├── app-shell/
        │   ├── bottom-nav/
        │   ├── side-nav/
        │   └── pwa-banners/           # offline-banner, update-toast, ios-install-hint
        ├── shared/
        │   ├── components/            # empty-state, confirm-dialog (CDK), status-badge, sync-status-chip, offline-image
        │   ├── pipes/                 # pet-age, days-until, weight-delta, i18n-label
        │   └── utils/                 # image-compressor.ts, ics-generator.ts, date-helpers.ts
        └── features/
            ├── auth/
            ├── dashboard/
            ├── pets/
            ├── medical-history/
            ├── vaccines/
            ├── treatments/
            ├── appointments/
            ├── feeding/
            ├── routines/
            ├── weight/
            ├── reminders/
            └── settings/
```

---

## 10. Estrategia de pruebas y calidad

1. **Tipado estricto y Linting:** `tsconfig.json` con `strict: true`, `strictTemplates: true` y `eslint` + `angular-eslint`.
2. **Pruebas unitarias:** Lógica de generación `.ics` (`ics-generator.ts`), cálculo de vacunas/tratamientos/rutinas próximas, compresión de imágenes, pipes (`PetAgePipe`, `WeightDeltaPipe`) y formularios reactivos.
3. **Firebase Local Emulator Suite (con Java 22.0.1):**
   * Pruebas de Security Rules con `@firebase/rules-unit-testing`:
     * Verificar aislamiento entre `uidA` y `uidB`.
     * Verificar que `collectionGroup` falle si falta `where('ownerUid', '==', uid)` o si se intenta suplantar `ownerUid`.
     * Verificar rechazo en Storage de archivos `>= 5 MB` o MIME no permitido.
4. **Auditoría Lighthouse (sobre build de producción):** Verificar instalabilidad PWA, respuesta offline `200 OK`, Performance y Accessibility >= 90.

---

## 11. Riesgos y estado de aprobación

### 11.1 Matriz de riesgos actualizada

| Riesgo | Impacto | Probabilidad | Mitigación definida |
| :--- | :--- | :--- | :--- |
| **Fuga de datos en `collectionGroup`** | Crítico | Baja | Campo `ownerUid` obligatorio e inmutable + regla explícita `resource.data.ownerUid == request.auth.uid` + tests en Emulator Suite. |
| **Subida de archivos sin conexión** | Medio | Alta | Bloqueo preventivo cuando `isOnline() === false` + placeholder offline para archivos no cacheados. |
| **Google OAuth en iOS PWA standalone** | Alto | Alta | Email/Password como flujo principal + `signInWithRedirect` vía `/__/auth` en Firebase Hosting. |
| **Caché obsoleto de la PWA** | Alto | Media | `Cache-Control: no-cache` en `ngsw.json` e `index.html` + `PwaUpdateService` (`SwUpdate`). |
| **Consumo de cuota Spark Plan** | Medio | Media | Compresión de imágenes en cliente (`< 5 MB`), consultas acotadas y App Check (`ReCaptchaV3Provider`). |

### 11.2 Estado para iniciar la Fase 1

Todas las decisiones arquitectónicas, funcionales y tecnológicas quedan **definidas y alineadas**:
* **UI:** Tailwind CSS + Angular CDK.
* **Recordatorios:** Enfoque híbrido MVP (Spark Plan + `.ics`), con modelo preparado para FCM futuro.
* **Ubicación:** `D:\Alpicaciones W\appweprogres\pet-care\`.
* **Idioma:** Español inicial + capa i18n preparada.
* **Cobertura funcional:** Las 11 áreas funcionales solicitadas cuentan con rutas, módulos, servicios y esquema Firestore completo sin duplicaciones innecesarias.

> **Listo para aprobación definitiva de la Fase 0.2 antes de ejecutar la Fase 1.**
