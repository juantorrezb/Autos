import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Contenedor from "../componets/Contenedor";
import Tarjeta from "../componets/Tarjeta";
import Button from "../componets/Button";
import EstadoCarga from "../componets/EstadoCarga";
import { listarAutos, type Auto } from "../data/Auto";
import { agregarAlCarrito } from "../services/carrito";
import { useSesion } from "../services/sesion";
import RequiereSesion from "../componets/RequiereSesion";

// El backend pide token también para ver el catálogo (GET /api/Autos).
// Sin sesión se invita a ingresar; con sesión se carga el catálogo
// (la "key" hace que se vuelva a cargar si cambia el usuario).
function Index() {
  const sesion = useSesion();
  return sesion ? <Catalogo key={sesion.token} /> : <RequiereSesion />;
}

function Catalogo() {
  const [autos, setAutos] = useState<Auto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0); // al cambiar, se vuelve a pedir el catálogo

  useEffect(() => {
    let activo = true; // evita actualizar la pantalla si el usuario ya se fue
    listarAutos()
      .then((lista) => activo && setAutos(lista))
      .catch((e: Error) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [intento]);

  const reintentar = () => {
    setCargando(true);
    setError(null);
    setIntento((n) => n + 1);
  };

  const alquilar = (auto: Auto) => {
    agregarAlCarrito(auto);
    alert(`¡${auto.nombre} añadido a la reserva!`);
  };

  return (
    <>
      <h3 className="text-center text-white" style={{ margin: "20px" }}>
        Vehículos Disponibles para Arriendo
      </h3>

      <EstadoCarga cargando={cargando} error={error} alReintentar={reintentar} />
      {!cargando && !error && autos.length === 0 && (
        <p className="text-center text-secondary">
          Aún no hay vehículos en el catálogo.
        </p>
      )}

      <Contenedor clase="container text-center mb-5">
        <div className="row g-4 justify-content-center">
          {autos.map((auto) => (
            <div
              className="col-md-4 d-flex justify-content-center"
              key={auto.id}
            >
              <Tarjeta
                titulo={auto.nombre}
                texto={auto.desc}
                urlImagen={auto.img}
                altImagen={auto.nombre}
                clase="card bg-dark text-white border-secondary h-100 shadow-sm"
              >
                <p className="card-text fw-bold text-warning fs-5">
                  ${auto.precio.toLocaleString("es-CL")} / día
                </p>
                <div className="d-flex justify-content-center gap-2 mt-auto">
                  <Link
                    to={`/detalle/${auto.id}`}
                    className="btn btn-outline-light btn-sm"
                  >
                    Detalle
                  </Link>
                  <Button
                    clase="btn btn-warning btn-sm fw-semibold"
                    alHacerClic={() => alquilar(auto)}
                  >
                    Alquilar
                  </Button>
                </div>
              </Tarjeta>
            </div>
          ))}
        </div>
      </Contenedor>
    </>
  );
}

export default Index;
