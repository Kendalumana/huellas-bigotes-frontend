import FotoMascota from './FotoMascota';
import React from 'react';

// Mapa de emoji por especie
const EMOJI_POR_ESPECIE = {
  Perro: '🐕',
  Gato: '🐈',
  Conejo: '🐇',
  Ave: '🦜',
  Otro: '🐾',
};

function PlaceholderMascota({ especie }) {
  const emoji = EMOJI_POR_ESPECIE[especie] || '🐾';
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[var(--color-luna-800,#021c36)] to-[var(--color-luna-700,#0a2d4a)] gap-3">
      <span
        className="text-7xl select-none"
        style={{ animation: 'floatPet 3s ease-in-out infinite' }}
      >
        {emoji}
      </span>
      <span className="text-[10px] uppercase tracking-widest text-white/20 font-semibold">
        Sin foto aún
      </span>
      <style>{`
        @keyframes floatPet {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
}

export default function TarjetaMascota({ mascota, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="w-full flex flex-col rounded-3xl bg-white/10 backdrop-blur-md border border-white/10 overflow-hidden shadow-lg cursor-pointer transition-transform hover:scale-[1.02] active:scale-95"
    >
      {/* Imagen (Aspect Ratio 4:5) */}
      <div className="w-full aspect-[4/5] bg-[var(--color-luna-700)] overflow-hidden">
        {mascota.UrlImagen ? (
          <FotoMascota
            mascotaId={mascota.id ?? mascota.Id}
            imagen={mascota.UrlImagen}
            alt={mascota.Nombre} 
            className="w-full h-full object-cover"
          />
        ) : (
          <PlaceholderMascota especie={mascota.Especie} />
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-1 relative">
        <div className="flex justify-between items-start">
          <h3 className="text-xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">
            {mascota.Nombre}
          </h3>
          <span className="bg-[var(--color-luna-300)]/20 text-[var(--color-luna-100)] text-xs font-medium px-2 py-1 rounded-full whitespace-nowrap">
            {mascota.Edad > 0 && mascota.Edad < 1
              ? `${Math.max(1, Math.round(mascota.Edad * 12))} ${Math.round(mascota.Edad * 12) === 1 ? 'mes' : 'meses'}`
              : `${mascota.Edad} ${mascota.Edad === 1 ? 'año' : 'años'}`}
          </span>
        </div>
        <p className="text-sm font-['Inter'] text-[var(--color-luna-300)] opacity-80">
          {mascota.Especie} • {mascota.Raza}
        </p>
      </div>
    </div>
  );
}
