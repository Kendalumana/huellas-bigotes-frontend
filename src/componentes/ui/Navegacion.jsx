import React from 'react';
import { NavLink } from 'react-router-dom';
import { PawPrint, CalendarDays, MessageCircle, User } from 'lucide-react';
import { useAuth } from '../../contextos/AuthContext';

export default function Navegacion() {
  const { usuario } = useAuth();
  const esCuidador = (usuario?.rol || usuario?.Rol || '').toLowerCase() === 'cuidador';
  const tabs = [
    ...(!esCuidador ? [{ to: '/mis-mascotas', label: 'Mascotas', icon: PawPrint }] : []),
    { to: '/suscripciones', label: 'Servicios', icon: CalendarDays },
    { to: '/mensajes', label: 'Mensajes', icon: MessageCircle },
    { to: '/perfil', label: 'Perfil', icon: User },
  ];

  return (
    <div className="fixed bottom-0 w-full z-50 bg-[var(--color-luna-900)]/80 backdrop-blur-xl border-t border-white/5 pb-safe">
      <nav className={`grid ${esCuidador ? 'grid-cols-3' : 'grid-cols-4'} items-center px-2 py-1 max-w-lg mx-auto`}>
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all min-w-0
              ${isActive ? 'text-[var(--color-luna-300)]' : 'text-white/40 hover:text-white/70'}
            `}
          >
            {({ isActive }) => (
              <>
                <div className={`relative ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(84,172,191,0.5)]' : ''} transition-all`}>
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-widest">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
