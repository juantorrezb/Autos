import { useMemo, useSyncExternalStore } from "react";

// Guarda la sesión que devuelve el backend (/api/auth/login o /register)
export interface Sesion {
  token: string;
  nombre: string;
  correo: string;
  roles: string[];
}

const CLAVE = "sesion";
const EVENTO = "sesion-cambio";

export function obtenerSesion(): Sesion | null {
  try {
    const guardada = localStorage.getItem(CLAVE);
    return guardada ? (JSON.parse(guardada) as Sesion) : null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion: Sesion) {
  localStorage.setItem(CLAVE, JSON.stringify(sesion));
  window.dispatchEvent(new Event(EVENTO));
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE);
  window.dispatchEvent(new Event(EVENTO));
}

export const obtenerToken = () => obtenerSesion()?.token ?? null;

export const esAdmin = (sesion: Sesion | null = obtenerSesion()) =>
  !!sesion?.roles?.includes("ROLE_ADMIN");

// Permite a un componente (ej: Navbar) reaccionar cuando alguien inicia o cierra sesión
export function escucharSesion(callback: () => void) {
  window.addEventListener(EVENTO, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENTO, callback);
    window.removeEventListener("storage", callback);
  };
}

// Hook: devuelve la sesión actual y vuelve a renderizar cuando alguien entra o sale
export function useSesion(): Sesion | null {
  const guardada = useSyncExternalStore(escucharSesion, () =>
    localStorage.getItem(CLAVE),
  );
  return useMemo(() => {
    try {
      return guardada ? (JSON.parse(guardada) as Sesion) : null;
    } catch {
      return null;
    }
  }, [guardada]);
}
