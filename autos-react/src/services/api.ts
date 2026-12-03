// Cliente HTTP para hablar con el backend Spring Boot.
// La URL se puede cambiar con la variable VITE_API_URL (ver .env.example).
import { obtenerToken, cerrarSesion } from "./sesion";

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? "http://localhost:4040/api";

export class ErrorApi extends Error {
  estado: number;
  constructor(mensaje: string, estado: number) {
    super(mensaje);
    this.estado = estado;
  }
}

async function solicitar<T>(
  ruta: string,
  opciones: RequestInit = {},
): Promise<T> {
  const headers = new Headers(opciones.headers);
  if (opciones.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = obtenerToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers });
  } catch {
    throw new ErrorApi(
      "No se pudo conectar con el servidor. ¿Está corriendo el backend en el puerto 4040?",
      0,
    );
  }

  // Este backend responde 403 (o 401) cuando falta el token o está vencido.
  // Si había token, se borra la sesión para que el usuario vuelva a ingresar.
  const sinPermiso = respuesta.status === 401 || respuesta.status === 403;
  if (sinPermiso && token) cerrarSesion();

  const texto = await respuesta.text();
  let datos: unknown = null;
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = texto;
    }
  }

  if (!respuesta.ok) {
    // Algunos controladores (ej: AdminController) devuelven el error como texto plano
    const textoPlano = typeof datos === "string" && datos ? datos : null;
    const mensaje =
      textoPlano ??
      (sinPermiso
        ? token
          ? "Tu sesión expiró. Inicia sesión nuevamente."
          : "Debes iniciar sesión."
        : respuesta.status >= 500
          ? "El servidor no pudo procesar la solicitud. Revisa los datos o la consola del backend."
          : `Error ${respuesta.status} del servidor.`);
    throw new ErrorApi(mensaje, respuesta.status);
  }

  return datos as T;
}

export const api = {
  get: <T>(ruta: string) => solicitar<T>(ruta),
  post: <T>(ruta: string, cuerpo: unknown) =>
    solicitar<T>(ruta, { method: "POST", body: JSON.stringify(cuerpo) }),
  put: <T>(ruta: string, cuerpo: unknown) =>
    solicitar<T>(ruta, { method: "PUT", body: JSON.stringify(cuerpo) }),
  delete: <T = void>(ruta: string) => solicitar<T>(ruta, { method: "DELETE" }),
};
