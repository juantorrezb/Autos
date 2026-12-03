import { Link, useNavigate } from "react-router-dom";
import { cerrarSesion, esAdmin, useSesion } from "../services/sesion";

function Navbar() {
  const navigate = useNavigate();
  const sesion = useSesion(); // se actualiza cuando alguien inicia o cierra sesión

  const salir = () => {
    cerrarSesion();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm border-bottom border-secondary">
      <div className="container">
        <Link className="navbar-brand fw-bold text-warning" to="/">
          🚗 Autos Rentados
        </Link>

        <div className="d-flex align-items-center gap-3">
          <Link className="text-white text-decoration-none fw-semibold" to="/">
            Catálogo
          </Link>
          {sesion ? (
            <>
              {esAdmin(sesion) && (
                <Link
                  className="text-warning text-decoration-none fw-semibold"
                  to="/admin"
                >
                  Panel Admin
                </Link>
              )}
              <span className="text-secondary small">Hola, {sesion.nombre}</span>
              <button
                className="btn btn-outline-light btn-sm"
                onClick={salir}
              >
                Cerrar Sesión
              </button>
            </>
          ) : (
            <Link
              className="text-white text-decoration-none fw-semibold"
              to="/login"
            >
              Iniciar Sesión
            </Link>
          )}
          <Link to="/proceso" className="btn btn-warning btn-sm fw-semibold">
            🛒 Carrito
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
