# Preparación para Android

La configuración de Capacitor usa `dist` como carpeta del frontend compilado. El identificador `com.huellasybigotes.app` es provisional y debe definirse antes de publicar la aplicación.

## Requisitos

- Node.js y Android Studio instalados.
- Android SDK instalado desde el administrador de SDK de Android Studio.
- Acceso a internet para descargar Capacitor y las dependencias de Android.
- Una dirección del backend accesible desde el teléfono o emulador. La dirección `localhost` dentro de Android apunta al propio dispositivo, no a la computadora.

## Preparar el proyecto

En una terminal dentro de `huellas-bigotes-frontend`:

```powershell
npm install @capacitor/core@^8 @capacitor/android@^8
npm install -D @capacitor/cli@^8
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

`cap add android` se ejecuta una sola vez. Después de modificar el frontend, volvé a compilar y ejecutá `npx cap sync android`.

## Conexión al backend

Antes de compilar, configurá `VITE_API_URL` con la dirección HTTPS real del backend accesible desde Android. Por ejemplo, en PowerShell:

```powershell
$env:VITE_API_URL = 'https://direccion-del-backend'
npm run build
npx cap sync android
```

La misma dirección se utiliza para la API, las fotos existentes de perfiles y mascotas, y el WebSocket del chat. El backend debe estar encendido y ser accesible desde Android. Para conexiones HTTP de desarrollo se necesita configurar el proyecto Android para permitir tráfico sin cifrar; no se debe asumir que funcionará automáticamente.

El envío de fotos en el chat está implementado. Una vez instalado el SDK y generado el proyecto Android, hay que probar la API, las fotos y el chat en un emulador o dispositivo.
