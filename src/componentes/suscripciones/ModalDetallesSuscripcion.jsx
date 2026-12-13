import { nombreServicio } from './nombreServicio';
import { fotoUrl } from '../../servicios/conexion.js';
import FotoMascota from '../mascotas/FotoMascota';
import React from 'react';
import {
  X, Calendar, Clock, User, Heart, Shield,
  MessageCircle, DollarSign, CheckCircle2, Loader2
} from 'lucide-react';
import { useSuscripcionData } from './useSuscripcionData';

// ── Mapa de iconos y estilos por estado ──────────────────────────────────────
const CFG_ESTADO = {
  activa:     { label: 'Activa',     color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/30', dot: 'bg-emerald-400' },
  pendiente:  { label: 'Pendiente',  color: 'text-amber-400',   bg: 'bg-amber-400/10',   border: 'border-amber-400/30',   dot: 'bg-amber-400'   },
  completada: { label: 'Completada', color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/30',    dot: 'bg-blue-400'    },
  cancelada:  { label: 'Cancelada',  color: 'text-red-400',     bg: 'bg-red-400/10',     border: 'border-red-400/30',     dot: 'bg-red-400'     },
  rechazada:  { label: 'Rechazada',  color: 'text-red-500',     bg: 'bg-red-500/10',     border: 'border-red-500/30',     dot: 'bg-red-500'     },
};

const ICONOS_SERVICIO = {
  'Guardería':       '🌙',
  'Cuidado en casa': '🏠',
  'Paseos':          '🦮',
  'Baño':            '🛁',
};

// ── Sub-componente: Avatar con inicial de fallback ───────────────────────────
function Avatar({ src, nombre, size = 'md' }) {
  const cls = size === 'lg'
    ? 'w-16 h-16 text-2xl'
    : 'w-11 h-11 text-base';
  if (src) {
    return <img src={fotoUrl(src)} alt={nombre} className={`${cls} rounded-full object-cover border-2 border-white/10 shrink-0`} />;
  }
  return (
    <div className={`${cls} rounded-full bg-[var(--color-luna-700)] border-2 border-[var(--color-luna-500)]/30 flex items-center justify-center font-bold text-[var(--color-luna-100)] shrink-0`}>
      {(nombre || '?').charAt(0).toUpperCase()}
    </div>
  );
}

// ── Sub-componente: Fila de detalle ──────────────────────────────────────────
function FilaDetalle({ icon: Icon, label, value, accent }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-white/5 last:border-0">
      <div className={`p-2 rounded-lg ${accent || 'bg-white/5'} shrink-0`}>
        <Icon size={15} className="text-[var(--color-luna-300)]" />
      </div>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">{label}</span>
        <span className="text-sm text-[var(--color-luna-100)] mt-0.5 leading-snug">{value || '—'}</span>
      </div>
    </div>
  );
}

// ── Modal principal ──────────────────────────────────────────────────────────
export default function ModalDetallesSuscripcion({ suscripcionId, onCerrar, onIrChat }) {
  const { cargando, datos, error } = useSuscripcionData(suscripcionId);

  const formatFecha = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
  };

  const estadoKey = (datos?.suscripcion?.estado || datos?.suscripcion?.Estado || 'pendiente').toLowerCase();
  const cfg = CFG_ESTADO[estadoKey] || CFG_ESTADO.pendiente;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}
    >
      <div className="w-full max-w-md bg-[var(--color-luna-900)] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full sm:h-auto sm:max-h-[85vh] animate-in fade-in slide-in-from-bottom-4 duration-300">

        {/* ── Cabecera del modal ─────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/5">
          <div>
            <p className="text-xs text-[var(--color-luna-300)] font-semibold uppercase tracking-widest">
              Detalles del servicio
            </p>
            <h2 className="text-lg font-bold font-['Outfit'] text-[var(--color-luna-100)] mt-0.5">
              Suscripción #{suscripcionId}
            </h2>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition text-white/60 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* ── Contenido ─────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">

          {cargando && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 size={32} className="text-[var(--color-luna-300)] animate-spin" />
              <p className="text-white/50 text-sm">Cargando detalles...</p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          {!cargando && datos && (() => {
            const { suscripcion, cuidador, dueno, mascota } = datos;
            const servicio = nombreServicio(suscripcion);
            const precio = suscripcion.Precio || suscripcion.precio;

            return (
              <>
                {/* Badge de Estado */}
                <div className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl ${cfg.bg} border ${cfg.border} w-fit`}>
                  <div className={`w-2 h-2 rounded-full ${cfg.dot} animate-pulse`} />
                  <span className={`text-sm font-semibold ${cfg.color}`}>{cfg.label}</span>
                </div>

                {/* ── Sección: Participantes ─────────────────────────────── */}
                <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                  <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold mb-3">Participantes</p>

                  {/* Cuidador */}
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar
                      src={fotoUrl(cuidador?.FotoPerfil || cuidador?.foto_perfil)}
                      nombre={cuidador?.NombreUsuario || cuidador?.nombre_usuario}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/40 font-semibold">Cuidador/a</p>
                      <p className="text-sm font-semibold text-[var(--color-luna-100)] truncate">
                        {cuidador?.NombreUsuario || cuidador?.nombre_usuario || 'N/A'}
                      </p>
                      {(cuidador?.NombreCompleto || cuidador?.nombre_completo) && (
                        <p className="text-xs text-white/50 truncate">
                          {cuidador?.NombreCompleto || cuidador?.nombre_completo}
                        </p>
                      )}
                    </div>
                    <Shield size={16} className="text-[var(--color-luna-300)] shrink-0" />
                  </div>

                  <div className="h-px bg-white/5 my-2" />

                  {/* Dueño */}
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={fotoUrl(dueno?.FotoPerfil || dueno?.foto_perfil)}
                      nombre={dueno?.NombreUsuario || dueno?.nombre_usuario}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/40 font-semibold">Dueño/a</p>
                      <p className="text-sm font-semibold text-[var(--color-luna-100)] truncate">
                        {dueno?.NombreUsuario || dueno?.nombre_usuario || 'N/A'}
                      </p>
                      {(dueno?.NombreCompleto || dueno?.nombre_completo) && (
                        <p className="text-xs text-white/50 truncate">
                          {dueno?.NombreCompleto || dueno?.nombre_completo}
                        </p>
                      )}
                    </div>
                    <Heart size={16} className="text-pink-400 shrink-0" />
                  </div>
                </div>

                {/* ── Sección: Mascota ────────────────────────────────────── */}
                {mascota && (
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                    <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold mb-3">Mascota</p>
                    <div className="flex items-center gap-3">
                      {mascota.UrlImagen || mascota.url_imagen ? (
                        <FotoMascota
                          mascotaId={mascota.id ?? mascota.Id}
                          imagen={mascota.UrlImagen || mascota.url_imagen}
                          alt={mascota.Nombre || mascota.nombre}
                          className="w-14 h-14 rounded-2xl object-cover border border-white/10 shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-[var(--color-luna-700)] flex items-center justify-center text-3xl border border-white/10 shrink-0">🐾</div>
                      )}
                      <div>
                        <p className="font-bold text-[var(--color-luna-100)]">
                          {mascota.Nombre || mascota.nombre}
                        </p>
                        <p className="text-xs text-white/60">
                          {mascota.Especie || mascota.especie}
                          {(mascota.Raza || mascota.raza) && ` · ${mascota.Raza || mascota.raza}`}
                        </p>
                        <p className="text-xs text-white/50 mt-0.5">
                          {mascota.Edad || mascota.edad} años · {mascota.Peso || mascota.peso} kg
                        </p>
                      </div>
                    </div>
                    {(mascota.Descripcion || mascota.descripcion) && (
                      <p className="mt-3 text-xs text-white/50 bg-white/5 rounded-lg p-3 leading-relaxed">
                        📝 {mascota.Descripcion || mascota.descripcion}
                      </p>
                    )}
                  </div>
                )}

                {/* ── Sección: Detalles del Servicio ────────────────────── */}
                <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                  <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold mb-1">Detalle del servicio</p>
                  <div className="divide-y divide-white/5">
                    <FilaDetalle
                      icon={CheckCircle2}
                      label="Tipo de servicio"
                      value={`${ICONOS_SERVICIO[servicio] || '🐾'} ${servicio}`}
                    />
                    <FilaDetalle
                      icon={Calendar}
                      label="Fecha de inicio"
                      value={formatFecha(suscripcion.FechaInicio || suscripcion.fecha_inicio)}
                    />
                    <FilaDetalle
                      icon={Calendar}
                      label="Fecha de fin"
                      value={formatFecha(suscripcion.FechaFin || suscripcion.fecha_fin)}
                    />
                    <FilaDetalle
                      icon={Clock}
                      label="Notas"
                      value={suscripcion.Notas || suscripcion.notas}
                    />
                    {precio != null && (
                      <FilaDetalle
                        icon={DollarSign}
                        label="Precio total"
                        value={`₡${Number(precio).toLocaleString('es-CR')}`}
                        accent="bg-emerald-400/10"
                      />
                    )}
                  </div>
                </div>
              </>
            );
          })()}
        </div>

        {/* ── Footer con botón de Chat ───────────────────────────────────── */}
        {!cargando && datos && (
          <div className="p-5 border-t border-white/5 bg-[var(--color-luna-900)]">
            <button
              onClick={() => onIrChat(suscripcionId)}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl
                         bg-[var(--color-luna-300)] text-[var(--color-luna-900)] font-bold text-sm
                         shadow-[0_0_20px_rgba(84,172,191,0.3)] hover:shadow-[0_0_30px_rgba(84,172,191,0.5)]
                         hover:scale-[1.02] active:scale-95 transition-all duration-200"
            >
              <MessageCircle size={18} />
              Ir al Chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
