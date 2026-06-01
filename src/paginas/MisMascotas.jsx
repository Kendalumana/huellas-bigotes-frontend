import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import TarjetaMascota from '../componentes/mascotas/TarjetaMascota';
import DetalleMascota from '../componentes/mascotas/DetalleMascota';
import SkeletonMascota from '../componentes/mascotas/SkeletonMascota';
import FormularioMascota from '../componentes/mascotas/FormularioMascota';
import api from '../servicios/api';

// ── Datos de demostración (Mock) ──────────────────────────────
const MOCK_MASCOTAS = [
  {
    Id: 1,
    Nombre: 'Luna',
    Edad: 2,
    Peso: 12.5,
    Especie: 'Perro',
    Raza: 'Border Collie',
    Descripcion:
      'Luna es una perrita muy enérgica. Le encanta correr por el parque y jugar a atrapar la pelota. Es un poco tímida con los extraños al principio, pero muy cariñosa cuando toma confianza.',
    UrlImagen:
      'https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1935&auto=format&fit=crop',
  },
  {
    Id: 2,
    Nombre: 'Oliver',
    Edad: 1,
    Peso: 4.2,
    Especie: 'Gato',
    Raza: 'Siamés',
    Descripcion:
      'A Oliver le encanta dormir en lugares cálidos, especialmente donde da el sol por la tarde. Es muy vocal y le gusta "platicar" cuando tiene hambre.',
    UrlImagen:
      'https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?q=80&w=2070&auto=format&fit=crop',
  },
  {
    Id: 3,
    Nombre: 'Max',
    Edad: 5,
    Peso: 28.0,
    Especie: 'Perro',
    Raza: 'Golden Retriever',
    Descripcion:
      'El perro más amigable del mundo. Le gustan todos, humanos y otras mascotas por igual. Le encanta nadar y siempre está dispuesto a dar paseos largos.',
    UrlImagen:
      'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=1862&auto=format&fit=crop',
  },
];

export default function MisMascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [scrollArriba, setScrollArriba] = useState(true);
  const [ultimoScroll, setUltimoScroll] = useState(0);

  const fetchMascotas = async () => {
    try {
      const res = await api.get('/mascotas/mias');
      setMascotas(res.data);
    } catch (error) {
      console.error('Error fetching pets', error);
      // Fallback a mock en caso de error para que la UI no rompa sin backend
      setMascotas(MOCK_MASCOTAS); 
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchMascotas();
  }, []);

  // Oculta/muestra FAB según dirección del scroll
  useEffect(() => {
    const manejarScroll = () => {
      const scrollActual = window.scrollY;
      setScrollArriba(scrollActual < ultimoScroll || scrollActual < 80);
      setUltimoScroll(scrollActual);
    };
    window.addEventListener('scroll', manejarScroll, { passive: true });
    return () => window.removeEventListener('scroll', manejarScroll);
  }, [ultimoScroll]);

  const agregarMascota = async (nuevaMascota) => {
    // La creación real la maneja el Formulario, aquí solo refrescamos la lista
    await fetchMascotas();
    setMostrarFormulario(false);
  };

  // ── EMPTY STATE ─────────────────────────────────────────────
  if (!cargando && mascotas.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--color-luna-900)] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-44 h-44 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6 animate-pulse">
          <span className="text-7xl">🐕</span>
        </div>
        <h2 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)] mb-2">
          Tu familia está incompleta
        </h2>
        <p className="text-[var(--color-luna-300)] mb-10 font-light leading-relaxed max-w-xs">
          Añade a tu primer peludo para empezar a conectar con cuidadores.
        </p>
        <button
          onClick={() => setMostrarFormulario(true)}
          className="bg-[var(--color-luna-300)] text-[var(--color-luna-900)] font-semibold font-['Outfit'] px-8 py-4 rounded-full shadow-[0_0_24px_rgba(84,172,191,0.5)] hover:scale-105 active:scale-95 transition-transform flex items-center gap-2"
        >
          <Plus size={20} strokeWidth={2.5} />
          Agregar primera mascota
        </button>

        {mostrarFormulario && (
          <FormularioMascota
            onCerrar={() => setMostrarFormulario(false)}
            onGuardar={agregarMascota}
          />
        )}
      </div>
    );
  }

  // ── VISTA PRINCIPAL ─────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] text-white relative">

      {/* ── Header sticky con glassmorphism ── */}
      <header className="sticky top-0 z-40 bg-[var(--color-luna-900)]/75 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-[var(--color-luna-300)] font-medium tracking-widest uppercase mb-0.5">
            Huellas y Bigotes
          </p>
          <h1 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)] leading-none">
            Mis Mascotas
          </h1>
        </div>
        <span className="bg-[var(--color-luna-700)] text-[var(--color-luna-100)] text-xs font-semibold px-3 py-1.5 rounded-full border border-[var(--color-luna-500)]">
          {cargando ? '…' : mascotas.length} registradas
        </span>
      </header>

      {/* ── Feed de tarjetas ── */}
      <main className="p-5 pb-36 max-w-lg mx-auto">
        {cargando ? (
          <SkeletonMascota cantidad={3} />
        ) : (
          <div className="flex flex-col gap-5">
            {mascotas.map((m) => (
              <TarjetaMascota
                key={m.Id}
                mascota={m}
                onClick={() => setMascotaSeleccionada(m)}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Botón Flotante (FAB) ── */}
      <button
        onClick={() => setMostrarFormulario(true)}
        aria-label="Agregar mascota"
        className={`fixed bottom-24 right-6 z-40 w-16 h-16 rounded-full
          bg-[var(--color-luna-300)] text-[var(--color-luna-900)]
          flex items-center justify-center
          shadow-[0_0_24px_rgba(84,172,191,0.6)]
          transition-all duration-300
          hover:scale-110 hover:shadow-[0_0_36px_rgba(84,172,191,0.8)]
          active:scale-95
          ${scrollArriba ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'}`}
      >
        <Plus size={32} strokeWidth={2.5} />
      </button>

      {/* ── Modal de Detalle ── */}
      {mascotaSeleccionada && (
        <DetalleMascota
          mascota={mascotaSeleccionada}
          onClose={() => setMascotaSeleccionada(null)}
        />
      )}

      {/* ── Modal de Formulario ── */}
      {mostrarFormulario && (
        <FormularioMascota
          onCerrar={() => setMostrarFormulario(false)}
          onGuardar={agregarMascota}
        />
      )}
    </div>
  );
}
