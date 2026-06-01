import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = forwardRef(({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  isPassword = false,
  ...props
}, ref) => {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const tipoInput = isPassword ? (mostrarPassword ? 'text' : 'password') : type;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
          {label}
        </label>
      )}
      
      <div className="relative">
        <input
          ref={ref}
          type={tipoInput}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full bg-white/5 border rounded-2xl px-4 py-3 text-base text-white placeholder:text-white/30 
            focus:outline-none focus:ring-1 focus:ring-[var(--color-luna-300)] transition-all
            ${error ? 'border-red-400/60 bg-red-500/5' : 'border-white/10 focus:border-[var(--color-luna-300)] shadow-sm'}
            ${isPassword ? 'pr-12' : ''}
          `}
          {...props}
        />
        
        {isPassword && (
          <button
            type="button"
            onClick={() => setMostrarPassword(!mostrarPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-[var(--color-luna-300)] transition"
          >
            {mostrarPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>

      {/* Mensaje de error con animación */}
      <div className={`overflow-hidden transition-all duration-300 ${error ? 'max-h-10 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
        <p className="text-xs text-red-400 pl-1">{error}</p>
      </div>
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
