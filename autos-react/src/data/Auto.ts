import { api } from "../services/api";

// 1. Forma en que React usa un auto en las pantallas
export interface Auto {
  id: string;
  nombre: string;
  precio: number;
  desc: string;
  img: string;
}

// 2. Forma en que el backend (entidad Auto de Spring) envía y recibe un auto
export interface AutoApi {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  urlImagen: string;
  altImagen?: string;
}

export const desdeApi = (a: AutoApi): Auto => ({
  id: String(a.id),
  nombre: a.nombre,
  precio: Number(a.precio),
  desc: a.descripcion,
  img: a.urlImagen,
});

// 3. Llamadas al backend (/api/Autos)
export const listarAutos = async () =>
  (await api.get<AutoApi[]>("/Autos")).map(desdeApi);

export const obtenerAuto = async (id: string) =>
  desdeApi(await api.get<AutoApi>(`/Autos/${id}`));

export const crearAuto = async (auto: AutoApi) =>
  desdeApi(await api.post<AutoApi>("/Autos", auto));

export const eliminarAuto = (id: string) => api.delete(`/Autos/${id}`);

// 4. Catálogo inicial: el backend parte con la tabla de autos vacía, así que el
//    Administrador puede cargar estos 6 autos con un botón del Panel de Administración.
export const CATALOGO_INICIAL: AutoApi[] = [
  {
    nombre: "Lamborghini Huracán",
    precio: 500000,
    descripcion:
      "Superdeportivo italiano con motor V10 atmosférico, tracción integral y aceleración de 0 a 100 km/h en 3.2 segundos.",
    urlImagen: "/assets/lambo.jpg",
  },
  {
    nombre: "Mercedes-Benz Clase S",
    precio: 300000,
    descripcion:
      "Elegancia ejecutiva, tecnología de punta, suspensión neumática y máxima seguridad en ruta.",
    urlImagen: "/assets/mercedes.jpeg",
  },
  {
    nombre: "Rolls Royce Phantom",
    precio: 800000,
    descripcion:
      "El epítome del lujo y la comodidad. Conducción suave, acabados artesanales y máxima insonorización de cabina.",
    urlImagen: "/assets/rollsRoyce.jpg",
  },
  {
    nombre: "Ferrari 488",
    precio: 600000,
    descripcion:
      "Diseño aerodinámico italiano y motor V8 turboalimentado con sonido inconfundible y respuesta inmediata.",
    urlImagen: "/assets/ferrari.jpg",
  },
  {
    nombre: "McLaren 720S",
    precio: 550000,
    descripcion:
      "Estructura monocasco de fibra de carbono ultra liviana con rendimiento de pista homologado para calle.",
    urlImagen: "/assets/Mclarenjpg.jpg",
  },
  {
    nombre: "Bugatti Chiron",
    precio: 900000,
    descripcion:
      "Hiperdeportivo exclusivo con motor W16 quad-turbo de 1500 CV capaz de superar los 400 km/h.",
    urlImagen: "/assets/bugatti.jpg",
  },
].map((a) => ({ ...a, altImagen: a.nombre }));
