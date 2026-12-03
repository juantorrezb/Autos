import type { Auto } from "../data/Auto";

// El carrito vive en el navegador hasta que se confirma el pago (ahí se crea la Boleta en el backend)
export interface ItemCarrito extends Auto {
  cantidad: number;
}

const CLAVE = "carritoCompras";

export function leerCarrito(): ItemCarrito[] {
  try {
    const lista: ItemCarrito[] = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    // Descarta autos del catálogo antiguo (ids de texto como "lambo") que no existen en la base de datos
    return lista.filter((item) => /^\d+$/.test(String(item.id)));
  } catch {
    return [];
  }
}

export function guardarCarrito(lista: ItemCarrito[]) {
  localStorage.setItem(CLAVE, JSON.stringify(lista));
}

export function agregarAlCarrito(auto: Auto) {
  const carrito = leerCarrito();
  const existe = carrito.find((item) => item.id === auto.id);
  if (existe) existe.cantidad += 1;
  else carrito.push({ ...auto, cantidad: 1 });
  guardarCarrito(carrito);
}
