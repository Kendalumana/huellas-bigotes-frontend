import { socketUrl } from '../servicios/conexion.js';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { useAuth } from './AuthContext'; // Traemos la mochila de la sesión

// 1. Creamos la nueva mochila para las notificaciones
const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  // Sacamos al usuario logueado de la mochila de Auth
  const { usuario, token } = useAuth();
  
  const [notificaciones, setNotificaciones] = useState([]);
  const notificacion = notificaciones[0] || null;

  useEffect(() => {
    if (!usuario || !token) return;
    const personaId = usuario.id || usuario.Id;
    if (!personaId) return;

    if (Capacitor.isNativePlatform()) {
      LocalNotifications.requestPermissions().catch(() => {});
    }

    let ws;
    let temporizador;
    let activo = true;
    setNotificaciones([]);

    const conectar = () => {
      ws = new WebSocket(socketUrl(`/ws/notificaciones/${personaId}`, token));
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setNotificaciones(actuales => [...actuales, data]);
          if (Capacitor.isNativePlatform()) {
            LocalNotifications.schedule({
              notifications: [{
                id: Math.floor(Date.now() % 2147483647),
                title: 'Huellas y Bigotes 🐾',
                body: data.mensaje || 'Tienes una nueva notificación.',
                schedule: { at: new Date(Date.now() + 100) },
              }],
            }).catch(() => {});
          }
        } catch {
          console.error('Notificación inválida');
        }
      };
      ws.onclose = () => {
        if (activo) temporizador = setTimeout(conectar, 3000);
      };
    };
    conectar();

    return () => {
      activo = false;
      clearTimeout(temporizador);
      ws?.close();
      setNotificaciones([]);
    };
  }, [usuario?.id, usuario?.Id, token]);

  // Función para cerrar el popup cuando le demos al botón de "Aceptar"
  const cerrarPopup = () => setNotificaciones(actuales => actuales.slice(1));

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
