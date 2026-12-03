import { Link } from "react-router-dom";

// El backend exige token para todas las rutas de /api/Autos (incluso para ver el catálogo),
// así que sin sesión se muestra esta invitación a ingresar.
function RequiereSesion({ texto = "Inicia sesión para ver los vehículos disponibles." }) {
  return (
    <div className="container py-5">
      <div
        className="card bg-dark border-secondary text-center text-white p-5 mx-auto rounded-4"
        style={{ maxWidth: 520 }}
      >
        <h4 className="text-warning fw-bold mb-3">🔒 Contenido para usuarios registrados</h4>
        <p className="text-secondary mb-4">{texto}</p>
        <Link to="/login" className="btn btn-warning fw-semibold">
          Iniciar Sesión o Registrarse
        </Link>
      </div>
    </div>
  );
}

export default RequiereSesion;
