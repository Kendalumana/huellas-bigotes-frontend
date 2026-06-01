import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext'; // Traemos la mochila de la sesión

// 1. Creamos la nueva mochila para las notificaciones
const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  // Sacamos al usuario logueado de la mochila de Auth
  const { usuario, token } = useAuth();
  
  const [notificacion, setNotificacion] = useState(null);

  useEffect(() => {
    if (!usuario || !token) return;
    const personaId = usuario.id || usuario.Id;
    if (!personaId) return;

    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/notificaciones/${personaId}?token=${token}`);

    // Cuando se conecta con éxito:
    ws.onopen = () => console.log("📡 Walkie-talkie conectado para:", usuario.nombre_usuario);

    // 3. Cuando el backend nos grita por el walkie-talkie:
    ws.onmessage = (event) => {
      // Leemos el mensaje que nos mandó el backend
      const data = JSON.parse(event.data);
      console.log("¡Mensaje recibido!", data);
      
      // Guardamos el mensaje en el estado, eso hará que el popup aparezca
      setNotificacion(data);
    };

    // Si se desconecta:
    ws.onclose = () => console.log("🔇 Walkie-talkie apagado");

    // 4. Regla de limpieza: Si el usuario cierra sesión, apagamos el walkie-talkie
    return () => ws.close();
  }, [usuario]); // Esto se vuelve a ejecutar si el usuario cambia

  // Función para cerrar el popup cuando le demos al botón de "Aceptar"
  const cerrarPopup = () => setNotificacion(null);

  return (
    <NotificationContext.Provider value={{ notificacion }}>
      {children}

      {/* 5. EL POPUP MÁGICO: Solo se dibuja si "notificacion" tiene algo adentro */}
      {notificacion && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-[var(--color-luna-900)] p-6 rounded-2xl shadow-2xl text-center max-w-sm w-full mx-4 border border-[var(--color-luna-300)] transform transition-all">
            <div className="text-5xl mb-4 animate-bounce">🐾</div>
            <h3 className="text-xl font-bold text-white mb-2">¡Aviso importante!</h3>
            
            {/* Mostramos el texto que mandó el backend */}
            <p className="text-gray-300 mb-6">
              {notificacion.mensaje || "Tienes una nueva notificación."}
            </p>
            
            <button
              onClick={cerrarPopup}
              className="bg-[var(--color-luna-300)] text-[var(--color-luna-900)] font-bold py-3 px-6 rounded-full w-full hover:bg-opacity-90 transition-colors"
            >
              ¡Entendido!
            </button>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

// Herramienta para que cualquier pantalla pueda usar esta mochila si lo necesita
export const useNotification = () => useContext(NotificationContext);