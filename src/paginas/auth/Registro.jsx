import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Input from '../../componentes/ui/Input';
import Button from '../../componentes/ui/Button';
import { useAuth } from '../../contextos/AuthContext';

const TOTAL_STEPS = 3;

const registroSchema = z.object({
  rol: z.enum(['dueno', 'cuidador']),
  username: z.string().trim().min(3, 'El nombre de usuario debe tener al menos 3 caracteres').regex(/^\S+$/, 'El nombre de usuario no puede contener espacios'),
  email: z.string().trim().email('Ingresa un correo electrónico válido (ej: maria@ejemplo.com)'),
  password: z.string().refine(val => Array.from(val).length >= 6, 'La contraseña debe tener al menos 6 caracteres')
    .refine(val => val.trim().length > 0, 'La contraseña no puede estar vacía')
    .refine(val => !val.includes('\0'), 'La contraseña contiene un carácter no permitido')
    .refine(val => new TextEncoder().encode(val).length <= 72, 'La contraseña no puede superar 72 bytes'),
  cedula: z.string()
    .transform(val => val.replace(/[^0-9]/g, ''))
    .refine(val => val.length === 9, 'Cédula física debe tener exactamente 9 dígitos numéricos'),
  telefono: z.string()
    .transform(val => val.replace(/[^0-9]/g, ''))
    .refine(val => val.length === 8, 'Teléfono debe tener exactamente 8 dígitos'),
  direccion: z.string().trim().min(10, 'Por favor ingresa una dirección más detallada (mínimo 10 caracteres)'),
  consentimiento: z.literal(true, { errorMap: () => ({ message: 'Debes aceptar el aviso de privacidad y seguridad para continuar.' }) }),
});

export default function Registro() {
  const [step, setStep] = useState(1);
  const [errorServidor, setErrorServidor] = useState('');
  const [cargando, setCargando] = useState(false);
  const { registro } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registroSchema),
    mode: 'onTouched',
    defaultValues: {
      rol: 'dueno',
      username: '', email: '', password: '', cedula: '', telefono: '', direccion: ''
    }
  });

  const avanzar = async () => {
    setErrorServidor('');
    let camposAValidar = [];
    if (step === 1) camposAValidar = ['username', 'email', 'password', 'rol'];
    if (step === 2) camposAValidar = ['cedula'];
    
    const isValid = await trigger(camposAValidar);
    if (isValid) setStep(s => Math.min(s + 1, TOTAL_STEPS));
  };

  const retroceder = () => {
    setErrorServidor('');
    if (step === 1) navigate('/login');
    else setStep(s => Math.max(s - 1, 1));
  };

  const finalizar = async (data) => {
    setCargando(true);
    setErrorServidor('');
    const res = await registro(data);
    setCargando(false);
    if (res.exito) {
      navigate(data.rol === 'cuidador' ? '/suscripciones' : '/mis-mascotas');
    } else {
      setErrorServidor(res.mensaje);
      const mensaje = res.mensaje.toLowerCase();
      if (mensaje.includes('cédula')) setStep(2);
      else if (mensaje.includes('usuario') || mensaje.includes('correo') || mensaje.includes('contraseña') || mensaje.includes('cuenta')) setStep(1);
    }
  };

  // Renderizadores de pasos
  const renderPaso1 = () => (
    <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="mb-2">
        <h2 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">¡Crea tu cuenta! ✨</h2>
        <p className="text-[var(--color-luna-300)] font-light text-sm">Dinos cómo quieres llamarte y tu correo para empezar.</p>
      </div>
      <div>
        <label className="block mb-4">Tipo de cuenta
          <select className="block w-full rounded-lg p-2 bg-[var(--color-luna-800)]" {...register('rol')}>
            <option value="dueno">Dueño de mascota</option>
            <option value="cuidador">Cuidador</option>
          </select>
        </label>
        <Input label="Nombre de Usuario" placeholder="Ej: maria_cr" error={errors.username?.message} {...register('username')} />
        <p className="text-[10px] text-[var(--color-luna-300)]/80 mt-1 pl-1">Tu apodo único en la aplicación. Sin espacios.</p>
      </div>
      <div>
        <Input label="Correo Electrónico" type="email" placeholder="maria@ejemplo.com" error={errors.email?.message} {...register('email')} />
        <p className="text-[10px] text-[var(--color-luna-300)]/80 mt-1 pl-1">Te enviaremos avisos importantes sobre el cuidado de tus mascotas.</p>
      </div>
      <div>
        <Input label="Contraseña" isPassword={true} placeholder="Elige una clave segura" error={errors.password?.message} {...register('password')} />
        <p className="text-[10px] text-[var(--color-luna-300)]/80 mt-1 pl-1">Debe tener al menos 6 letras o números.</p>
      </div>
      <Button type="button" onClick={avanzar} className="mt-4">Siguiente paso ➜</Button>
    </div>
  );

  const renderPaso2 = () => (
    <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="mb-2">
        <h2 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">Tu identificación</h2>
        <p className="text-[var(--color-luna-300)] font-light text-sm leading-relaxed">
          Ingresa tu número de cédula para completar el registro.
        </p>
      </div>
      <div>
        <Input label="Cédula (Costa Rica)" type="text" inputMode="numeric" placeholder="Ej: 102340567" error={errors.cedula?.message} {...register('cedula', {
            onChange: (e) => { e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 9); }
        })} />
        <p className="text-[10px] text-[var(--color-luna-300)]/80 mt-1 pl-1">Digita los 9 números seguidos, sin guiones ni espacios.</p>
      </div>
      <div className="bg-[var(--color-luna-300)]/10 border border-[var(--color-luna-300)]/30 rounded-2xl p-4 flex gap-3 mt-2 items-start">
        <CheckCircle2 className="text-[var(--color-luna-300)] shrink-0 mt-0.5" size={20} />
        <p className="text-xs text-[var(--color-luna-100)]/80 leading-relaxed">
          Revisamos el formato y que la cédula no esté registrada. No se consulta el Registro Civil.
        </p>
      </div>
      <Button type="button" onClick={avanzar} className="mt-4">Continuar ➜</Button>
    </div>
  );

  const renderPaso3 = () => (
    <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="mb-2">
        <h2 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">¡Último paso! 🎉</h2>
        <p className="text-[var(--color-luna-300)] font-light text-sm">Dinos cómo contactarte y dónde vives para el cuidado de tus mascotas.</p>
      </div>
      <div>
        <Input label="Teléfono de Contacto" type="tel" placeholder="Ej: 88888888" error={errors.telefono?.message} {...register('telefono', {
            onChange: (e) => { e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 8); }
        })} />
        <p className="text-[10px] text-[var(--color-luna-300)]/80 mt-1 pl-1">Digita los 8 números seguidos de tu celular o casa.</p>
      </div>
      <div className="flex flex-col gap-1.5 w-full">
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">Dirección de tu Hogar</label>
        <textarea
          {...register('direccion')}
          placeholder="Ej: San José, Montes de Oca, del parque central 100m norte..."
          rows={3}
          className={`w-full bg-white/5 border rounded-2xl px-4 py-3 text-base text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[var(--color-luna-300)] transition-all resize-none ${errors.direccion ? 'border-red-400/60 bg-red-500/5' : 'border-white/10 focus:border-[var(--color-luna-300)] shadow-sm'}`}
        />
        <p className="text-[10px] text-[var(--color-luna-300)]/80 pl-1 mt-0.5">Describe detalladamente señas o puntos de referencia importantes.</p>
        {errors.direccion && <p className="text-xs text-red-400 pl-1 mt-1">{errors.direccion.message}</p>}
      </div>
      <Button type="submit" disabled={cargando} className="mt-4">{cargando ? 'Guardando tu perfil...' : '¡Listo, Registrarme! 🐾'}</Button>
    </div>
  );

  return (
    <div className="h-[100dvh] bg-[var(--color-luna-900)] flex flex-col p-6 text-white overflow-y-auto">
      <div className="w-full max-w-sm mx-auto flex flex-col pb-32">
        
        {/* Header con botón atrás */}
        <div className="flex items-center mb-8 relative">
          <button type="button" onClick={retroceder} className="absolute left-0 p-2 -ml-2 rounded-full hover:bg-white/10 text-[var(--color-luna-300)] transition">
            <ChevronLeft size={28} />
          </button>
          <div className="flex-1 text-center font-['Outfit'] font-bold tracking-wide text-white/50">
            PASO {step} DE {TOTAL_STEPS}
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="w-full h-1.5 bg-white/10 rounded-full mb-8 overflow-hidden">
          <div 
            className="h-full bg-[var(--color-luna-300)] transition-all duration-500 ease-out rounded-full shadow-[0_0_10px_rgba(84,172,191,0.5)]"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>

        {/* Banner de Error de Servidor */}
        {errorServidor && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex gap-3 items-start animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-sm">!</div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-red-200 font-['Outfit']">Error de Registro</h4>
              <p className="text-xs text-red-300/90 mt-0.5 leading-relaxed">{errorServidor}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(finalizar)}>
          {step === 1 && renderPaso1()}
          {step === 2 && renderPaso2()}
          {step === 3 && (
            <>
              <label className="mb-4 flex items-start gap-3 rounded-2xl bg-white/5 border border-white/10 p-3.5 text-xs text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('consentimiento')}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-luna-300)] shrink-0"
                />
                <span>
                  Acepto los términos de uso y privacidad de Huellas y Bigotes, y entiendo que administración puede supervisar conversaciones ante reportes de seguridad.
                </span>
              </label>
              {errors.consentimiento && (
                <p className="text-xs text-red-400 mb-3 -mt-2 pl-1">{errors.consentimiento.message}</p>
              )}
              {renderPaso3()}
            </>
          )}
        </form>

      </div>
    </div>
  );
}
