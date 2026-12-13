import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import TarjetaSuscripcion from '../componentes/suscripciones/TarjetaSuscripcion';
import FormularioSuscripcion from '../componentes/suscripciones/FormularioSuscripcion';
import SkeletonSuscripcion from '../componentes/suscripciones/SkeletonSuscripcion';
import ModalDetallesSuscripcion from '../componentes/suscripciones/ModalDetallesSuscripcion';
import api from '../servicios/api';
import { useAuth } from '../contextos/AuthContext';
import { useNotification } from '../contextos/NotificationContext';

export default function MisSuscripciones() {
  const { usuario } = useAuth();
  const esCuidador = (usuario?.rol || usuario?.Rol || '').toLowerCase() === 'cuidador';
  const { notificacion } = useNotification();
  const [errorEstado, setErrorEstado] = useState('');
  const [errorCarga, setErrorCarga] = useState('');
  const [tab, setTab] = useState('activas');
  const [suscripciones, setSuscripciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mascotasForm, setMascotasForm] = useState([]);
  const [suscripcionDetalle, setSuscripcionDetalle] = useState(null); // ID para el modal
  const navigate = useNavigate();
  const ultimaCarga = useRef(0);

  const fetchData = useCallback(async () => {
    const carga = ++ultimaCarga.current;
    setCargando(true);
    setErrorCarga('');
    try {
      const [resSusc, resMasc] = await Promise.all([api.get('/suscripciones/'), api.get('/mascotas/mias')]);
      if (carga !== ultimaCarga.current) return;
      setSuscripciones(resSusc.data);
      setMascotasForm(resMasc.data);
    } catch (error) {
      if (carga !== ultimaCarga.current) return;
      console.error('Error fetching data', error);
      setErrorCarga('No se pudieron cargar los servicios. Revisá la conexión e intentá de nuevo.');
    } finally {
      if (carga === ultimaCarga.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    return () => { ultimaCarga.current += 1; };
  }, [fetchData]);

  useEffect(() => {
    if (notificacion?.suscripcion_id && notificacion?.estado) fetchData();
  }, [notificacion, fetchData]);

  const agregarSuscripcion = async () => {
    await fetchData();
    setMostrarFormulario(false);
  };

  const manejarChat = (id) => navigate(`/chat/${id}`);

  const abierta = s => ['pendiente', 'activa', 'aprobado'].includes(s.estado.toLowerCase());
  const filtradas = suscripciones.filter(s => abierta(s) === (tab === 'activas'));
  const cambiarEstado = async (id, estado) => {
    setErrorEstado('');
    try {
      await api.put(`/suscripciones/${id}/estado`, { estado });
    } catch (error) {
      const detalle = error.response?.data?.detail;
      setErrorEstado(typeof detalle === 'string' ? detalle : 'No se pudo actualizar la solicitud.');
    }
    await fetchData();
  };

  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] text-white relative pb-24">

      {/* Header Sticky con Tabs */}
      <header className="sticky top-0 z-40 bg-[var(--color-luna-900)]/80 backdrop-blur-xl border-b border-white/5 pt-6 px-6">
        <h1 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)] mb-4">Servicios</h1>

        <div className="flex gap-2 mb-[-1px]">
          <button
            onClick={() => setTab('activas')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${tab === 'activas' ? 'border-[var(--color-luna-300)] text-[var(--color-luna-100)]' : 'border-transparent text-white/50'}`}
          >
            Activas &amp; Pendientes
          </button>
          <button
            onClick={() => setTab('historial')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${tab === 'historial' ? 'border-[var(--color-luna-300)] text-[var(--color-luna-100)]' : 'border-transparent text-white/50'}`}
          >
            Historial
          </button>
        </div>
      </header>

      {/* Feed */}
      <main className="p-5 max-w-lg mx-auto flex flex-col gap-5 mt-2">
        {errorEstado && (
          <div role="alert" className="rounded-2xl bg-red-500/20 border border-red-400/40 text-red-200 px-4 py-3 text-sm font-medium">
            {errorEstado}
          </div>
        )}
        {cargando ? (
          <>
            <SkeletonSuscripcion />
            <SkeletonSuscripcion />
          </>
        ) : errorCarga ? (
          <div role="alert" className="text-center text-red-200 space-y-3"><p>{errorCarga}</p><button onClick={fetchData} className="underline">Reintentar</button></div>
        ) : filtradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center mt-12 px-6">
            <span className="text-6xl mb-4 opacity-50">🦴</span>
            <h3 className="text-lg font-bold text-white/80 mb-2">Nada por aquí</h3>
            <p className="text-sm text-white/50">
              {tab === 'activas'
                ? 'No tienes servicios activos o pendientes en este momento.'
                : 'Aún no tienes servicios completados.'}
            </p>
          </div>
        ) : (
          filtradas.map(s => (
            <section key={s.id}>
            <TarjetaSuscripcion
              suscripcion={s}
              onChatClick={manejarChat}
              onVerDetalle={(id) => setSuscripcionDetalle(id)}
            />
            {abierta(s) && <div className="mt-2.5 flex flex-wrap gap-2 px-1">
              {s.cuidador_id === usuario?.id && s.estado.toLowerCase() === 'pendiente' ? (
                <>
                  <button
                    onClick={() => cambiarEstado(s.id, 'activa')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                  >
                    Aceptar
                  </button>
                  <button
                    onClick={() => cambiarEstado(s.id, 'rechazada')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25 transition-colors"
                  >
                    Rechazar
                  </button>
                </>
              ) : (
                <>
                  {s.cuidador_id === usuario?.id && (
                    <button
                      onClick={() => cambiarEstado(s.id, 'completada')}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--color-luna-300)]/20 text-[var(--color-luna-200)] border border-[var(--color-luna-300)]/30 hover:bg-[var(--color-luna-300)]/30 transition-colors"
                    >
                      Completar
                    </button>
                  )}
                  <button
                    onClick={() => cambiarEstado(s.id, 'cancelada')}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    Cancelar solicitud
                  </button>
                </>
              )}
            </div>}
            </section>
          ))
        )}
      </main>

      {/* FAB */}
      {!esCuidador && (
        <button
          aria-label="Crear solicitud"
          disabled={cargando || !!errorCarga}
          onClick={() => setMostrarFormulario(true)}
          className="fixed bottom-24 right-6 z-40 w-16 h-16 rounded-full bg-[var(--color-luna-300)] text-[var(--color-luna-900)] flex items-center justify-center shadow-[0_0_24px_rgba(84,172,191,0.6)] hover:scale-110 active:scale-95 transition-all disabled:opacity-50"
        >
          <Plus size={32} strokeWidth={2.5} />
        </button>
      )}

      {/* Formulario */}
      {mostrarFormulario && (
        <FormularioSuscripcion
          mascotas={mascotasForm}
          onCerrar={() => setMostrarFormulario(false)}
          onGuardar={agregarSuscripcion}
        />
      )}

      {/* Modal de Detalles */}
      {suscripcionDetalle && (
        <ModalDetallesSuscripcion
          suscripcionId={suscripcionDetalle}
          onCerrar={() => setSuscripcionDetalle(null)}
          onIrChat={(id) => {
            setSuscripcionDetalle(null);
            manejarChat(id);
          }}
        />
      )}
    </div>
  );
}
