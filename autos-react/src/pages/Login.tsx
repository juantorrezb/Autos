import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../componets/Button";
import {
  validarFormulario,
  reglasLogin,
  reglasRegistro,
} from "../utils/validaciones";
import { api, ErrorApi } from "../services/api";
import { guardarSesion, esAdmin, type Sesion } from "../services/sesion";

const DATOS_VACIOS = { nombre: "", rut: "", correo: "", password: "" };

function Login() {
  const [datos, setDatos] = useState(DATOS_VACIOS);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [esRegistro, setEsRegistro] = useState(false); // Alterna entre Login y Registro
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  // Un solo handler para todos los inputs (usa el atributo "name")
  const cambiar = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDatos({ ...datos, [e.target.name]: e.target.value });
    setErrores({ ...errores, [e.target.name]: "" });
  };

  const claseInput = (campo: string) =>
    `form-control bg-black text-white border-secondary ${errores[campo] ? "is-invalid" : ""}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;

    const resultado = esRegistro
      ? validarFormulario(datos, reglasRegistro)
      : validarFormulario(
          { correo: datos.correo, password: datos.password },
          reglasLogin,
        );
    setErrores(resultado.errores as Record<string, string>);
    if (!resultado.esValido) return;

    setEnviando(true);
    try {
      // Registro: POST /api/auth/register  |  Inicio de sesión: POST /api/auth/login
      const sesion = esRegistro
        ? await api.post<Sesion>("/auth/register", {
            nombre: datos.nombre.trim(),
            rut: datos.rut.replace(/\./g, "").trim().toUpperCase(),
            correo: datos.correo.trim(),
            password: datos.password,
          })
        : await api.post<Sesion>("/auth/login", {
            correo: datos.correo.trim(),
            password: datos.password,
          });

      guardarSesion(sesion);
      const admin = esAdmin(sesion);
      alert(
        esRegistro
          ? `¡Bienvenido, ${sesion.nombre}! Tu cuenta fue creada.`
          : admin
            ? "¡Acceso concedido! Entrando al Panel de Administración."
            : "Sesión iniciada con éxito.",
      );
      navigate(admin ? "/admin" : "/");
    } catch (error) {
      const e = error as ErrorApi;
      if (!esRegistro && (e.estado === 401 || e.estado === 403)) {
        // El backend responde 403 cuando el correo o la contraseña no coinciden
        alert("Correo o contraseña incorrectos.");
      } else if (esRegistro && e.estado >= 500) {
        // El backend responde 500 cuando el correo o el RUT ya existen
        alert("No se pudo crear la cuenta. Es posible que el correo o el RUT ya estén registrados.");
      } else {
        alert(e.message);
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container py-5 text-white">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <div className="card bg-dark border-secondary p-4 p-md-5 shadow-lg rounded-4 text-center">
            <h2 className="text-warning fw-bold mb-3">
              {esRegistro ? "Crear Cuenta" : "Iniciar Sesión"}
            </h2>
            <p className="text-secondary small mb-4">
              {esRegistro
                ? "Regístrate para reservar vehículos"
                : "Ingresa tus credenciales para continuar"}
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {esRegistro && (
                <>
                  <div className="mb-3 text-start">
                    <label className="form-label text-light small">
                      Nombre Completo
                    </label>
                    <input
                      name="nombre"
                      type="text"
                      placeholder="Juan Pérez"
                      className={claseInput("nombre")}
                      value={datos.nombre}
                      onChange={cambiar}
                    />
                    {errores.nombre && (
                      <div className="invalid-feedback">{errores.nombre}</div>
                    )}
                  </div>

                  <div className="mb-3 text-start">
                    <label className="form-label text-light small">RUT</label>
                    <input
                      name="rut"
                      type="text"
                      placeholder="12345678-5"
                      className={claseInput("rut")}
                      value={datos.rut}
                      onChange={cambiar}
                    />
                    {errores.rut && (
                      <div className="invalid-feedback">{errores.rut}</div>
                    )}
                  </div>
                </>
              )}

              <div className="mb-3 text-start">
                <label className="form-label text-light small">
                  Correo Electrónico
                </label>
                <input
                  name="correo"
                  type="email"
                  placeholder="admin@tuproyecto.cl"
                  className={claseInput("correo")}
                  value={datos.correo}
                  onChange={cambiar}
                />
                {errores.correo && (
                  <div className="invalid-feedback">{errores.correo}</div>
                )}
              </div>

              <div className="mb-4 text-start">
                <label className="form-label text-light small">
                  Contraseña
                </label>
                <input
                  name="password"
                  type="password"
                  placeholder="admin123"
                  className={claseInput("password")}
                  value={datos.password}
                  onChange={cambiar}
                />
                {errores.password && (
                  <div className="invalid-feedback">{errores.password}</div>
                )}
              </div>

              <Button
                tipo="submit"
                clase="btn btn-warning w-100 py-2 fw-bold text-dark mb-3"
              >
                {enviando
                  ? "Enviando..."
                  : esRegistro
                    ? "Registrarse"
                    : "Ingresar"}
              </Button>

              {/* Botón simple para cambiar entre Login y Registro sin alterar el diseño */}
              <button
                type="button"
                className="btn btn-link text-warning text-decoration-none small d-block mx-auto mb-3"
                onClick={() => {
                  setEsRegistro(!esRegistro);
                  setErrores({});
                }}
              >
                {esRegistro
                  ? "¿Ya tienes cuenta? Inicia sesión aquí"
                  : "¿No tienes cuenta? Regístrate aquí"}
              </button>

              <div className="p-2 border border-secondary rounded bg-black text-secondary small mb-3">
                <span className="text-warning fw-bold">
                  Cuenta Admin de prueba:
                </span>
                <br />
                admin@tuproyecto.cl / admin123
              </div>

              <Link
                to="/"
                className="text-secondary text-decoration-none small d-block"
              >
                ← Volver al Catálogo
              </Link>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
