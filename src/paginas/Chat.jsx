import { socketUrl, fotoUrl } from '../servicios/conexion.js';
import { conectarChat } from '../servicios/conectarChat.js';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Send, Image as ImageIcon, MoreVertical, Check, CheckCheck } from 'lucide-react';
import api from '../servicios/api';
import { useAuth } from '../contextos/AuthContext';
import ModalPerfilPersona from '../componentes/ui/ModalPerfilPersona';

function ImagenChat({ id }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let activa = true;
    let temporal;
    api.get(`/mensajes/${id}/imagen`, { responseType: 'blob' }).then(res => {
      if (!activa) return;
      temporal = URL.createObjectURL(res.data);
      setUrl(temporal);
    }).catch(() => {});
    return () => { activa = false; if (temporal) URL.revokeObjectURL(temporal); };
  }, [id]);
  return url ? <img src={url} alt="Imagen compartida" className="max-w-full max-h-72 rounded-lg" /> : <span>Imagen no disponible o cargando...</span>;
}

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

  const [mensajes, setMensajes] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState('');
  const [errorHistorial, setErrorHistorial] = useState('');
  const [estadoConexion, setEstadoConexion] = useState('conectando');
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [suscripcion, setSuscripcion] = useState(null);
  const [otroUsuario, setOtroUsuario] = useState(null);
  const [mostrarPerfil, setMostrarPerfil] = useState(false); // datos del interlocutor
  const [estadoOtro, setEstadoOtro] = useState(null);
  const mensajesFinRef = useRef(null);
  const imagenRef = useRef(null);

  const enviarImagen = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    e.target.value = '';
    if (archivo.size > 5 * 1024 * 1024) {
      setErrorEnvio('La imagen no puede superar 5 MB.');
      return;
    }
    setEnviando(true);
    setErrorEnvio('');
    try {
      const datos = new FormData();
      datos.append('suscripcion_id', id);
      datos.append('file', archivo);
      const { data } = await api.post('/mensajes/imagen', datos, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMensajes(prev => prev.some(m => m.id === data.id) ? prev : [...prev, {
        id: data.id, texto: data.contenido, remitente: 'yo', leido: data.leido,
        hora: new Date(data.fecha_envio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
    } catch (error) {
      setErrorEnvio(typeof error.response?.data?.detail === 'string' ? error.response.data.detail : 'No se pudo enviar la imagen.');
    } finally { setEnviando(false); }
  };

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
  }, []);

  // ── Cargar suscripción, determinar interlocutor y obtener su estado ───────
  useEffect(() => {
    let vigente = true;
    setOtroUsuario(null);
    setSuscripcion(null);
    const fetchDatos = async () => {
      try {
        const resSusc = await api.get(`/suscripciones/${id}`);
        if (!vigente) return;
        const susc = resSusc.data;
        setSuscripcion(susc);

        // Determinar al interlocutor según los participantes de la solicitud.
        const cuidadorId = susc.CuidadorId || susc.cuidador_id;
        const dueñoId    = susc.DuenoId    || susc.dueno_id || susc.PersonaId || susc.persona_id;

        const otroId = miId === cuidadorId ? dueñoId : miId === dueñoId ? cuidadorId : null;

        if (otroId) {
          try {
            const resOtro = await api.get(`/personas/${otroId}`);
            if (vigente) setOtroUsuario(resOtro.data);

          } catch (errOtro) {
            console.error('Error obteniendo datos del interlocutor', errOtro);
          }
        }
      } catch (err) {
        console.error('Error obteniendo suscripción', err);
      }
    };

    fetchDatos();
    return () => { vigente = false; };
  }, [id, miId]);

  const otroId = otroUsuario?.id ?? otroUsuario?.Id;
  useEffect(() => {
    if (!otroId) return;
    let activo = true;
    let consulta = 0;
    const consultar = async () => {
      const numero = ++consulta;
      try {
        const { data } = await api.get(`/personas/${otroId}/estado`);
        if (activo && numero === consulta) setEstadoOtro(data.en_linea ? 'en_linea' : 'desconectado');
      } catch {
        if (activo && numero === consulta) setEstadoOtro(null);
      }
    };
    setEstadoOtro(null);
    consultar();
    const intervalo = setInterval(consultar, 15000);
    const alVolver = () => { if (document.visibilityState === 'visible') consultar(); };
    document.addEventListener('visibilitychange', alVolver);
    return () => { activo = false; clearInterval(intervalo); document.removeEventListener('visibilitychange', alVolver); };
  }, [otroId]);

  // ── Cargar historial y marcar como leídos ────────────────────────────────
  useEffect(() => {
    if (!miId) return;
    let vigente = true;
    const lecturas = new Set();
    setMensajes([]);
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
          hora: new Date(m.fecha_envio || m.FechaEnvio || m.fecha_creacion || Date.now())
            .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));
        if (!vigente) return;
        setErrorHistorial('');
        setMensajes(prev => [
          ...historial.map(m => lecturas.has(m.id) ? { ...m, leido: true } : m),
          ...prev.filter(m => !historial.some(h => h.id === m.id)),
        ]);
        // Marcar automáticamente los mensajes del otro como leídos
        await marcarComoLeidos(historial);
      } catch (error) {
        console.error('Error cargando el historial de mensajes', error);
        if (vigente) setErrorHistorial('No se pudo cargar el historial. Se volverá a intentar al conectar.');
      }
    };
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    cargarHistorial();
    const alRecibir = (event) => {
      if (!vigente) return;
      const data = JSON.parse(event.data);
      if (data.tipo === 'lectura') {
        lecturas.add(data.id);
        setMensajes(prev => prev.map(m => m.id === data.id ? { ...m, leido: true } : m));
        return;
      }
      const esMio = data.remitente_id === miId || data.persona_id === miId;
      const nuevoMsj = {
        id: data.id || data.Id || (Date.now() + Math.random()),
        texto: data.contenido || data.texto || data.mensaje,
        remitente: esMio ? 'yo' : 'otro',
        leido: lecturas.has(data.id) || Boolean(data.leido),
        hora: new Date(data.fecha_envio || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMensajes(prev => prev.some(m => m.id === nuevoMsj.id) ? prev : [...prev, nuevoMsj]);

      // Si es del otro, marcarlo como leído automáticamente
      if (!esMio && nuevoMsj.id) {
        api.put(`/mensajes/${nuevoMsj.id}/leido`).catch(() => {});
      }
    };

    const desconectar = conectarChat(socketUrl(`/ws/chat/${id}`, token), cargarHistorial, alRecibir, setEstadoConexion);

    return () => {
      vigente = false;
      desconectar();
    };
  }, [id, miId, marcarComoLeidos]);

  // ── Enviar mensaje ───────────────────────────────────────────────────────
  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (enviando || !nuevoMensaje.trim()) return;

    const textoAEnviar = nuevoMensaje;
    setEnviando(true);
    setErrorEnvio('');

    try {
      const res = await api.post(`/mensajes/`, {
        suscripcion_id: parseInt(id),
        contenido: textoAEnviar,
      });
      const enviado = res.data;
      setMensajes(prev => prev.some(m => m.id === enviado.id) ? prev : [...prev, {
        id: enviado.id, texto: enviado.contenido, remitente: 'yo', leido: enviado.leido,
        hora: new Date(enviado.fecha_envio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }]);
      setNuevoMensaje(actual => actual === textoAEnviar ? '' : actual);
    } catch (error) {
      setErrorEnvio('No se pudo enviar. Tu mensaje sigue aquí para reintentarlo.');
    } finally {
      setEnviando(false);
    }
  };

  // ── Datos del encabezado ─────────────────────────────────────────────────
  const nombreOtro  = otroUsuario?.nombre_usuario || otroUsuario?.NombreUsuario || 'Usuario';
  const fotoOtro    = otroUsuario?.foto_perfil    || otroUsuario?.FotoPerfil;
  const inicialOtro = nombreOtro.charAt(0).toUpperCase();

  return (
    <div className="flex flex-col h-[100dvh] bg-[var(--color-luna-900)] text-white relative">

      {/* ── Header del Chat ─────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-3 bg-[var(--color-luna-900)]/90 backdrop-blur-md border-b border-white/10 z-20 sticky top-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-white/10 transition text-[var(--color-luna-300)]"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            type="button"
            onClick={() => otroUsuario && setMostrarPerfil(true)}
            className="flex items-center gap-3 text-left hover:opacity-90 transition cursor-pointer"
          >
            <div className="relative">
              {fotoOtro ? (
                <img
                  src={fotoUrl(fotoOtro)}
                  alt={nombreOtro}
                  className="w-10 h-10 rounded-full object-cover border border-white/10"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[var(--color-luna-500)] flex items-center justify-center text-sm font-bold">
                  {inicialOtro}
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <span className="font-bold font-['Outfit'] text-[var(--color-luna-100)] leading-tight">
                {nombreOtro}
              </span>
              {otroId && <span className="text-[10px] text-white/70">{{ en_linea: 'En línea', desconectado: 'Sin conexión' }[estadoOtro] || 'Estado no disponible'}</span>}
              <span
                className={`text-[10px] font-medium ${
                  estadoConexion === 'conectado' ? 'text-[var(--color-luna-300)]' : 'text-gray-400'
                }`}
              >
                {{ conectado: 'Chat conectado', conectando: 'Conectando chat…', reconectando: 'Reconectando chat…', sin_acceso: 'No se pudo acceder al chat' }[estadoConexion]}
              </span>
            </div>
          </button>
        </div>

        <button className="p-2 rounded-full hover:bg-white/10 transition text-white/70">
          <MoreVertical size={20} />
        </button>
      </header>

      {/* ── Área de Mensajes ─────────────────────────────────────────────── */}
      <main className="min-h-0 flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {(() => {
          const estadoSusc = (suscripcion?.estado || suscripcion?.Estado || '').toLowerCase();
          if (estadoSusc && !['activa', 'aprobado'].includes(estadoSusc)) {
            return (
              <div className="bg-amber-500/10 border-l-4 border-amber-400 text-amber-200 p-4 mb-2 rounded-xl text-sm">
                <p className="font-bold mb-1">
                  {estadoSusc === 'pendiente' ? 'Servicio pendiente de aprobación' : `Servicio ${estadoSusc}`}
                </p>
                <p className="text-amber-100/80">
                  {estadoSusc === 'pendiente'
                    ? 'El chat se habilitará para enviar mensajes cuando el cuidador acepte el servicio.'
                    : 'No se pueden enviar nuevos mensajes en un servicio cerrado.'}
                </p>
              </div>
            );
          }
          return null;
        })()}

        {/* Aviso de seguridad */}
        <div className="text-center my-2">
          <span className="bg-white/5 text-white/50 text-xs px-4 py-1.5 rounded-full">
            Conversación privada del servicio #{id}.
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
                {msj.texto?.startsWith('[imagen-chat]:') ? <ImagenChat id={msj.id} /> : <p className="text-[15px] leading-relaxed">{msj.texto}</p>}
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
        {errorHistorial && <p role="alert" className="text-sm text-amber-300">{errorHistorial}</p>}
        {errorEnvio && <p role="alert">{errorEnvio}</p>}
        <form
          onSubmit={enviarMensaje}
          className="flex items-end gap-2 bg-white/5 rounded-3xl p-1.5 border border-white/10 focus-within:border-[var(--color-luna-300)] transition-colors"
        >
          <input ref={imagenRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={enviarImagen} />
          <button
            type="button"
            disabled={enviando || !['activa', 'aprobado'].includes((suscripcion?.estado || suscripcion?.Estado || '').toLowerCase())}
            onClick={() => imagenRef.current?.click()}
            title="Enviar imagen"
            aria-label="Enviar imagen"
            className="p-3 text-white/70 rounded-full disabled:opacity-30"
          >
            <ImageIcon size={20} />
          </button>

          <input
            type="text"
            disabled={!['activa', 'aprobado'].includes((suscripcion?.estado || suscripcion?.Estado || '').toLowerCase())}
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            placeholder={['activa', 'aprobado'].includes((suscripcion?.estado || suscripcion?.Estado || '').toLowerCase()) ? 'Escribe un mensaje...' : 'Chat disponible al aceptar el servicio'}
            className="flex-1 bg-transparent text-white px-2 py-3 focus:outline-none placeholder:text-white/30 text-sm disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={enviando || !nuevoMensaje.trim()}
            className="p-3 bg-[var(--color-luna-300)] text-[var(--color-luna-900)] rounded-full transition-transform active:scale-90 disabled:opacity-50 disabled:scale-100 shadow-[0_0_10px_rgba(84,172,191,0.4)]"
          >
            <Send size={18} className="ml-0.5" />
          </button>
        </form>
      </footer>
      {mostrarPerfil && (
        <ModalPerfilPersona persona={otroUsuario} onCerrar={() => setMostrarPerfil(false)} />
      )}
    </div>
  );
}
