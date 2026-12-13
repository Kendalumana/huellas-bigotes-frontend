import { nombreServicio } from '../componentes/suscripciones/nombreServicio';
import AdministrarTarifas from '../componentes/suscripciones/AdministrarTarifas';
import ModalPerfilPersona from '../componentes/ui/ModalPerfilPersona';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contextos/AuthContext';
import api from '../servicios/api';

const TABS = ['solicitudes', 'actividad', 'mensajes', 'usuarios', 'tarifas', 'ganancias'];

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
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [usuarioAEliminar, setUsuarioAEliminar] = useState(null);
  const [usuarioDetalle, setUsuarioDetalle] = useState(null);
  const [eliminando, setEliminando] = useState(false);
  const solicitudesActivas = solicitudes.filter(s => (s.estado || s.Estado || '').toLowerCase() === 'activa');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setCargando(true);
    setErrorCarga('');
    try {
      const [resSusc, resUsers] = await Promise.all([
        api.get('/suscripciones/'),
        api.get('/personas/administracion?limit=100'),
      ]);

      const susc = resSusc.data || [];

      // Solicitudes ordenadas: pendiente primero
      setSolicitudes([...susc].sort((a, b) => {
        const ea = (a.estado || a.Estado || '').toLowerCase();
        const eb = (b.estado || b.Estado || '').toLowerCase();
        if (ea === 'pendiente' && eb !== 'pendiente') return -1;
        if (ea !== 'pendiente' && eb === 'pendiente') return 1;
        return 0;
      }));

      setUsuarios(resUsers.data || []);
    } catch (err) {
      console.error('Error cargando datos admin:', err);
      setErrorCarga('No se pudieron cargar los datos de administración. Revisá la conexión e intentá de nuevo.');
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

  const confirmarEliminarUsuario = async () => {
    if (!usuarioAEliminar) return;
    setEliminando(true);
    try {
      await api.delete(`/personas/${usuarioAEliminar.id}`);
      setUsuarioAEliminar(null);
      fetchData();
    } catch (error) {
      const detalle = error.response?.data?.detail;
      alert(typeof detalle === 'string' ? detalle : 'No se pudo eliminar el usuario.');
    } finally {
      setEliminando(false);
    }
  };

  const cambiarRol = async (id, rol) => {
    try {
      const { data } = await api.put(`/personas/${id}`, { rol });
      setUsuarios(actuales => actuales.map(persona => persona.id === id ? data : persona));
    } catch {
      alert('No se pudo cambiar el rol.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--color-luna-900)] text-white flex flex-col overflow-y-auto pb-24">

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-luna-900)]/90 backdrop-blur-xl border-b border-white/10 px-6 pt-10 pb-4">
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-['Outfit'] font-bold text-[var(--color-sol-400)]">
              🐾 Panel Admin
            </h1>
            <p className="text-sm text-[var(--color-luna-300)] mt-0.5">
              Hola, {usuario?.PrimerNombre || usuario?.NombreCompleto || usuario?.nombre_usuario || usuario?.NombreUsuario} 👋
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
        <nav className="max-w-3xl mx-auto grid grid-cols-2 min-[420px]:grid-cols-4 gap-1 mt-4 pb-1">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setTabActiva(tab)}
              className={`min-h-11 px-2 rounded-full font-['Outfit'] font-bold text-sm capitalize whitespace-nowrap transition-all ${
                tabActiva === tab
                  ? 'bg-[var(--color-sol-500)] text-[var(--color-luna-900)]'
                  : 'text-[var(--color-luna-300)] hover:text-white hover:bg-white/10'
              }`}
            >
              {tab}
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
        ) : errorCarga ? (
          <div role="alert" className="text-center text-red-200 space-y-3"><p>{errorCarga}</p><button onClick={fetchData} className="underline">Reintentar</button></div>
        ) : (
          <>
            {/* ── SOLICITUDES ── */}
            {tabActiva === 'solicitudes' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[var(--color-luna-100)]">
                  Solicitudes de Cuidado
                  <span className="ml-2 text-xs bg-yellow-400/20 text-yellow-300 px-2 py-0.5 rounded-full">
                    {solicitudes.filter(s => (s.estado || s.Estado || '').toLowerCase() === 'pendiente').length} pendientes
                  </span>
                </h2>

                <p className="text-xs text-[var(--color-luna-300)]">Las solicitudes se conservan para proteger el historial y los mensajes.</p>
                {solicitudes.length === 0 ? (
                  <EmptyState emoji="📭" msg="No hay solicitudes aún." />
                ) : solicitudes.map(sol => {
                  const solId = sol.id ?? sol.Id;
                  const solEstado = (sol.estado || sol.Estado || '').toLowerCase();
                  return (
                  <div key={solId} className="bg-[var(--color-luna-800)] rounded-2xl border border-white/10 p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-[var(--color-sol-300)]">
                          {nombreServicio(sol)} — {sol.nombre_mascota || `Mascota #${sol.mascota_id}`}
                        </p>
                        <p className="text-xs text-[var(--color-luna-300)] mt-0.5">
                          {sol.nombre_dueno || `Dueño #${sol.dueno_id ?? sol.DuenoId}`} ↔ {sol.nombre_cuidador || `Cuidador #${sol.cuidador_id}`} &nbsp;|&nbsp;
                          {new Date(sol.fecha_inicio).toLocaleDateString()} → {new Date(sol.fecha_fin).toLocaleDateString()}
                        </p>
                        {sol.notas && (
                          <p className="text-xs text-[var(--color-luna-400)] italic mt-1">"{sol.notas}"</p>
                        )}
                      </div>
                      <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-white/5 ${ESTADO_COLOR[solEstado] || 'text-white'}`}>
                        {solEstado}
                      </span>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      {solEstado === 'pendiente' && (
                        <>
                          <ActionBtn color="green" onClick={() => cambiarEstado(solId, 'activa')}>✓ Aceptar</ActionBtn>
                          <ActionBtn color="red"   onClick={() => cambiarEstado(solId, 'rechazada')}>✗ Rechazar</ActionBtn>
                        </>
                      )}
                      {solEstado === 'activa' && (
                        <>
                          <ActionBtn color="green" onClick={() => cambiarEstado(solId, 'completada')}>✓ Completar</ActionBtn>
                          <ActionBtn color="red"   onClick={() => cambiarEstado(solId, 'cancelada')}>✗ Cancelar</ActionBtn>
                        </>
                      )}
                      <ActionBtn color="blue" onClick={() => navigate(`/chat/${solId}`)}>💬 Chat</ActionBtn>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}

            {/* ── ACTIVIDAD ── */}
            {tabActiva === 'actividad' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[var(--color-luna-100)]">
                  Solicitudes activas
                  <span className="ml-2 text-xs bg-green-400/20 text-green-300 px-2 py-0.5 rounded-full">
                    {solicitudesActivas.length} activas
                  </span>
                </h2>

                <p className="text-xs text-[var(--color-luna-300)]">Las conversaciones son privadas entre el dueño y el cuidador.</p>
                {solicitudesActivas.length === 0 ? (
                  <EmptyState emoji="💬" msg="No hay solicitudes activas aún." />
                ) : solicitudesActivas.map(sol => {
                  const solId = sol.id ?? sol.Id;
                  return (
                  <div
                    key={solId}
                    className="w-full flex flex-col gap-3 bg-[var(--color-luna-800)] p-4 rounded-2xl border border-white/10 text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[var(--color-sol-500)]/20 flex items-center justify-center text-xl shrink-0">
                        🐾
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="font-bold text-[var(--color-luna-100)] truncate">{nombreServicio(sol)} - {sol.nombre_mascota || `Mascota #${sol.mascota_id}`}</p>
                        <p className="text-xs text-[var(--color-luna-300)] truncate">{sol.nombre_dueno || `Dueño #${sol.dueno_id ?? sol.DuenoId}`} · {sol.nombre_cuidador || `Cuidador #${sol.cuidador_id}`}</p>
                      </div>
                      <span className="text-xs text-[var(--color-luna-400)] shrink-0">{sol.fecha_inicio ? new Date(sol.fecha_inicio).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <ActionBtn color="blue" onClick={() => navigate(`/chat/${solId}`)}>💬 Abrir Chat</ActionBtn>
                      <ActionBtn color="green" onClick={() => cambiarEstado(solId, 'completada')}>✓ Completar</ActionBtn>
                      <ActionBtn color="red" onClick={() => cambiarEstado(solId, 'cancelada')}>✗ Cancelar</ActionBtn>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}

            {/* ── MENSAJES / CHATS ── */}
            {tabActiva === 'mensajes' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-[var(--color-luna-100)]">
                  Chats de Solicitudes
                  <span className="ml-2 text-xs bg-white/10 text-[var(--color-luna-300)] px-2 py-0.5 rounded-full">
                    {solicitudes.length} hilos
                  </span>
                </h2>
                {solicitudes.length === 0 ? (
                  <EmptyState emoji="💬" msg="No hay conversaciones disponibles aún." />
                ) : solicitudes.map(sol => {
                  const solId = sol.id ?? sol.Id;
                  return (
                    <button
                      key={solId}
                      onClick={() => navigate(`/chat/${solId}`)}
                      className="w-full flex items-center gap-4 bg-[var(--color-luna-800)] hover:bg-[var(--color-luna-700)] p-4 rounded-2xl border border-white/10 text-left transition-colors"
                    >
                      <div className="w-12 h-12 rounded-full bg-[var(--color-luna-600)] flex items-center justify-center text-xl shrink-0">
                        💬
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="font-bold text-[var(--color-luna-100)] truncate">{nombreServicio(sol)} · {sol.nombre_mascota || `Mascota #${sol.mascota_id}`}</p>
                        <p className="text-xs text-[var(--color-luna-300)] truncate">{sol.nombre_dueno || `Dueño #${sol.dueno_id ?? sol.DuenoId}`} ↔ {sol.nombre_cuidador || `Cuidador #${sol.cuidador_id}`} · {sol.estado}</p>
                      </div>
                      <span className="text-xs font-semibold text-[var(--color-luna-300)] shrink-0">Abrir →</span>
                    </button>
                  );
                })}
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
                  <div key={u.id} className="bg-[var(--color-luna-800)] rounded-2xl border border-white/10 p-4 grid grid-cols-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setUsuarioDetalle(u)}
                      className="col-span-2 sm:col-span-1 min-w-0 flex items-center gap-3 text-left hover:opacity-90 transition cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-[var(--color-luna-600)] flex items-center justify-center text-lg shrink-0">
                        {(u.NombreCompleto || u.PrimerNombre || u.nombre_usuario || u.NombreUsuario || '?').charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <p className="font-bold text-[var(--color-luna-100)] truncate">
                          {u.NombreCompleto || u.PrimerNombre || u.nombre_usuario || u.NombreUsuario}
                        </p>
                        <p className="text-xs text-[var(--color-luna-400)]">
                          ID {u.id} &nbsp;·&nbsp;
                          <span className={`font-bold ${(u.rol || '').toLowerCase() === 'admin' ? 'text-[var(--color-sol-400)]' : 'text-[var(--color-luna-300)]'}`}>
                            {u.rol}
                          </span>
                          &nbsp;·&nbsp; <span className="break-all">{u.correo_electronico}</span>
                        </p>
                      </div>
                    </button>
                    {usuario?.rol === 'Admin' && u.id !== usuario.id && (
                      <select aria-label={`Rol de ${u.nombre_usuario}`} value={u.rol}
                        className="min-w-0 min-h-11 rounded-lg bg-[var(--color-luna-800)]"
                        onChange={e => cambiarRol(u.id, e.target.value)}>
                        <option value="dueno">Dueño</option>
                        <option value="cuidador">Cuidador</option>
                        <option value="Admin">Administrador</option>
                      </select>
                    )}
                    {usuario?.rol === 'Admin' && u.id !== usuario.id && (
                      <button
                        onClick={() => setUsuarioAEliminar(u)}
                        className="min-h-11 px-3 py-1.5 bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-lg font-bold text-sm transition-colors"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ── GANANCIAS ── */}
            {tabActiva === 'tarifas' && <AdministrarTarifas />}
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

      {usuarioDetalle && (
        <ModalPerfilPersona persona={usuarioDetalle} onCerrar={() => setUsuarioDetalle(null)} />
      )}

      {usuarioAEliminar && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[var(--color-luna-800)] border border-white/15 rounded-3xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">¿Eliminar usuario?</h3>
            <p className="text-sm text-[var(--color-luna-200)]">
              Vas a eliminar a <strong>{usuarioAEliminar.nombre_usuario || usuarioAEliminar.NombreUsuario}</strong>.
              Se borrarán también sus mascotas, solicitudes y mensajes asociados.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                disabled={eliminando}
                onClick={() => setUsuarioAEliminar(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-white/80 font-semibold text-sm hover:bg-white/20 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminando}
                onClick={confirmarEliminarUsuario}
                className="px-4 py-2 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 disabled:opacity-50"
              >
                {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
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
  blue:  'bg-[var(--color-luna-300)]/20 text-[var(--color-luna-200)] hover:bg-[var(--color-luna-300)] hover:text-[var(--color-luna-900)]',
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
