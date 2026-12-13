import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import api from '../servicios/api';
import { useAuth } from '../contextos/AuthContext';
import { nombreServicio } from '../componentes/suscripciones/nombreServicio';
import { fotoUrl } from '../servicios/conexion.js';

export default function MisMensajes() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [chats, setChats] = useState([]);
  const [tab, setTab] = useState('activos');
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
          const sServicio = nombreServicio(s);
          const sMascota = s.NombreMascota || s.nombre_mascota || `Mascota #${s.mascota_id ?? s.MascotaId ?? ''}`;
          const estado = (s.estado || s.Estado || 'pendiente').toLowerCase();
          
          // Si yo soy el dueño, muestro al cuidador. Si soy el cuidador, muestro al dueño.
          const soyDueno = s.DuenoId === usuario?.id || s.dueno_id === usuario?.id;
          const sOtraPersona = soyDueno 
            ? (s.NombreCuidador || s.nombre_cuidador || 'Cuidador') 
            : (s.NombreDueno || s.nombre_dueno || 'Dueño');
          const sFoto = soyDueno
            ? (s.FotoCuidador || s.foto_cuidador || '')
            : (s.FotoDueno || s.foto_dueno || '');

          const sUltimo = s.UltimoMensaje || s.ultimo_mensaje || (estado === 'pendiente' ? 'Pendiente de aprobación...' : 'Sin mensajes aún');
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
            foto: sFoto,
            servicio: `${sServicio} · ${sMascota}`,
            estado,
            esCuidador: (s.cuidador_id ?? s.CuidadorId) === usuario?.id,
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

  const esActivo = (estado) => ['pendiente', 'activa', 'aprobado'].includes(estado);
  const chatsFiltrados = chats.filter(c => esActivo(c.estado) === (tab === 'activos'));

  const finalizarServicio = async (e, id) => {
    e.stopPropagation();
    try {
      await api.put(`/suscripciones/${id}/estado`, { estado: 'completada' });
      setIntento(i => i + 1);
    } catch {
      alert('No se pudo finalizar el servicio.');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] text-white relative pb-28">
      <header className="sticky top-0 z-40 bg-[var(--color-luna-900)]/80 backdrop-blur-xl border-b border-white/5 pt-10 px-6">
        <h1 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)] mb-3">Mensajes</h1>
        <div className="flex gap-2 mb-[-1px]">
          <button
            onClick={() => setTab('activos')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === 'activos' ? 'border-[var(--color-luna-300)] text-[var(--color-luna-100)]' : 'border-transparent text-white/50'}`}
          >
            En curso
          </button>
          <button
            onClick={() => setTab('concluidos')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${tab === 'concluidos' ? 'border-[var(--color-luna-300)] text-[var(--color-luna-100)]' : 'border-transparent text-white/50'}`}
          >
            Concluidos
          </button>
        </div>
      </header>

      <main className="p-6 max-w-lg mx-auto flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
        {cargando ? (
          <div className="flex flex-col items-center justify-center text-center mt-12 px-6">
            <div className="w-10 h-10 border-4 border-[var(--color-luna-300)] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-sm text-[var(--color-luna-300)] opacity-70">Cargando tus mensajes...</p>
          </div>
        ) : errorCarga ? (
          <div role="alert" className="text-center text-red-200 space-y-3"><p>{errorCarga}</p><button onClick={() => setIntento(i => i + 1)} className="underline">Reintentar</button></div>
        ) : chatsFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-12 px-6">
            <span className="text-6xl mb-4 opacity-50">📭</span>
            <h3 className="text-lg font-bold text-[var(--color-luna-100)] mb-2">
              {tab === 'activos' ? 'Sin servicios en curso' : 'Sin servicios concluidos'}
            </h3>
            <p className="text-sm text-[var(--color-luna-300)] opacity-70">
              {tab === 'activos'
                ? 'Cuando solicites o aceptes un servicio, podrás hablar por aquí.'
                : 'Aquí aparecerán los chats de servicios finalizados o cancelados.'}
            </p>
          </div>
        ) : (
          chatsFiltrados.map((chat) => (
            <div 
              key={chat.id}
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="w-full flex items-center gap-4 bg-white/5 p-4 rounded-3xl border border-white/10 hover:bg-white/10 transition text-left relative overflow-hidden cursor-pointer"
            >
              <div className="w-14 h-14 rounded-full bg-[var(--color-luna-500)] flex items-center justify-center text-lg font-bold shrink-0 overflow-hidden">
                {chat.foto ? (
                  <img src={fotoUrl(chat.foto)} alt={chat.cuidador} className="w-full h-full object-cover" />
                ) : (
                  chat.cuidador.charAt(0)
                )}
              </div>
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-[var(--color-luna-100)]">{chat.cuidador}</span>
                  <span className={`text-[10px] ${chat.unread > 0 ? 'text-[var(--color-luna-300)] font-bold' : 'text-white/40'}`}>{chat.hora}</span>
                </div>
                <span className="text-xs text-[var(--color-luna-300)] font-medium mb-1 truncate">{chat.servicio}</span>
                <p className={`text-sm truncate ${chat.unread > 0 ? 'text-white font-medium' : 'text-white/60'}`}>{chat.ultimoMsj}</p>
                {chat.esCuidador && ['activa', 'aprobado'].includes(chat.estado) && (
                  <button
                    type="button"
                    onClick={(e) => finalizarServicio(e, chat.id)}
                    className="mt-2 self-start px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30"
                  >
                    ✓ Finalizar servicio
                  </button>
                )}
              </div>
              {chat.unread > 0 && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 bg-[var(--color-luna-300)] text-[var(--color-luna-900)] rounded-full flex items-center justify-center text-[10px] font-bold">
                  {chat.unread}
                </div>
              )}
            </div>
          ))
        )}
      </main>
    </div>
  );
}
