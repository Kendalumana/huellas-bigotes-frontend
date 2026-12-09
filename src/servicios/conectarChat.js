export function conectarChat(url, alAbrir, alRecibir, cambiarEstado = () => {}) {
  let activo = true;
  let socket;
  let temporizador;
  let espera = 1000;

  function conectar() {
    cambiarEstado('conectando');
    socket = new WebSocket(url);
    socket.onopen = () => {
      espera = 1000;
      cambiarEstado('conectado');
      alAbrir();
    };
    socket.onmessage = alRecibir;
    socket.onclose = ({ code }) => {
      if (!activo) return;
      if (code === 1008) {
        cambiarEstado('sin_acceso');
        return;
      }
      cambiarEstado('reconectando');
      temporizador = setTimeout(conectar, espera);
      espera = Math.min(espera * 2, 15000);
    };
  }

  conectar();
  return () => {
    activo = false;
    clearTimeout(temporizador);
    socket.onopen = socket.onmessage = socket.onclose = null;
    socket.close();
  };
}
