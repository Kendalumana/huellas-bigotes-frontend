import React from 'react';

export default function SkeletonSuscripcion() {
  return (
    <div className="w-full flex flex-col rounded-3xl bg-white/5 border border-white/5 overflow-hidden p-5 gap-4 animate-pulse">
      {/* Header Falso */}
      <div className="flex justify-between items-start">
        <div className="flex gap-3 items-center">
          <div className="w-12 h-12 rounded-2xl bg-white/10" />
          <div className="flex flex-col gap-2">
            <div className="h-5 w-32 rounded-full bg-white/10" />
            <div className="h-3 w-20 rounded-full bg-white/10" />
          </div>
        </div>
        <div className="h-5 w-16 rounded-full bg-white/10" />
      </div>

      {/* Detalles Falsos */}
      <div className="flex flex-col gap-2 bg-white/5 rounded-xl p-3 border border-white/5">
        <div className="h-4 w-3/4 rounded-full bg-white/10" />
        <div className="h-4 w-1/2 rounded-full bg-white/10" />
      </div>
    </div>
  );
}
