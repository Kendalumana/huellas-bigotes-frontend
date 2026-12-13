import FotoMascota from './FotoMascota';
import React, { useState } from 'react';
import { X, Heart, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const EMOJI_POR_ESPECIE = {
  Perro: '🐕',
  Gato: '🐈',
  Conejo: '🐇',
  Ave: '🦜',
  Otro: '🐾',
};

function HeroPlaceholder({ especie }) {
  const emoji = EMOJI_POR_ESPECIE[especie] || '🐾';
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--color-luna-800,#021c36)] to-[var(--color-luna-700,#0a2d4a)]">
      <span
        className="text-[10rem] select-none"
        style={{ animation: 'floatPet 3s ease-in-out infinite' }}
      >
        {emoji}
      </span>
      <style>{`
        @keyframes floatPet {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
    </div>
  );
}

export default function DetalleMascota({ mascota, onClose, onEditar, onEliminar, eliminando, errorEliminar }) {
  const [like, setLike] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const navigate = useNavigate();

  if (!mascota) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--color-luna-900)] overflow-y-auto animate-in fade-in slide-in-from-bottom-10 duration-300">
      {/* Botón Cerrar Flotante */}
      <button 
        onClick={onClose}
        className="fixed top-6 right-6 z-20 p-2 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition"
      >
        <X size={24} />
      </button>

      {/* Hero Image */}
      <div className="w-full h-[38vh] shrink-0 relative">
        {mascota.UrlImagen ? (
          <FotoMascota
            mascotaId={mascota.id ?? mascota.Id}
            imagen={mascota.UrlImagen}
            alt={mascota.Nombre} 
            className="w-full h-full object-cover"
          />
        ) : (
          <HeroPlaceholder especie={mascota.Especie} />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--color-luna-900)]"></div>
      </div>

      {/* Bottom Sheet Detail */}
      <div className="flex-1 -mt-8 bg-[var(--color-luna-900)] rounded-t-3xl relative p-6 pb-24 flex flex-col gap-6">
        
        {/* Header: Nombre y Acciones */}
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">
            {mascota.Nombre}
          </h2>
          <div className="flex gap-3">
            <button 
              onClick={() => setLike(!like)}
              className={`p-3 rounded-full border transition-all duration-300 active:scale-90 ${like ? 'bg-red-500 border-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-white/5 border-white/10 text-[var(--color-luna-300)] hover:bg-white/10'}`}
            >
              <Heart size={20} fill={like ? "currentColor" : "none"} />
            </button>
            <button 
              onClick={() => {
                onClose();
                navigate('/mensajes');
              }}
              className="p-3 rounded-full bg-[var(--color-luna-300)] text-[var(--color-luna-900)] border border-[var(--color-luna-300)] hover:bg-[var(--color-luna-100)] hover:scale-105 active:scale-95 transition-all duration-300 shadow-[0_0_15px_rgba(84,172,191,0.5)]"
            >
              <MessageCircle size={20} />
            </button>
          </div>
        </div>

        {/* Stats Grid 2x2 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center">
            <span className="text-xs text-[var(--color-luna-300)] uppercase tracking-wider mb-1">Edad</span>
            <span className="font-semibold text-[var(--color-luna-100)]">{mascota.Edad} años</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center">
            <span className="text-xs text-[var(--color-luna-300)] uppercase tracking-wider mb-1">Peso</span>
            <span className="font-semibold text-[var(--color-luna-100)]">{mascota.Peso} kg</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center">
            <span className="text-xs text-[var(--color-luna-300)] uppercase tracking-wider mb-1">Especie</span>
            <span className="font-semibold text-[var(--color-luna-100)]">{mascota.Especie}</span>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-[var(--color-luna-300)] uppercase tracking-wider mb-1">Raza</span>
            <span className="font-semibold text-[var(--color-luna-100)] truncate w-full">{mascota.Raza}</span>
          </div>
        </div>

        {/* Descripción */}
        {onEditar && (
          <button type="button" onClick={onEditar} className="w-full rounded-2xl bg-[var(--color-luna-300)] px-4 py-3 font-semibold text-[var(--color-luna-900)]">
            Editar mascota
          </button>
        )}
        {onEliminar && (
          <div className="flex flex-col gap-2">
            {!confirmarEliminar ? (
              <button type="button" onClick={() => setConfirmarEliminar(true)} className="w-full rounded-2xl border border-red-400/50 px-4 py-3 text-red-200">Eliminar mascota</button>
            ) : (
              <div className="rounded-2xl border border-red-400/50 p-4">
                <p>¿Eliminar a {mascota.Nombre}? Esta acción no se puede deshacer.</p>
                <div className="mt-3 flex gap-3">
                  <button type="button" disabled={eliminando} onClick={onEliminar} className="rounded-xl bg-red-600 px-4 py-2 text-white disabled:opacity-50">{eliminando ? 'Eliminando...' : 'Sí, eliminar'}</button>
                  <button type="button" disabled={eliminando} onClick={() => setConfirmarEliminar(false)} className="rounded-xl border border-white/30 px-4 py-2">Cancelar</button>
                </div>
              </div>
            )}
            {errorEliminar && <p role="alert" className="text-sm text-red-300">{errorEliminar}</p>}
          </div>
        )}
        <div>
          <h4 className="text-[var(--color-luna-300)] font-medium mb-2 text-sm uppercase tracking-wider">Acerca de {mascota.Nombre}</h4>
          <p className="text-[var(--color-luna-100)]/80 leading-relaxed font-light text-sm">
            {mascota.Descripcion || "Esta mascota aún no tiene una descripción detallada. ¡Pero seguro es adorable!"}
          </p>
        </div>
        
      </div>
    </div>
  );
}
