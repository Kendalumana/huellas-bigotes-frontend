import { nombreServicio } from './nombreServicio';
import React from 'react';
import { MessageCircle, Clock, CalendarDays, Info } from 'lucide-react';
import Button from '../ui/Button';

export default function TarjetaSuscripcion({ suscripcion, onChatClick, onVerDetalle }) {
  const sId       = suscripcion.Id       || suscripcion.id;
  const estado = (suscripcion.estado || suscripcion.Estado || 'pendiente').toLowerCase();
  const sEstado = estado === 'aprobado' ? 'Activa' : estado[0].toUpperCase() + estado.slice(1);
  const sServicio = nombreServicio(suscripcion);
  const sMascota  = suscripcion.NombreMascota || suscripcion.nombre_mascota || '';
  const sFecha    = suscripcion.FechaInicio   || suscripcion.fecha_inicio   || '';
  const sFrecuencia = suscripcion.Frecuencia  || suscripcion.frecuencia     || null;

  let fechaDisplay = sFecha;
  if (sFecha) {
    try {
      fechaDisplay = new Date(sFecha).toLocaleDateString('es-ES', {
        day: 'numeric', month: 'long', year: 'numeric'
      });
    } catch (_) { fechaDisplay = sFecha; }
  }

  const cfgEstado = {
    Activa:     { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
    Pendiente:  { color: 'text-amber-400',   bg: 'bg-amber-400/10',   border: 'border-amber-400/20'  },
    Finalizada: { color: 'text-white/40',    bg: 'bg-white/5',        border: 'border-white/5'        },
  };

  const iconos = {
    'Paseos':          '🦮',
    'Cuidado en casa': '🏠',
    'Baño y grooming': '🛁',
    'Baño':            '🛁',
    'Guardería':       '🌙',
  };

  const sty = cfgEstado[sEstado] || cfgEstado.Finalizada;

  return (
    <div
      className={`w-full flex flex-col rounded-3xl bg-white/5 border ${sty.border} overflow-hidden shadow-lg transition-transform hover:scale-[1.01] p-5 gap-4 relative cursor-pointer`}
      onClick={() => onVerDetalle && onVerDetalle(sId)}
    >
      {/* Header: Icono, Servicio y Estado */}
      <div className="flex justify-between items-start">
        <div className="flex gap-3 items-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-luna-300)]/20 flex items-center justify-center text-2xl shadow-[0_0_10px_rgba(84,172,191,0.2)]">
            {iconos[sServicio] || '🐾'}
          </div>
          <div>
            <h3 className="text-lg font-bold font-['Outfit'] text-[var(--color-luna-100)] leading-tight">
              {sServicio}
            </h3>
            <p className="text-sm text-[var(--color-luna-300)] opacity-80">
              {sMascota ? `Para ${sMascota}` : `Mascota #${suscripcion.mascota_id ?? suscripcion.MascotaId}`}
            </p>
          </div>
        </div>

        {/* Badge de Estado */}
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${sty.bg} ${sty.color}`}>
          {sEstado}
        </span>
      </div>

      {/* Detalles: Fechas */}
      <div className="flex flex-col gap-2 bg-white/5 rounded-xl p-3 border border-white/5">
        <div className="flex items-center gap-2 text-sm text-white/70">
          <CalendarDays size={16} className="text-[var(--color-luna-300)]" />
          <span>{fechaDisplay || 'Fecha por confirmar'}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-white/70">
          <Clock size={16} className="text-[var(--color-luna-300)]" />
          <span>{sFrecuencia || 'Servicio Único'}</span>
        </div>
      </div>

      {/* Botones — detenemos la propagación para que el click de la tarjeta no interfiera */}
      {(sEstado === 'Activa' || sEstado === 'Pendiente') && (
        <div className="flex gap-2 mt-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="secondary"
            className="!py-2.5 !text-sm flex-1 border-white/10 hover:border-white/30"
            onClick={() => onVerDetalle && onVerDetalle(sId)}
          >
            <Info size={16} className="text-[var(--color-luna-300)]" />
            Ver detalles
          </Button>
          <Button
            variant="secondary"
            className="!py-2.5 !text-sm flex-1 border-[var(--color-luna-300)]/30 hover:border-[var(--color-luna-300)]"
            onClick={() => onChatClick(sId)}
          >
            <MessageCircle size={16} className="text-[var(--color-luna-300)]" />
            Chat
          </Button>
        </div>
      )}
    </div>
  );
}
