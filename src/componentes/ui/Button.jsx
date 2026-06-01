import React from 'react';

export default function Button({
  children,
  onClick,
  variant = 'primary', // primary, secondary, ghost, google
  type = 'button',
  disabled = false,
  className = ''
}) {
  const baseStyles = "relative flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden";
  
  const variants = {
    primary: "bg-[var(--color-luna-300)] text-[var(--color-luna-900)] shadow-[0_0_20px_rgba(84,172,191,0.3)] hover:bg-[var(--color-luna-100)]",
    secondary: "bg-white/10 text-white border border-white/10 hover:bg-white/20",
    ghost: "bg-transparent text-[var(--color-luna-100)] hover:text-[var(--color-luna-300)] opacity-80 hover:opacity-100 py-2",
    google: "bg-transparent border border-white/20 text-white hover:bg-white/5",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
