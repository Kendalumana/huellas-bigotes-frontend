# 🐾 Huellas y Bigotes

¡Hola, amor! ❤️ Este es el manual paso a paso para encender nuestra página. 
El proyecto está dividido en dos partes que deben funcionar al mismo tiempo: el **Backend** (el cerebro que guarda los datos) y el **Frontend** (la página visual que tú ves).

Sigue estos pasos en orden para encender todo:

---

## 🧠 Paso 1: Encender el Backend (Base de Datos)

1. Abre Visual Studio Code y abre una **Terminal nueva**.
2. Asegúrate de estar dentro de la carpeta del backend escribiendo este comando (si ya estás ahí, sáltate este paso):
   ```bash
   cd huellas-bigotes-backend
Enciende el entorno virtual (esto carga las herramientas de Python):

Bash
.\venv\Scripts\activate
(Sabrás que funcionó si ves un (venv) verde al inicio de la línea).

Arranca el servidor con este comando:

Bash
uvicorn main:app --reload
¡Listo! El backend está corriendo. Puedes ver el panel de control (Swagger) abriendo este enlace en tu navegador:
👉 https://www.google.com/search?q=http://127.0.0.1:8000/docs

🎨 Paso 2: Encender el Frontend (La Página Visual)
Importante: Deja la terminal del backend corriendo. No la cierres. Abre una segunda terminal en Visual Studio Code (puedes darle al botón de +).

Entra a la carpeta del frontend escribiendo esto:

Bash
cd huellas-bigotes-frontend
(Solo la primera vez o si hay errores) Instala las librerías necesarias:

Bash
npm install
Arranca la página web con este comando:

Bash
npm run dev
Te aparecerá un enlace en la terminal. Dale Ctrl + Clic o ábrelo manualmente en tu navegador:
👉 http://localhost:5173/

🛑 Cómo apagar todo
Cuando termines de trabajar, ve a cada una de las dos terminales, haz clic adentro y presiona Ctrl + C