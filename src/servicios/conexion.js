const local = new URL(window.location.origin);
local.port = '8000';
export const apiOrigen = new URL(import.meta.env?.VITE_API_URL || local.origin).origin;

export function socketUrl(ruta, token) {
  const url = new URL(ruta, apiOrigen);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('token', token);
  return url.toString();
}

export function fotoUrl(valor) {
  if (!valor) return valor;
  const ruta = valor.replace(/^https?:\/\/(?:127\.0\.0\.1|localhost):8000(?=\/uploads\/)/, '');
  return ruta.startsWith('/uploads/') ? new URL(ruta, apiOrigen).href : valor;
}
