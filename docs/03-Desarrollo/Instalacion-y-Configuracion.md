---
tags: [desarrollo, instalacion, entorno, firebase]
estado: vigente
actualizado: 2026-12-02
---

# Instalación y Configuración

## Requisitos del entorno local (verificados)

De acuerdo con [Auditoría del Entorno (Fase 0.1)](../../PETCARE_FASE_0_AUDITORIA_ENTORNO.md) y [package.json](../../package.json):

| Herramienta        | Versión verificada | Notas                                                              |
| :----------------- | :----------------- | :----------------------------------------------------------------- |
| **Node.js**        | `v22.14.0`         | Compatible con Angular 21 (`^20.19.0 \|\| ^22.12.0 \|\| ^24.0.0`). |
| **npm**            | `10.9.2`           | Gestor de paquetes declarado en `packageManager`.                  |
| **Git**            | `2.45.2.windows.1` | Repositorio inicializado en rama `main`.                           |
| **Java (JDK/JRE)** | `22.0.1`           | Requerido para **Firebase Local Emulator Suite**.                  |

## Instalación inicial

Desde la raíz del proyecto (`D:\Alpicaciones W\appweprogres\pet-care\`):

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm start
```

Levanta el servidor de desarrollo en `http://localhost:4200/` usando [environment.development.ts](../../src/environments/environment.development.ts).

## Configuración de Firebase por primera vez

La aplicación está preparada para compilar e iniciarse de forma controlada **incluso antes** de colocar credenciales reales (`FirebaseStatusService.mode() === 'unconfigured'`).

### 1. Qué valores copiar desde Firebase Console

En [Firebase Console](https://console.firebase.google.com/) (Plan **Spark** gratuito), registra una aplicación Web y copia el objeto `firebaseConfig`:

- `apiKey`
- `authDomain`
- `projectId`
- `storageBucket`
- `messagingSenderId`
- `appId`

Habilita en el proyecto de Firebase:

- **Authentication:** proveedores **Correo electrónico/contraseña** y **Google**.
- **Cloud Firestore:** base de datos en modo producción.

### 2. Archivo local que debes completar manualmente

Abre el archivo local **`src/environments/firebase.credentials.ts`** (ignorado por Git en [.gitignore](../../.gitignore); usa [firebase.credentials.example.ts](../../src/environments/firebase.credentials.example.ts) como referencia de estructura) y reemplaza cada valor `PEGA_AQUI_TU_*` por los valores reales de Firebase Console.

> **Seguridad:** Nunca subas `src/environments/firebase.credentials.ts` a Git ni copies credenciales reales en `environment.ts`, `environment.development.ts` o la documentación.

### 3. Servicios preparados vs. servicios pendientes

- **Preparados en Angular (`@angular/fire` + `firebase`):**
  - Inicialización condicional y detección de estado (`FirebaseStatusService`, `providePetCareFirebase`).
  - **Authentication** (`AuthService`: registro, login, logout, recuperación de contraseña, Google OAuth y estado reactivo `user()`).
  - **Cloud Firestore** (`FirestoreBaseService`, modelos iniciales `UserProfile` y `Pet`, caché persistente multi-tab, [firestore.rules](../../firestore.rules) y [firestore.indexes.json](../../firestore.indexes.json)).
- **Pendientes / requieren configuración adicional:**
  - **Firebase Storage:** **no implementado ni habilitado** en esta fase para mantener el proyecto en Plan Spark sin facturación; las fotografías de mascotas quedan pendientes.
  - **Firebase App Check, Cloud Functions, FCM Push y PWA (`@angular/pwa`):** pendientes para fases posteriores.
  - **Guards de ruta y pantallas funcionales:** pendientes de implementar sobre `AuthService`.

### 4. Cómo utilizar Firebase Local Emulator Suite

Con **Java 22.0.1** instalado, puedes iniciar Auth, Firestore y Storage Emulators localmente sin proyecto en la nube ni facturación:

```bash
npm run emulators
```

Puertos configurados en [firebase.json](../../firebase.json):

- **Auth Emulator:** `127.0.0.1:9099`
- **Firestore Emulator:** `127.0.0.1:8080`
- **Storage Emulator:** `127.0.0.1:9199` _(reglas bloqueadas por defecto)_
- **Emulator UI:** `http://127.0.0.1:4000`

Para conectar la app Angular en desarrollo contra los emuladores, cambia `emulators.enabled` a `true` en [environment.development.ts](../../src/environments/environment.development.ts) y ejecuta `npm start`.

### 5. Limitaciones del Plan Spark (gratuito)

- Sin acceso a Cloud Functions ni Cloud Scheduler (las notificaciones push programadas quedan fuera del MVP).
- Firebase Storage no se habilita en esta fase para evitar requisitos de facturación/Blaze; las fotos de mascotas quedan pendientes.
- Cuotas diarias gratuitas en Firestore (lecturas, escrituras y almacenamiento acotado), mitigadas mediante consultas filtradas e índices definidos en `firestore.indexes.json`.

Para consultar todos los scripts npm y reglas de estilo, ver [[Comandos-y-Convenciones]].
