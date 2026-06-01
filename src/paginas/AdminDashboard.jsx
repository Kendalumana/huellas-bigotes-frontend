import React, { useState, useEffect } from 'react';
import { useAuth } from '../contextos/AuthContext';
import api from '../servicios/api';
import { useNavigate } from 'react-router-dom';

const TABS = ['solicitudes', 'mensajes', 'usuarios', 'ganancias'];

const ESTADO_COLOR = {
  pendiente: 'text-yellow-400',
  activa:    'text-green-400',
  rechazada: 'text-red-400',
  completada:'text-blue-400',
  cancelada: 'text-gray-400',
};

export default function AdminDashboard() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [tabActiva, setTabActiva] = useState('solicitudes');

  const [solicitudes, setSolicitudes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [chats, setChats] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setCargando(true);
    try {
      const [resSusc, resUsers] = await Promise.all([
        api.get('/suscripciones/'),
        api.get('/personas/?limit=100'),
      ]);

      const susc = resSusc.data || [];

      // Solicitudes ordenadas: pendiente primero
      setSolicitudes([...susc].sort((a, b) => {
        if (a.Estado === 'pendiente' && b.Estado !== 'pendiente') return -1;
        if (a.Estado !== 'pendiente' && b.Estado === 'pendiente') return 1;
        return 0;
      }));

      // Chats: solo suscripciones activas
      setChats(susc.filter(s => s.Estado === 'activa').map(s => ({
        id: s.Id,
        titulo: `${s.Servicio || 'Servicio'} — Mascota ID ${s.MascotaId}`,
        dueno: s.NombreDueno || s.nombre_dueno || `Dueño #${s.DuenoId}`,
        fecha: s.FechaInicio ? new Date(s.FechaInicio).toLocaleDateString([], { month: 'short', day: 'numeric' }) : '',
      })));

      setUsuarios(resUsers.data || []);
    } catch (err) {
      console.error('Error cargando datos admin:', err);
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstado = async (id, estado) => {
    try {
      await api.put(`/suscripciones/${id}/estado`, { estado });
      fetchData();
    } catch (err) {
      console.error('Error cambiando estado:', err);
      alert('No se pudo actualizar. Reintenta.');
    }
  };

  const eliminarSusc = async (id) => {
    if (!window.confirm('¿Eliminar esta suscripción permanentemente?')) return;
    try {
      await api.delete(`/suscripciones/${id}`);
      fetchData();
    } catch { alert('Error al eliminar suscripción.'); }
  };

  const eliminarUsuario = async (id) => {
    if (!window.confirm('¿Eliminar a este usuario permanentemente?')) return;
    try {
      await api.delete(`/personas/${id}`);
      fetchData();
    } catch { alert('No se pudo eliminar el usuario.'); }
  };

  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] text-white flex flex-col">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-luna-900)]/90 backdrop-blur-xl border-b border-white/10 px-6 pt-10 pb-4">
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-['Outfit'] font-bold text-[var(--color-sol-400)]">
              🐾 Panel Admin
            </h1>
            <p className="text-sm text-[var(--color-luna-300)] mt-0.5">
              Hola, {usuario?.PrimerNombre || usuario?.NombreCompleto || 'Maggie'} 👋
            </p>
          </div>
          <button
            onClick={logout}
            className="text-sm bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg font-bold hover:bg-red-500 hover:text-white transition-all"
          >
            Salir
          </button>
        </div>

        {/* Tabs */}
        <nav className="max-w-3xl mx-auto flex gap-1 mt-4 overflow-x-auto pb-1">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setTabActiva(tab)}
              className={`px-4 py-1.5 rounded-full font-['Outfit'] font-bold text-sm capitalize whitespace-nowrap transition-all ${
                tabActiva === tab
                  ? 'bg-[var(--color-sol-500)] text-[var(--color-luna-900)]'
                  : 'text-[var(--color-luna-300)] hover:text-white hover:bg-white/10'
              }`}
            >
              {tab === 'solicitudes' && `📋 ${tab}`}
              {tab === 'mensajes'    && `💬 ${tab}`}
              {tab === 'usuarios'   && `👥 ${tab}`}
              {tab === 'ganancias'  && `💰 ${tab}`}
            </button>
          ))}
        </nav>
      </header>

      {/* Contenido */}
      <main className="flex-1 px-4 py-6 max-w-3xl mx-auto w-full">
        {cargando ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-[var(--color-sol-500)] border-t-transparent rounded-full animate-spin" />
            <p className="text-[var(--color-luna-300)] text-sm">Cargando datos...</p>
          </div>
        ) : (
          <>
            {/* ── SOLICITUDES ── */}
            {tabActiva === 'solicitudes' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[var(--color-luna-100)]">
                  Solicitudes de Cuidado
                  <span className="ml-2 text-xs bg-yellow-400/20 text-yellow-300 px-2 py-0.5 rounded-full">
                    {solicitudes.filter(s => s.Estado === 'pendiente').length} pendientes
                  </span>
                </h2>

                {solicitudes.length === 0 ? (
                  <EmptyState emoji="📭" msg="No hay solicitudes aún." />
                ) : solicitudes.map(sol => (
                  <div key={sol.Id} className="bg-[var(--color-luna-800)] rounded-2xl border border-white/10 p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-[var(--color-sol-300)]">
                          {sol.Servicio || 'Servicio'} — Mascota #{sol.MascotaId}
                        </p>
                        <p className="text-xs text-[var(--color-luna-300)] mt-0.5">
                          Dueño #{sol.DuenoId} &nbsp;|&nbsp;
                          {new Date(sol.FechaInicio).toLocaleDateString()} → {new Date(sol.FechaFin).toLocaleDateString()}
                        </p>
                        {sol.Notas && (
                          <p className="text-xs text-[var(--color-luna-400)] italic mt-1">"{sol.Notas}"</p>
                        )}
                      </div>
                      <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-white/5 ${ESTADO_COLOR[sol.Estado] || 'text-white'}`}>
                        {sol.Estado}
                      </span>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      {sol.Estado === 'pendiente' && (
                        <>
                          <ActionBtn color="green" onClick={() => cambiarEstado(sol.Id, 'activa')}>✓ Aceptar</ActionBtn>
                          <ActionBtn color="red"   onClick={() => cambiarEstado(sol.Id, 'rechazada')}>✗ Rechazar</ActionBtn>
                        </>
                      )}
                      {sol.Estado === 'activa' && (
                        <ActionBtn color="teal" onClick={() => navigate(`/chat/${sol.Id}`)}>💬 Ir al Chat</ActionBtn>
                      )}
                      <ActionBtn color="gray" onClick={() => eliminarSusc(sol.Id)}>🗑 Eliminar</ActionBtn>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── MENSAJES ── */}
            {tabActiva === 'mensajes' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[var(--color-luna-100)]">
                  Chats Activos
                  <span className="ml-2 text-xs bg-green-400/20 text-green-300 px-2 py-0.5 rounded-full">
                    {chats.length} activos
                  </span>
                </h2>

                {chats.length === 0 ? (
                  <EmptyState emoji="💬" msg="No hay chats activos aún. Acepta una solicitud para abrir el chat." />
                ) : chats.map(chat => (
                  <button
                    key={chat.id}
                    onClick={() => navigate(`/chat/${chat.id}`)}
                    className="w-full flex items-center gap-4 bg-[var(--color-luna-800)] p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition text-left"
                  >
                    <div className="w-12 h-12 rounded-full bg-[var(--color-sol-500)]/20 flex items-center justify-center text-xl shrink-0">
                      🐾
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-bold text-[var(--color-luna-100)] truncate">{chat.titulo}</p>
                      <p className="text-xs text-[var(--color-luna-300)] truncate">Dueño: {chat.dueno}</p>
                    </div>
                    <span className="text-xs text-[var(--color-luna-400)] shrink-0">{chat.fecha}</span>
                  </button>
                ))}
              </div>
            )}

            {/* ── USUARIOS ── */}
            {tabActiva === 'usuarios' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[var(--color-luna-100)]">
                  Gestión de Usuarios
                  <span className="ml-2 text-xs bg-white/10 text-[var(--color-luna-300)] px-2 py-0.5 rounded-full">
                    {usuarios.length} registrados
                  </span>
                </h2>

                {usuarios.length === 0 ? (
                  <EmptyState emoji="👥" msg="No hay usuarios registrados." />
                ) : usuarios.map(u => (
                  <div key={u.Id} className="bg-[var(--color-luna-800)] rounded-2xl border border-white/10 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-full bg-[var(--color-luna-600)] flex items-center justify-center text-lg shrink-0">
                        {(u.NombreCompleto || u.PrimerNombre || u.NombreUsuario || '?').charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <p className="font-bold text-[var(--color-luna-100)] truncate">
                          {u.NombreCompleto || u.PrimerNombre || u.NombreUsuario}
                        </p>
                        <p className="text-xs text-[var(--color-luna-400)]">
                          ID {u.Id} &nbsp;·&nbsp;
                          <span className={`font-bold ${(u.Rol || '').toLowerCase() === 'admin' ? 'text-[var(--color-sol-400)]' : 'text-[var(--color-luna-300)]'}`}>
                            {u.Rol || 'dueno'}
                          </span>
                          &nbsp;·&nbsp; {u.CorreoElectronico}
                        </p>
                      </div>
                    </div>
                    {u.Id !== usuario?.Id && (
                      <button
                        onClick={() => eliminarUsuario(u.Id)}
                        className="shrink-0 px-3 py-1.5 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg font-bold text-sm transition-colors"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ── GANANCIAS ── */}
            {tabActiva === 'ganancias' && (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <span className="text-7xl">💰</span>
                <h2 className="text-2xl font-bold text-[var(--color-sol-400)] font-['Outfit']">Próximamente</h2>
                <p className="text-[var(--color-luna-300)] text-center max-w-xs">
                  Aquí podrás ver y gestionar todas tus ganancias. ¡Muy pronto!
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

// ── Componentes helper ──────────────────────────────────────────────────

function EmptyState({ emoji, msg }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <span className="text-5xl opacity-40">{emoji}</span>
      <p className="text-[var(--color-luna-300)] text-sm">{msg}</p>
    </div>
  );
}

const BTN_STYLES = {
  green: 'bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white',
  red:   'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white',
  teal:  'bg-[var(--color-sol-500)]/20 text-[var(--color-sol-400)] hover:bg-[var(--color-sol-500)] hover:text-[var(--color-luna-900)]',
  gray:  'bg-white/10 text-[var(--color-luna-300)] hover:bg-white/20 hover:text-white',
};

function ActionBtn({ color = 'gray', onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${BTN_STYLES[color]}`}
    >
      {children}
    </button>
  );
}
