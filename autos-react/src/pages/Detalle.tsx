import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Button from "../componets/Button";
import Contenedor from "../componets/Contenedor";
import EstadoCarga from "../componets/EstadoCarga";
import { obtenerAuto, type Auto } from "../data/Auto";
import { ErrorApi } from "../services/api";
import { agregarAlCarrito } from "../services/carrito";
import { useSesion } from "../services/sesion";
import RequiereSesion from "../componets/RequiereSesion";

function Detalle() {
  const { id } = useParams();
  // Resultado de la última búsqueda, junto al id que se pidió
  const [resultado, setResultado] = useState<{
    id?: string;
    auto: Auto | null;
    error: string | null;
  }>({ auto: null, error: null });

  const haySesion = useSesion() !== null;

  // Busca el auto en el backend (GET /api/Autos/{id})
  useEffect(() => {
    if (!id || !haySesion) return;
    let activo = true;
    obtenerAuto(id)
      .then((auto) => activo && setResultado({ id, auto, error: null }))
      .catch((e: ErrorApi) => {
        if (!activo) return;
        // 404/400/500 = no existe: se muestra "Vehículo no encontrado"; otro error = problema de conexión
        // (este backend responde 500 cuando el id no existe)
        const error = e.estado === 404 || e.estado === 400 || e.estado === 500 ? null : e.message;
        setResultado({ id, auto: null, error });
      });
    return () => {
      activo = false;
    };
  }, [id, haySesion]);

  const cargando = resultado.id !== id;
  const { auto, error } = resultado;

  if (!haySesion) return <RequiereSesion texto="Inicia sesión para ver el detalle de este vehículo." />;

  if (cargando || error) {
    return <EstadoCarga cargando={cargando} error={error} />;
  }

  if (!auto) {
    return (
      <Contenedor clase="container text-center my-5 text-white">
        <h2 className="text-danger my-5">Vehículo no encontrado</h2>
        <Link className="btn btn-outline-warning" to="/">
          Volver al Inicio
        </Link>
      </Contenedor>
    );
  }

  const agregar = () => {
    agregarAlCarrito(auto);
    alert(`¡${auto.nombre} añadido al carrito!`);
  };

  return (
    <Contenedor clase="container my-5 text-white">
      <div className="my-4">
        <Link className="btn btn-outline-secondary" to="/">
          ⬅️ Volver a la Tienda
        </Link>
      </div>

      <div className="row g-4 align-items-center">
        <div className="col-md-6">
          <img
            src={auto.img}
            alt={auto.nombre}
            className="img-fluid rounded-4 shadow border border-secondary w-100"
            style={{ maxHeight: "420px", objectFit: "cover" }}
          />
        </div>

        <div className="col-md-6">
          <span className="badge bg-secondary mb-2">ID: {auto.id}</span>
          <h1 className="text-warning fw-bold">{auto.nombre}</h1>
          <p className="fs-5 text-light opacity-75 my-3">{auto.desc}</p>
          <h3 className="text-warning fw-bold mb-4">
            ${auto.precio.toLocaleString("es-CL")}{" "}
            <small className="text-secondary fs-6">/ día</small>
          </h3>

          <div className="d-flex gap-2">
            <Button
              clase="btn btn-warning fw-semibold px-4 py-2"
              alHacerClic={agregar}
            >
              🛒 Añadir al carrito
            </Button>
            <Link to="/proceso" className="btn btn-outline-light px-4 py-2">
              Ir a Pagar
            </Link>
          </div>
        </div>
      </div>
    </Contenedor>
  );
}

export default Detalle;
