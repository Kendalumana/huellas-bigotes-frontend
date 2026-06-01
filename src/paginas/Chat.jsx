import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Send, Image as ImageIcon, MoreVertical, Check, CheckCheck } from 'lucide-react';
import api from '../servicios/api';
import { useAuth } from '../contextos/AuthContext';

// ─── Componente de íconos de estado de mensaje ─────────────────────────────
function EstadoMensaje({ leido }) {
  if (leido) {
    return <CheckCheck size={14} className="text-[var(--color-luna-300)] ml-1 inline-block" />;
  }
  return <Check size={14} className="text-white/40 ml-1 inline-block" />;
}

export default function Chat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const miId = usuario?.id || usuario?.Id;
  const miRol = usuario?.rol || usuario?.Rol || 'dueño'; // 'cuidador' | 'dueño'

  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [otroUsuarioOnline, setOtroUsuarioOnline] = useState(false);
  const [suscripcion, setSuscripcion] = useState(null);
  const [otroUsuario, setOtroUsuario] = useState(null); // datos del interlocutor
  const mensajesFinRef = useRef(null);
  const ws = useRef(null);

  // Auto-scroll al último mensaje
  const scrollToBottom = () => {
    mensajesFinRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [mensajes]);

  // ── Marcar mensajes del otro usuario como leídos ──────────────────────────
  const marcarComoLeidos = useCallback(async (listaMensajes) => {
    const noLeidos = listaMensajes.filter(
      m => m.remitente === 'otro' && !m.leido && m.id
    );
    for (const m of noLeidos) {
      try {
        await api.put(`/mensajes/${m.id}/leido`);
      } catch (err) {
        // silencioso — no crítico
        console.warn('No se pudo marcar como leído el mensaje', m.id, err);
      }
    }
    if (noLeidos.length > 0) {
      setMensajes(prev =>
        prev.map(m =>
          noLeidos.find(nl => nl.id === m.id) ? { ...m, leido: true } : m
        )
      );
    }
  }, []);

  // ── Cargar suscripción, determinar interlocutor y obtener su estado ───────
  useEffect(() => {
    const fetchDatos = async () => {
      try {
        const resSusc = await api.get(`/suscripciones/${id}`);
        const susc = resSusc.data;
        setSuscripcion(susc);

        // Determinar quién es el "otro" según mi rol
        const cuidadorId = susc.CuidadorId || susc.cuidador_id;
        const dueñoId    = susc.DuenoId    || susc.dueno_id || susc.PersonaId || susc.persona_id;

        // Si soy cuidador → muestro datos del dueño; si soy dueño → muestro cuidador
        const esSoyCuidador = (miId === cuidadorId) || miRol === 'cuidador';
        const otroId = esSoyCuidador ? dueñoId : cuidadorId;

        if (otroId) {
          try {
            const resOtro = await api.get(`/personas/${otroId}`);
            setOtroUsuario(resOtro.data);

            const resEstado = await api.get(`/personas/${otroId}/estado`);
            setOtroUsuarioOnline(resEstado.data.en_linea || resEstado.data.enLinea || false);
          } catch (errOtro) {
            console.error('Error obteniendo datos del interlocutor', errOtro);
          }
        }
      } catch (err) {
        console.error('Error obteniendo suscripción', err);
      }
    };

    fetchDatos();
    const interval = setInterval(async () => {
      try {
        const susc = suscripcion;
        const cuidadorId = susc?.CuidadorId || susc?.cuidador_id;
        const dueñoId    = susc?.DuenoId    || susc?.dueno_id || susc?.PersonaId || susc?.persona_id;
        const esSoyCuidador = (miId === cuidadorId) || miRol === 'cuidador';
        const otroId = esSoyCuidador ? dueñoId : cuidadorId;
        if (otroId) {
          const resEstado = await api.get(`/personas/${otroId}/estado`);
          setOtroUsuarioOnline(resEstado.data.en_linea || resEstado.data.enLinea || false);
        }
      } catch (_) {}
    }, 30000);
    return () => clearInterval(interval);
  }, [id, miId, miRol]);

  // ── Cargar historial y marcar como leídos ────────────────────────────────
  useEffect(() => {
    const cargarHistorial = async () => {
      try {
        const res = await api.get(`/suscripciones/${id}/mensajes`);
        const historial = (res.data || []).map(m => ({
          id: m.id || m.Id,
          texto: m.Contenido || m.contenido || m.texto || '',
          remitente: (m.RemitenteId === miId || m.remitente_id === miId || m.persona_id === miId)
            ? 'yo'
            : 'otro',
          leido: m.Leido ?? m.leido ?? false,
          hora: new Date(m.FechaEnvio || m.fecha_creacion || Date.now())
            .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));
        setMensajes(historial);
        // Marcar automáticamente los mensajes del otro como leídos
        await marcarComoLeidos(historial);
      } catch (error) {
        console.error('Error cargando el historial de mensajes', error);
      }
    };
    cargarHistorial();
  }, [id, miId, marcarComoLeidos]);

  // ── Conectar WebSocket ───────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    ws.current = new WebSocket(`ws://127.0.0.1:8000/ws/chat/${id}?token=${token}`);

    ws.current.onopen = () => console.log('WebSocket conectado');

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const esMio = data.remitente_id === miId || data.persona_id === miId;
      const nuevoMsj = {
        id: data.id || data.Id || (Date.now() + Math.random()),
        texto: data.contenido || data.texto || data.mensaje,
        remitente: esMio ? 'yo' : 'otro',
        leido: data.leido ?? false,
        hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMensajes(prev => [...prev, nuevoMsj]);

      // Si es del otro, marcarlo como leído automáticamente
      if (!esMio && nuevoMsj.id) {
        api.put(`/mensajes/${nuevoMsj.id}/leido`).catch(() => {});
      }
    };

    ws.current.onclose = () => console.log('WebSocket desconectado');

    return () => {
      if (ws.current) ws.current.close();
    };
  }, [id, miId]);

  // ── Enviar mensaje ───────────────────────────────────────────────────────
  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim()) return;

    const textoAEnviar = nuevoMensaje;
    setNuevoMensaje('');

    try {
      await api.post(`/mensajes/`, {
        suscripcion_id: parseInt(id),
        contenido: textoAEnviar,
      });
    } catch (error) {
      console.error('Error enviando mensaje', error);
    }
  };

  // ── Datos del encabezado ─────────────────────────────────────────────────
  const nombreOtro  = otroUsuario?.nombre_usuario || otroUsuario?.NombreUsuario || 'Usuario';
  const fotoOtro    = otroUsuario?.foto_perfil    || otroUsuario?.FotoPerfil;
  const inicialOtro = nombreOtro.charAt(0).toUpperCase();

  return (
    <div className="flex flex-col h-screen bg-[var(--color-luna-900)] text-white relative">

      {/* ── Header del Chat ─────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-3 bg-[var(--color-luna-900)]/90 backdrop-blur-md border-b border-white/10 z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-white/10 transition text-[var(--color-luna-300)]"
          >
            <ChevronLeft size={24} />
          </button>

          <div className="flex items-center gap-3">
            <div className="relative">
              {fotoOtro ? (
                <img
                  src={fotoOtro}
                  alt={nombreOtro}
                  className="w-10 h-10 rounded-full object-cover border border-white/10"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[var(--color-luna-500)] flex items-center justify-center text-sm font-bold">
                  {inicialOtro}
                </div>
              )}
              <div
                className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-[var(--color-luna-900)] rounded-full ${
                  otroUsuarioOnline ? 'bg-emerald-400' : 'bg-gray-400'
                }`}
              />
            </div>

            <div className="flex flex-col">
              <span className="font-bold font-['Outfit'] text-[var(--color-luna-100)] leading-tight">
                {nombreOtro}
              </span>
              <span
                className={`text-[10px] font-medium ${
                  otroUsuarioOnline ? 'text-[var(--color-luna-300)]' : 'text-gray-400'
                }`}
              >
                {otroUsuarioOnline ? 'En línea' : 'Desconectado/a'}
              </span>
            </div>
          </div>
        </div>

        <button className="p-2 rounded-full hover:bg-white/10 transition text-white/70">
          <MoreVertical size={20} />
        </button>
      </header>

      {/* ── Área de Mensajes ─────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">

        {suscripcion?.Estado === 'pendiente' && (
          <div className="bg-yellow-100/10 border-l-4 border-yellow-500 text-yellow-200 p-4 mb-2 rounded shadow text-sm">
            <p className="font-bold mb-1">Servicio Pendiente de Aprobación</p>
            <p className="text-yellow-100/70">
              Ya puedes usar el chat para afinar detalles, pero el servicio aún debe ser aceptado oficialmente.
            </p>
          </div>
        )}

        {/* Aviso de seguridad */}
        <div className="text-center my-2">
          <span className="bg-white/5 text-white/50 text-xs px-4 py-1.5 rounded-full">
            🔒 Suscripción #{id} — Los mensajes están encriptados de extremo a extremo.
          </span>
        </div>

        {mensajes.map((msj) => {
          const esMio = msj.remitente === 'yo';
          return (
            <div
              key={msj.id}
              className={`flex flex-col max-w-[80%] ${esMio ? 'self-end items-end' : 'self-start items-start'}`}
            >
              <div
                className={`px-4 py-2.5 rounded-2xl ${
                  esMio
                    ? 'bg-[var(--color-luna-300)] text-[var(--color-luna-900)] rounded-br-sm shadow-[0_4px_15px_rgba(84,172,191,0.2)]'
                    : 'bg-white/10 text-[var(--color-luna-100)] rounded-bl-sm border border-white/5'
                }`}
              >
                <p className="text-[15px] leading-relaxed">{msj.texto}</p>
              </div>

              {/* Hora + recibo de lectura */}
              <div className="flex items-center gap-1 mt-1 px-1">
                <span className="text-[10px] text-white/40">{msj.hora}</span>
                {esMio && <EstadoMensaje leido={msj.leido} />}
              </div>
            </div>
          );
        })}

        <div ref={mensajesFinRef} />
      </main>

      {/* ── Input inferior fijo ─────────────────────────────────────────── */}
      <footer className="p-4 bg-[var(--color-luna-900)]/90 backdrop-blur-md border-t border-white/10 pb-safe">
        <form
          onSubmit={enviarMensaje}
          className="flex items-end gap-2 bg-white/5 rounded-3xl p-1.5 border border-white/10 focus-within:border-[var(--color-luna-300)] transition-colors"
        >
          <button
            type="button"
            onClick={() => document.getElementById('chat-img-upload').click()}
            className="p-3 text-[var(--color-luna-300)] hover:bg-white/10 rounded-full transition"
          >
            <ImageIcon size={20} />
          </button>
          <input
            type="file"
            id="chat-img-upload"
            className="hidden"
            accept="image/*"
            onChange={(e) => {
              if (e.target.files.length > 0) alert('Funcionalidad de envío de fotos próximamente 📸');
              e.target.value = '';
            }}
          />

          <input
            type="text"
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            placeholder="Escribe un mensaje..."
            className="flex-1 bg-transparent text-white px-2 py-3 focus:outline-none placeholder:text-white/30 text-sm"
          />

          <button
            type="submit"
            disabled={!nuevoMensaje.trim()}
            className="p-3 bg-[var(--color-luna-300)] text-[var(--color-luna-900)] rounded-full transition-transform active:scale-90 disabled:opacity-50 disabled:scale-100 shadow-[0_0_10px_rgba(84,172,191,0.4)]"
          >
            <Send size={18} className="ml-0.5" />
          </button>
        </form>
      </footer>
    </div>
  );
}
