import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import api from '../servicios/api';
import { useAuth } from '../contextos/AuthContext';

export default function MisMensajes() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [chats, setChats] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const fetchChats = async () => {
      setCargando(true);
      setErrorCarga('');
      try {
        const res = await api.get('/suscripciones/');
        // Cada suscripción es una conversación
        const suscripciones = res.data || [];
        
        // Mapeamos a la estructura de chat
        const chatsFormateados = suscripciones.map(s => {
          const sId = s.Id || s.id;
          const sServicio = s.Servicio || s.servicio || 'Servicio';
          const sMascota = s.NombreMascota || s.nombre_mascota || 'Mascota';
          
          // Si yo soy el dueño, muestro al cuidador. Si soy el cuidador, muestro al dueño.
          const soyDueno = s.DuenoId === usuario?.id || s.dueno_id === usuario?.id;
          const sOtraPersona = soyDueno 
            ? (s.NombreCuidador || s.nombre_cuidador || 'Cuidador') 
            : (s.NombreDueno || s.nombre_dueno || 'Dueño');

          const sUltimo = s.UltimoMensaje || s.ultimo_mensaje || 'Abrir chat y ver mensajes de bienvenida...';
          const sFecha = s.FechaInicio || s.fecha_inicio || '';
          
          let horaFormateada = 'Hoy';
          if (sFecha) {
            try {
              horaFormateada = new Date(sFecha).toLocaleDateString([], { month: 'short', day: 'numeric' });
            } catch (e) {
              horaFormateada = sFecha;
            }
          }

          return {
            id: sId,
            cuidador: sOtraPersona,
            servicio: `${sServicio} para ${sMascota}`,
            ultimoMsj: sUltimo,
            hora: horaFormateada,
            unread: 0
          };
        });

        setChats(chatsFormateados);
      } catch (error) {
        console.error("Error al obtener los chats/suscripciones", error);
        setErrorCarga('No se pudieron cargar los mensajes. Revisá la conexión e intentá de nuevo.');
      } finally {
        setCargando(false);
      }
    };

    fetchChats();
  }, [intento, usuario?.id]);

  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] text-white relative pb-28">
      <header className="sticky top-0 z-40 bg-[var(--color-luna-900)]/80 backdrop-blur-xl border-b border-white/5 pt-10 px-6 pb-4">
        <h1 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">Mensajes</h1>
      </header>

      <main className="p-6 max-w-lg mx-auto flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
        {cargando ? (
          <div className="flex flex-col items-center justify-center text-center mt-12 px-6">
            <div className="w-10 h-10 border-4 border-[var(--color-luna-300)] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-sm text-[var(--color-luna-300)] opacity-70">Cargando tus mensajes...</p>
          </div>
        ) : errorCarga ? (
          <div role="alert" className="text-center text-red-200 space-y-3"><p>{errorCarga}</p><button onClick={() => setIntento(i => i + 1)} className="underline">Reintentar</button></div>
        ) : chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-12 px-6">
            <span className="text-6xl mb-4 opacity-50">📭</span>
            <h3 className="text-lg font-bold text-[var(--color-luna-100)] mb-2">Bandeja Vacía</h3>
            <p className="text-sm text-[var(--color-luna-300)] opacity-70">
              Aún no tienes mensajes. Cuando solicites un servicio, podrás hablar con el cuidador por aquí.
            </p>
          </div>
        ) : (
          chats.map((chat) => (
            <button 
              key={chat.id}
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="w-full flex items-center gap-4 bg-white/5 p-4 rounded-3xl border border-white/10 hover:bg-white/10 transition text-left relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-full bg-[var(--color-luna-500)] flex items-center justify-center text-lg font-bold shrink-0">
                {chat.cuidador.charAt(0)}
              </div>
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-[var(--color-luna-100)]">{chat.cuidador}</span>
                  <span className={`text-[10px] ${chat.unread > 0 ? 'text-[var(--color-luna-300)] font-bold' : 'text-white/40'}`}>{chat.hora}</span>
                </div>
                <span className="text-xs text-[var(--color-luna-300)] font-medium mb-1 truncate">{chat.servicio}</span>
                <p className={`text-sm truncate ${chat.unread > 0 ? 'text-white font-medium' : 'text-white/60'}`}>{chat.ultimoMsj}</p>
              </div>
              {chat.unread > 0 && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 bg-[var(--color-luna-300)] text-[var(--color-luna-900)] rounded-full flex items-center justify-center text-[10px] font-bold">
                  {chat.unread}
                </div>
              )}
            </button>
          ))
        )}
      </main>
    </div>
  );
}
