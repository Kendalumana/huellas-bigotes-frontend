import React, { useState, useRef } from 'react';
import { X, PawPrint, Upload } from 'lucide-react';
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

export default function FormularioMascota({ onCerrar, onGuardar, mascota = null }) {
  const edadInicial = mascota?.edad ?? mascota?.Edad;
  const esMesesInicial = typeof edadInicial === 'number' && edadInicial > 0 && edadInicial < 1;
  const [unidadEdad, setUnidadEdad] = useState(esMesesInicial ? 'meses' : 'anos');
  const [fotoArchivo, setFotoArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState('');
  const inputFotoRef = useRef(null);
  const mascotaGuardadaRef = useRef(mascota);
  const huboGuardadoRef = useRef(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(esquemaMascota),
    defaultValues: {
      Nombre: mascota?.nombre ?? mascota?.Nombre ?? '',
      Edad: esMesesInicial ? Math.max(1, Math.round(edadInicial * 12)) : (edadInicial ?? ''),
      Peso: mascota?.peso ?? mascota?.Peso ?? '',
      Especie: mascota?.especie ?? mascota?.Especie ?? 'Perro',
      Raza: mascota?.raza ?? mascota?.Raza ?? '',
      Descripcion: mascota?.descripcion ?? mascota?.Descripcion ?? '',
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
    setErrorGuardado('');
    let datosGuardados = false;
    try {
      const edadEnAnos = unidadEdad === 'meses'
        ? Math.max(0.01, Number((data.Edad / 12).toFixed(2)))
        : data.Edad;
      const datos = {
        nombre: data.Nombre,
        edad: edadEnAnos,
        peso: data.Peso,
        especie: data.Especie,
        raza: data.Raza,
        descripcion: data.Descripcion || '',
      };
      const guardada = mascotaGuardadaRef.current;
      const res = guardada
        ? await api.put(`/mascotas/${guardada.id || guardada.Id}`, datos)
        : await api.post('/mascotas/', datos);

      let mascotaCreada = res.data;
      datosGuardados = true;
      mascotaGuardadaRef.current = mascotaCreada;
      huboGuardadoRef.current = true;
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

      onGuardar(mascotaCreada);

    } catch (error) {
      console.error('Error al guardar la mascota', error);
      const detalle = error?.response?.data?.detail;
      const mensaje = typeof detalle === 'string' ? detalle : 'Revisá los datos y la conexión e intentá de nuevo.';
      setErrorGuardado(datosGuardados ? `Los datos de la mascota se guardaron, pero no se pudo subir la foto. ${mensaje}` : mensaje);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[#021c36] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden">

        <div className="flex justify-between items-center px-6 pt-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--color-luna-300)]/20 flex items-center justify-center">
              <PawPrint size={20} className="text-[var(--color-luna-300)]" />
            </div>
            <h2 className="text-xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">
              {mascota ? 'Editar mascota' : 'Nueva mascota'}
            </h2>
          </div>
          <button
            onClick={() => huboGuardadoRef.current ? onGuardar(mascotaGuardadaRef.current) : onCerrar()}
            disabled={cargando}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-[var(--color-luna-300)] transition"
          >
            <X size={20} />
          </button>
        </div>

        <form id="formulario-mascota" onSubmit={handleSubmit(manejarEnvio)} className="overflow-y-auto flex-1 min-h-0 p-6 flex flex-col gap-5">
          {errorGuardado && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{errorGuardado}</p>}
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

          <div className="grid grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
                  Edad
                </label>
                <div className="flex rounded-lg bg-white/5 border border-white/10 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setUnidadEdad('anos')}
                    className={`px-2 py-0.5 rounded-md font-semibold transition ${unidadEdad === 'anos' ? 'bg-[var(--color-luna-300)] text-[var(--color-luna-900)]' : 'text-white/60'}`}
                  >
                    Años
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnidadEdad('meses')}
                    className={`px-2 py-0.5 rounded-md font-semibold transition ${unidadEdad === 'meses' ? 'bg-[var(--color-luna-300)] text-[var(--color-luna-900)]' : 'text-white/60'}`}
                  >
                    Meses
                  </button>
                </div>
              </div>
              <Input
                type="number"
                step={unidadEdad === 'meses' ? '1' : 'any'}
                placeholder={unidadEdad === 'meses' ? 'Ej: 4' : 'Ej: 3'}
                error={errors.Edad?.message}
                {...register('Edad')}
              />
            </div>
            <Input
              label="Peso (kg)"
              type="number"
              step="any"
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
              <input ref={inputFotoRef} type="file" className="hidden" accept="image/jpeg,image/png,image/webp,image/gif" onChange={manejarArchivo} disabled={cargando} />
              <Upload size={28} className={`text-[var(--color-luna-300)] ${fotoArchivo ? 'opacity-100' : 'opacity-60'}`} />
              <p className="text-sm text-white/40 text-center">
                {fotoArchivo ? fotoArchivo.name : 'Toca para seleccionar una foto'}
              </p>
              <p className="text-xs text-white/40 text-center">JPG, PNG, WebP o GIF, máximo 5 MB.</p>
            </label>
          </div>

        </form>
        <div className="shrink-0 border-t border-white/10 bg-[#021c36] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="submit"
            form="formulario-mascota"
            disabled={cargando}
            className="w-full py-4 rounded-2xl font-semibold font-['Outfit'] text-[var(--color-luna-900)] bg-[var(--color-luna-300)] shadow-[0_0_20px_rgba(84,172,191,0.4)] hover:bg-[var(--color-luna-100)] transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {cargando ? 'Guardando...' : 'Guardar mascota'}
          </button>
        </div>
      </div>
    </div>
  );
}
