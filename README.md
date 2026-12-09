# Huellas y Bigotes: frontend

Aplicación React, Vite e Ionic para gestionar mascotas, solicitudes y conversaciones. Necesita el backend de FastAPI en ejecución.

## Contexto del proyecto

La carpeta personal [contexto_personal](../contexto_personal/) contiene la [guía para agentes](../contexto_personal/AGENTS.md), el [contexto técnico](../contexto_personal/CONTEXTO.md), los [requerimientos](../contexto_personal/REQUERIMIENTOS.md) y las [decisiones](../contexto_personal/DECISIONES.md). Está fuera de este repositorio: al clonar solo el frontend, hay que obtenerla por separado.

## Iniciar en Windows

En una terminal desde `huellas-bigotes-backend`:

```powershell
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

En otra terminal desde `huellas-bigotes-frontend`:

```powershell
npm install
npm run dev
```

Abre la dirección que indique Vite. Para verificar la compilación ejecuta `npm run build`. Si el backend aún no está instalado, consulta su README. Para Android consulta [ANDROID.md](ANDROID.md).
