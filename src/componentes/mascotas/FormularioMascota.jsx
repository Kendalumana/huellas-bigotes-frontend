import React, { useState, useRef } from 'react';
import { X, PawPrint, Upload, CheckCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '../../servicios/api';
import Input from '../ui/Input';

const esquemaMascota = z.object({
  Nombre: z.string().min(1, 'El nombre es requerido'),
  Edad: z.coerce.number({ invalid_type_error: "Ingresa una edad válida" }).positive('Ingresa una edad válida'),
  Peso: z.coerce.number({ invalid_type_error: "Ingresa un peso válido" }).positive('Ingresa un peso válido'),
  Especie: z.string().min(1, 'La especie es requerida'),
  Raza: z.string().min(1, 'La raza es requerida'),
  Descripcion: z.string().optional(),
});

const ESPECIES = ['Perro', 'Gato', 'Conejo', 'Ave', 'Otro'];

export default function FormularioMascota({ onCerrar, onGuardar }) {
  const [fotoArchivo, setFotoArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [toast, setToast] = useState(null);
  const inputFotoRef = useRef(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(esquemaMascota),
    defaultValues: {
      Nombre: '',
      Edad: '',
      Peso: '',
      Especie: 'Perro',
      Raza: '',
      Descripcion: '',
    },
  });

  const especieActual = watch('Especie');

  const manejarArchivo = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFotoArchivo(e.target.files[0]);
    }
  };

  const manejarEnvio = async (data) => {
    if (cargando) return;
    setCargando(true);
    try {
      const res = await api.post('/mascotas/', {
        nombre: data.Nombre,
        edad: data.Edad,
        peso: data.Peso,
        especie: data.Especie,
        raza: data.Raza,
        descripcion: data.Descripcion,
        url_imagen: ''
      });

      let mascotaCreada = res.data;
      const mascotaId = mascotaCreada.Id || mascotaCreada.id;

      if (fotoArchivo && mascotaId) {
        const formData = new FormData();
        formData.append('file', fotoArchivo);
        const resFoto = await api.post(`/mascotas/${mascotaId}/foto`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        mascotaCreada.UrlImagen = resFoto.data.url || resFoto.data.url_imagen;
      }

      setFotoArchivo(null);
      if (inputFotoRef.current) inputFotoRef.current.value = '';

      setToast('¡Mascota guardada exitosamente!');
      setTimeout(() => {
        setToast(null);
        onGuardar(mascotaCreada);
      }, 1500);

    } catch (error) {
      console.error('Error al guardar la mascota', error);
      const msg = error?.response?.data?.detail || 'Error al guardar la mascota';
      alert(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#021c36] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">

        {toast && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500/90 backdrop-blur text-white font-semibold shadow-xl animate-bounce">
            <CheckCircle size={18} />
            {toast}
          </div>
        )}

        <div className="flex justify-between items-center px-6 pt-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-luna-300)]/20 flex items-center justify-center">
              <PawPrint size={20} className="text-[var(--color-luna-300)]" />
            </div>
            <h2 className="text-xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">
              Nueva Mascota
            </h2>
          </div>
          <button
            onClick={onCerrar}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-[var(--color-luna-300)] transition"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(manejarEnvio)} className="overflow-y-auto flex-1 p-6 flex flex-col gap-5">
          <Input
            label="Nombre"
            placeholder="Ej: Luna"
            error={errors.Nombre?.message}
            {...register('Nombre')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
              Especie
            </label>
            <div className="flex gap-2 flex-wrap">
              {ESPECIES.map((esp) => (
                <button
                  key={esp}
                  type="button"
                  onClick={() => setValue('Especie', esp, { shouldValidate: true })}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition
                    ${especieActual === esp
                      ? 'bg-[var(--color-luna-300)] text-[var(--color-luna-900)] border-[var(--color-luna-300)] shadow-[0_0_12px_rgba(84,172,191,0.4)]'
                      : 'bg-white/5 text-[var(--color-luna-100)] border-white/10 hover:border-[var(--color-luna-300)]'
                    }`}
                >
                  {esp}
                </button>
              ))}
            </div>
            {errors.Especie && <p className="text-xs text-red-400 pl-1">{errors.Especie.message}</p>}
          </div>

          <Input
            label="Raza"
            placeholder="Ej: Border Collie"
            error={errors.Raza?.message}
            {...register('Raza')}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Edad (años)"
              type="number"
              placeholder="Ej: 3"
              error={errors.Edad?.message}
              {...register('Edad')}
            />
            <Input
              label="Peso (kg)"
              type="number"
              placeholder="Ej: 12.5"
              error={errors.Peso?.message}
              {...register('Peso')}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
              Descripción <span className="normal-case opacity-50">(opcional)</span>
            </label>
            <textarea
              {...register('Descripcion')}
              placeholder="Cuéntanos sobre tu peludo..."
              rows={3}
              className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-luna-300)] transition resize-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
              Foto principal
            </label>
            <label className={`border-2 ${fotoArchivo ? 'border-[var(--color-luna-300)]' : 'border-dashed border-white/10'} rounded-2xl p-6 flex flex-col items-center gap-3 hover:border-[var(--color-luna-300)] transition cursor-pointer`}>
              <input ref={inputFotoRef} type="file" className="hidden" accept="image/*" onChange={manejarArchivo} disabled={cargando} />
              <Upload size={28} className={`text-[var(--color-luna-300)] ${fotoArchivo ? 'opacity-100' : 'opacity-60'}`} />
              <p className="text-sm text-white/40 text-center">
                {fotoArchivo ? fotoArchivo.name : 'Toca para seleccionar una foto'}
              </p>
            </label>
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="mt-2 w-full py-4 rounded-2xl font-semibold font-['Outfit'] text-[var(--color-luna-900)] bg-[var(--color-luna-300)] shadow-[0_0_20px_rgba(84,172,191,0.4)] hover:bg-[var(--color-luna-100)] transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {cargando ? 'Guardando...' : 'Guardar Mascota'}
          </button>
        </form>
      </div>
    </div>
  );
}
