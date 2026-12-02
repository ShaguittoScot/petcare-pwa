# PetCare — Fase 0.1: Auditoría del Entorno y Compatibilidad Tecnológica

> **Propósito:** Documentar el estado real del entorno de desarrollo local, definir la matriz de compatibilidad verificada con documentación oficial, y establecer la arquitectura, estrategia PWA y configuración Firebase recomendada para el nuevo proyecto independiente **PetCare** (PWA de gestión de mascotas).
>
> **Restricción cumplida:** Auditoría exclusivamente de lectura. No se instalaron paquetes, no se actualizaron herramientas, no se crearon proyectos en Firebase ni se generaron archivos de código fuente de PetCare.

---

## 1. Herramientas instaladas y versiones detectadas

Verificación realizada directamente sobre el sistema operativo local:

| Herramienta | Estado | Versión / Detalle detectado | Observaciones |
| :--- | :--- | :--- | :--- |
| **Sistema Operativo** | Instalado | `Microsoft Windows 11 Home Single Language` (Build `10.0.26300`, 64 bits / AMD64) | Entorno estándar compatible con todas las herramientas. |
| **Node.js** | Instalado | **`v22.14.0`** (activa por defecto vía `nvm`) | También existen `20.18.0` y `16.20.2` en `nvm`. |
| **npm** | Instalado | **`10.9.2`** | Además instalados globalmente: `corepack@0.31.0`, `pnpm@12.21.0`. |
| **Git** | Instalado | **`git version 2.45.2.windows.1`** | Listo para control de versiones en el nuevo repositorio. |
| **Java (JDK/JRE)** | Instalado | **`22.0.1`** (`Java(TM) SE Runtime Environment 22.0.1+8-16`, 64-Bit Server VM) | También figura `jdk1.8.0_202` en `PATH`. Java es requerido si se usa **Firebase Local Emulator Suite** (Firestore/Auth/Storage emulators). |
| **Angular CLI global (`ng`)** | **No instalado** | No reconocido en `PATH` global | Puede ejecutarse sin instalación global mediante `npx @angular/cli@21` o instalarse globalmente en la Fase 1. |
| **Firebase CLI (`firebase`)** | **No instalado** | No reconocido en `PATH` global | Requerirá instalación global (`firebase-tools`) o vía `npx` cuando se configure Firebase. |

---

## 2. Versiones recomendadas y matriz de compatibilidad

### 2.1 Matriz de compatibilidad oficial (verificada)

De acuerdo con la documentación oficial de **Angular** (`angular.dev`), **AngularFire** (`github.com/angular/angularfire`), **npm** (`npmjs.com`) y **Firebase CLI**:

| Stack / Versión Angular | Estado de soporte (Dic 2026) | Node.js requerido | TypeScript requerido | RxJS requerido | `@angular/fire` compatible | Firebase JS SDK compatible |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Angular 22.x** | Active (hasta jun 2027; LTS jun 2028) | `^22.22.3 \|\| ^24.15.0 \|\| ^26.0.0` | `>=6.0.0 <6.1.0` | `^6.5.3 \|\| ^7.4.0` | `v22` (RC / `@next`) | `v12 (^12.18.0)` o `v13 (^13.0.0)` |
| **Angular 21.x (RECOMENDADO)** | **LTS (hasta junio de 2027)** | **`^20.19.0 \|\| ^22.12.0 \|\| ^24.0.0`** | **`>=5.9.0 <6.0.0`** | **`^6.5.3 \|\| ^7.4.0`** | **`v21` (`21.0.0` estable en npm)** | **`v12`** |
| **Angular 20.x** | LTS finalizando (nov 2026) | `^20.19.0 \|\| ^22.12.0 \|\| ^24.0.0` | `>=5.8.0 <6.0.0` | `^6.5.3 \|\| ^7.4.0` | `v20` | `v11` / `v12` |
| **Angular 19.x** | Fin de active support | `^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0` | `>=5.5.0 <5.9.0` | `^6.5.3 \|\| ^7.4.0` | `v19` | `v11` |

### 2.2 Decisión técnica justificada: **Angular 21 (LTS)**

Se recomienda **Angular 21.x** junto con **`@angular/fire@21.0.0`** y **Firebase JS SDK `v12`** por tres razones verificadas:

1. **Compatibilidad exacta con el Node.js ya instalado (`v22.14.0`):** Angular 21 admite `^22.12.0`, por lo que `v22.14.0` funciona sin actualizar Node. En cambio, Angular 22 exige `>=22.22.3`, lo que fallaría con el entorno actual.
2. **Estabilidad de `@angular/fire`:** La última versión estable publicada en npm es **`@angular/fire` `21.0.0`**, alineada exactamente con Angular 21 y Firebase SDK v12 (mientras que `@angular/fire` v22 se encuentra en fase RC).
3. **Soporte LTS vigente:** Angular 21 cuenta con soporte LTS oficial hasta **junio de 2027**, evitando tanto versiones en fin de vida (Angular 20) como fricciones de ecosistema recién lanzado (Angular 22).

### 2.3 Versiones recomendadas consolidadas para PetCare

| Herramienta / Paquete | Versión recomendada | Justificación |
| :--- | :--- | :--- |
| **Node.js** | `22.14.0` (actual) | Cumple `^22.12.0` para Angular 21 y `>=18.0.0` para `firebase-tools`. |
| **Angular (`@angular/core`, `@angular/cli`)** | `^21.0.0` (21.x LTS) | LTS estable hasta junio 2027; soporte completo de standalone, Vite/esbuild y PWA. |
| **TypeScript** | `~5.9.0` (`>=5.9.0 <6.0.0`) | Rango estricto exigido por Angular 21. |
| **RxJS** | `~7.8.0` (`^7.4.0`) | Rango estándar recomendado para Angular 21. |
| **`@angular/service-worker` y `@angular/pwa`** | `^21.0.0` | Debe coincidir en versión mayor con `@angular/core`. |
| **`@angular/fire`** | `^21.0.0` | Última versión estable en npm; API modular compatible con standalone. |
| **`firebase` (JS SDK)** | `^12.0.0` | Versión requerida por `@angular/fire` 21.x. |
| **`firebase-tools` (Firebase CLI)** | `^15.37.0` (última en npm) | Compatible con Node.js `>=18.0.0`. |

---

## 3. Dependencias propuestas para PetCare

| Categoría | Paquete | Rol en PetCare |
| :--- | :--- | :--- |
| **Core Angular** | `@angular/core`, `@angular/common`, `@angular/router`, `@angular/forms`, `@angular/animations`, `@angular/platform-browser` (`^21.0.0`) | Núcleo de la SPA, enrutamiento, formularios reactivos y animaciones. |
| **PWA** | `@angular/service-worker` (`^21.0.0`), `@angular/pwa` (`^21.0.0` en `devDependencies`/schematics) | Registro de `ngsw-worker.js`, `manifest.webmanifest`, `ngsw-config.json` y `SwUpdate`. |
| **Firebase** | `@angular/fire` (`^21.0.0`), `firebase` (`^12.0.0`) | Auth, Cloud Firestore (con caché offline), Storage, App Check y Messaging (FCM). |
| **Reactividad** | `rxjs` (`~7.8.0`) | Flujos reactivos, combinación de streams y manejo de eventos. |
| **Desarrollo y Calidad** | `@angular/cli`, `@angular-devkit/build-angular` / `@angular/build` (`^21.0.0`), `typescript` (`~5.9.0`), `eslint` + `angular-eslint` | Compilación moderna, linting (reemplaza al obsoleto TSLint) y pruebas unitarias. |

---

## 4. Arquitectura recomendada

```mermaid
flowchart TD
    App["app.config.ts (Providers standalone: Router, Firebase, ServiceWorker)"] --> Router["app.routes.ts (Lazy Loading por feature)"]
    Router -->|"canActivate (Functional Guard)"| Guard["authGuard"]
    Router --> AuthFeature["features/auth/ (Login, Registro)"]
    Router --> PetsFeature["features/pets/ (Listado, Perfil, Vacunas, Citas)"]
    PetsFeature --> CoreServices["core/services/ (AuthService, PetService, StorageService, PwaUpdateService)"]
    CoreServices --> AngularFire["@angular/fire (API Modular v21)"]
    AngularFire --> Firebase["Firebase (Auth, Firestore Offline, Storage, FCM, App Check)"]
    App --> SW["Angular Service Worker (ngsw-worker.js)"]
```

### Evaluación de piezas clave

| Elemento | Ventajas para PetCare | Limitaciones / Consideraciones |
| :--- | :--- | :--- |
| **Angular Standalone Components** | Elimina `NgModule` innecesarios, reduce boilerplate, facilita tree-shaking y permite inyectar providers directamente en `app.config.ts` o por ruta. | Requiere importar explícitamente directivas/pipes en cada componente (aunque es más claro y mantenible). |
| **Angular Router + Lazy Loading** | Carga bajo demanda de módulos funcionales (`loadComponent` / `loadChildren`), mejorando el tiempo de arranque inicial (crítico en PWA móvil). | Las rutas diferidas no se descargan hasta navegar a ellas; conviene configurar `ngsw-config.json` para precachear los chunks esenciales offline. |
| **Reactive Forms** | Validación síncrona/asíncrona tipada (ej. peso de mascota, fechas de vacunación, formatos de archivo), fácil de testear y sin ambigüedades de `ngModel`. | Mayor verbosidad inicial que template-driven forms en formularios triviales. |
| **AngularFire (API modular)** | Tree-shaking real, funciones `provideFirebaseApp`, `provideAuth`, `provideFirestore`, `provideStorage`, `provideAppCheck` compatibles con `app.config.ts`. | **No mezclar con `@angular/fire/compat`**, ni usar versiones desalineadas de `firebase` para evitar errores de instancia `[DEFAULT]`. |
| **Cloud Firestore** | Sincronización en tiempo real, consultas flexibles por dueño (`uid`) y mascota (`petId`), y persistencia offline nativa en IndexedDB. | Requiere diseñar índices compuestos y Security Rules estrictas desde el inicio; las consultas sin índice fallan en runtime. |
| **Firebase Authentication** | Soporte inmediato para Google OAuth y Email/Password sin mantener servidor de sesiones ni hashing propio. | En PWA instaladas (especialmente iOS standalone), `signInWithPopup` puede tener restricciones de ventana; conviene contemplar `signInWithRedirect` o flujo email/password como respaldo. |
| **Firebase Storage** | Almacenamiento seguro de fotos de mascotas y cartillas de vacunación en PDF/imagen con URLs firmadas y reglas por usuario. | Sin caché automático en el SDK de Storage; las imágenes mostradas deben gestionarse vía `ngsw-config.json` (`dataGroups`) o compresión previa en cliente. |
| **Angular Service Worker** | Generación declarativa de caché (`ngsw-config.json`), control de versiones con `SwUpdate` y actualización atómica del App Shell. | Solo funciona en `HTTPS` o `localhost`; requiere verificar `SwUpdate.isEnabled` antes de invocar APIs de actualización. |

---

## 5. Estrategia PWA y compatibilidad entre navegadores

### 5.1 Componentes PWA a implementar en PetCare

1. **Web App Manifest (`src/manifest.webmanifest`):**
   - `name`, `short_name: "PetCare"`, `start_url: "/"`, `display: "standalone"`, `theme_color`, `background_color`.
   - Iconos PNG en `src/assets/icons/` (`72x72`, `96x96`, `128x128`, `144x144`, `152x152`, `192x192`, `384x384`, `512x512`) incluyendo variantes `maskable`.
2. **Service Worker (`@angular/service-worker` + `ngsw-config.json`):**
   - `assetGroups` con estrategia `prefetch` para el App Shell (`index.html`, JS/CSS principales) y `lazy` para `assets/` e iconos.
   - `dataGroups` para recursos externos (ej. imágenes descargadas de Storage o fuentes) con estrategia `performance` o `freshness` según criticidad.
3. **Instalación y Actualización de versiones:**
   - Captura del evento `beforeinstallprompt` (en Chromium) para ofrecer botón de instalación integrado en la UI.
   - Uso de `SwUpdate.versionUpdates` (filtrando `VERSION_READY`) para notificar al usuario y recargar limpiamente cuando exista una nueva versión desplegada.
4. **Funcionamiento Offline y Sincronización de Firestore:**
   - Inicializar Firestore en `app.config.ts` con caché persistente local y gestor multi-pestaña:
     - `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`.
   - Permite leer fichas de mascotas, vacunas y citas sin conexión, y encolar escrituras localmente que se sincronizan automáticamente al recuperar red.
5. **Notificaciones Push (FCM - recordatorios de vacunas/citas):**
   - Integrar `@angular/fire/messaging` + `firebase-messaging-sw.js` (o integración coordinada con el Service Worker) mediante protocolo VAPID y solicitud de permiso explícita tras gesto del usuario.

### 5.2 Limitaciones de compatibilidad entre navegadores

| Navegador / Plataforma | Instalación PWA | Service Worker / Offline | Push Notifications | Limitación crítica a considerar |
| :--- | :--- | :--- | :--- | :--- |
| **Chrome / Edge (Android y Desktop)** | Completa (`beforeinstallprompt`) | Completa | Completa (incluso desde pestaña) | Prompts de notificación abusivos o ignorados repetidamente son bloqueados automáticamente por Chromium. |
| **Firefox (Desktop y Android)** | Parcial / limitada según plataforma | Completa | Completa (Desktop y Android) | En iOS, Firefox usa WebKit y hereda las restricciones de Safari. |
| **Safari en macOS (16+ / Ventura+)** | Dock ("Añadir al Dock") | Completa | Completa (vía APNs) | Requiere HTTPS y gesto del usuario para solicitar permiso de notificaciones. |
| **Safari en iOS / iPadOS** | Manual (Menú Compartir → "Añadir a pantalla de inicio") | Completa (desde iOS 11.3+) | **Solo desde iOS 16.4+ y únicamente si la PWA está instalada en la pantalla de inicio** | **No existe `beforeinstallprompt` ni Web Push en pestaña normal de Safari iOS.** La UI de PetCare debe detectar iOS no standalone y mostrar instrucciones visuales para instalar la app antes de activar recordatorios push. |

---

## 6. Configuración propuesta para Firebase

1. **Authentication:**
   - Habilitar proveedores **Email/Password** y **Google**.
   - Configurar dominios autorizados (`localhost` para desarrollo y dominio de Firebase Hosting para producción).
2. **Cloud Firestore:**
   - Modelo jerárquico aislado por usuario para evitar el problema detectado en el proyecto escolar:
     - `users/{uid}` (perfil del dueño)
     - `users/{uid}/pets/{petId}` (ficha de cada mascota: nombre, especie, raza, fecha nacimiento, fotoUrl)
     - `users/{uid}/pets/{petId}/vaccines/{vaccineId}` (historial y próximas dosis)
     - `users/{uid}/pets/{petId}/appointments/{appointmentId}` (citas veterinarias)
3. **Firebase Storage:**
   - Estructura de rutas por usuario: `users/{uid}/pets/{petId}/{fileName}` para fotos de perfil y documentos veterinarios.
4. **Security Rules (Firestore y Storage):**
   - Regla base obligatoria: `request.auth != null && request.auth.uid == uid` tanto en Firestore como en Storage.
   - En Storage, validar además tamaño máximo de archivo (ej. `< 5 MB`) y `contentType.matches('image/.*|application/pdf')`.
5. **Índices compuestos (`firestore.indexes.json`):**
   - Definir índices compuestos para consultas con filtro + ordenamiento (ej. citas por `status` ordenadas por `date ASC`, o vacunas por `nextDoseDate ASC`).
6. **Firebase App Check:**
   - Configurar `provideAppCheck` con `ReCaptchaV3Provider` en navegador para proteger Firestore y Storage contra tráfico automatizado o clientes no autorizados.
7. **Firebase Hosting (`firebase.json`):**
   - Apuntar `public` a `dist/petcare/browser`, configurar `rewrites` (`"**" -> "/index.html"`) para rutas SPA, y definir cabeceras `Cache-Control: no-cache` para `ngsw.json` y `index.html` (esencial para que el Service Worker detecte actualizaciones).

---

## 7. Riesgos técnicos identificados

1. **Pérdida de sesión / bloqueo de popups en PWA iOS:** `signInWithPopup` suele fallar o abrir Safari externo en modo standalone en iOS. *Mitigación:* ofrecer Email/Password como método principal o `signInWithRedirect` con manejo de estado.
2. **Conflicto entre Service Worker de Angular (`ngsw-worker.js`) y FCM (`firebase-messaging-sw.js`):** Tener dos Service Workers compitiendo en el mismo scope `/` puede romper el caché offline o la recepción de push. *Mitigación:* registrar `firebase-messaging-sw.js` con scope dedicado o unificar el listener de `push` / `notificationclick`.
3. **Caché obsoleto de `ngsw.json` en Hosting:** Si el servidor cachea `ngsw.json` o `index.html`, los usuarios nunca recibirán nuevas versiones. *Mitigación:* regla explícita `no-cache` en `firebase.json`.
4. **Contención de IndexedDB en múltiples pestañas:** Habilitar persistencia sin `persistentMultipleTabManager()` provoca fallos cuando el usuario abre dos pestañas simultáneas. *Mitigación:* incluir `persistentMultipleTabManager()` desde la configuración inicial.
5. **Cuotas gratuitas (Spark Plan) y abuso sin App Check:** Subidas sin límite a Storage o lecturas masivas en Firestore pueden agotar cuota. *Mitigación:* reglas de tamaño/tipo en Storage + App Check + consultas acotadas con `limit()`.
6. **Ausencia de Angular CLI y Firebase CLI globales en el equipo actual:** Puede causar confusión al ejecutar `ng` o `firebase` directamente sin `npx` o sin instalarlos previamente.

---

## 8. Comandos previstos para crear e inicializar el proyecto (Fase 1)

> **Nota:** Estos comandos **no se han ejecutado** en esta fase. Se documentan como guía exacta para la Fase 1.

```bash
# 1. (Opcional) Instalar herramientas CLI globales compatibles con Node 22.14.0
npm install -g @angular/cli@21 firebase-tools

# 2. Crear proyecto Angular 21 con standalone, routing, SCSS/CSS y sin SSR inicial
#    (o usando npx @angular/cli@21 si no se instala globalmente)
ng new petcare --routing --style=css --standalone

# 3. Entrar al directorio del nuevo proyecto
cd petcare

# 4. Agregar soporte oficial PWA (manifest.webmanifest, ngsw-config.json, iconos y ServiceWorkerModule)
ng add @angular/pwa

# 5. Instalar AngularFire 21 y Firebase SDK v12
npm install @angular/fire@^21.0.0 firebase@^12.0.0

# 6. Autenticar e inicializar Firebase Hosting / Firestore / Storage (cuando exista el proyecto en consola)
firebase login
firebase init
```

---

## 9. Documentación oficial consultada

1. **Angular — Version Compatibility (Node.js, TypeScript, RxJS):** `angular.dev` (guía oficial de compatibilidad de versiones y soporte LTS de 24 meses).
2. **Angular — Release Schedule & Versioning:** `angular.dev` (ciclos Active y LTS para Angular 20, 21 y 22).
3. **Angular — Service Worker & PWA (`@angular/pwa`, `ngsw-config.json`, `SwUpdate`):** `angular.dev` (soporte de navegadores, degradación elegante y configuración PWA).
4. **AngularFire (`angular/angularfire`) y npm (`@angular/fire`):** `github.com/angular/angularfire` y `npmjs.com/package/@angular/fire` (versión estable `21.0.0` y compatibilidad con Firebase SDK v12).
5. **Firebase Documentation (`firebase.google.com`):** Persistencia offline en Cloud Firestore (`persistentLocalCache`, `persistentMultipleTabManager`), App Check (`ReCaptchaV3Provider`), Hosting SPA rewrites y requisitos de `firebase-tools` (`Node.js >= 18`, última versión npm `15.37.0`).
6. **Web Push & Safari/iOS PWA Support:** Documentación de Apple WebKit / Safari 16.4+ y especificaciones W3C Push API.
