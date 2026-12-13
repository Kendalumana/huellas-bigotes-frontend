import React from 'react';
import { X, Phone, MapPin, User, Shield } from 'lucide-react';
import { fotoUrl } from '../../servicios/conexion.js';

export default function ModalPerfilPersona({ persona, onCerrar }) {
  if (!persona) return null;

  const nombre = persona.nombre_usuario || persona.NombreUsuario || 'Usuario';
  const foto = persona.foto_perfil || persona.FotoPerfil;
  const rol = (persona.rol || persona.Rol || '').toLowerCase();
  const telefono = persona.telefono || persona.Telefono;
  const direccion = persona.direccion_exacta || persona.DireccionExacta;
  const servicios = persona.servicios_ofrecidos || persona.ServiciosOfrecidos;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-sm bg-[var(--color-luna-800)] border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar perfil"
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/70 transition"
        >
          <X size={18} />
        </button>

        <div className="flex flex-col items-center text-center gap-3 pt-2">
          {foto ? (
            <img
              src={fotoUrl(foto)}
              alt={nombre}
              className="w-24 h-24 rounded-full object-cover border-2 border-[var(--color-luna-300)]/50 shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[var(--color-luna-600)] flex items-center justify-center text-3xl font-bold text-white border-2 border-white/10">
              {nombre.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h3 className="text-xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">{nombre}</h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--color-luna-300)]/20 text-[var(--color-luna-200)] mt-1 capitalize">
              <Shield size={11} /> {rol === 'dueno' ? 'Dueño' : rol || 'Usuario'}
            </span>
          </div>
        </div>

        <div className="space-y-3 bg-white/5 rounded-2xl p-4 border border-white/10 text-sm">
          {telefono && (
            <div className="flex items-start gap-3">
              <Phone size={16} className="text-[var(--color-luna-300)] shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">Teléfono</p>
                <p className="text-white/90">{telefono}</p>
              </div>
            </div>
          )}
          {direccion && (
            <div className="flex items-start gap-3">
              <MapPin size={16} className="text-[var(--color-luna-300)] shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">Dirección</p>
                <p className="text-white/90 leading-snug">{direccion}</p>
              </div>
            </div>
          )}
          {servicios && (
            <div className="flex items-start gap-3">
              <User size={16} className="text-[var(--color-luna-300)] shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">Servicios ofrecidos</p>
                <p className="text-white/90">{servicios}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
