import React from 'react';

function ItemSkeleton() {
  return (
    <div className="w-full flex flex-col rounded-3xl bg-white/5 border border-white/5 overflow-hidden animate-pulse">
      {/* Imagen falsa aspect-ratio 4/5 */}
      <div className="w-full aspect-[4/5] bg-white/10" />

      {/* Info falsa */}
      <div className="p-4 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          {/* Nombre */}
          <div className="h-5 w-2/5 rounded-full bg-white/10" />
          {/* Badge edad */}
          <div className="h-5 w-14 rounded-full bg-white/10" />
        </div>
        {/* Especie • Raza */}
        <div className="h-3 w-3/5 rounded-full bg-white/10" />
      </div>
    </div>
  );
}

export default function SkeletonMascota({ cantidad = 3 }) {
  return (
    <div className="flex flex-col gap-6">
      {Array.from({ length: cantidad }).map((_, i) => (
        <ItemSkeleton key={i} />
      ))}
    </div>
  );
}
