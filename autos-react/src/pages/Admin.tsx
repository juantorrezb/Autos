import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Tarjeta from "../componets/Tarjeta";
import Button from "../componets/Button";
import EstadoCarga from "../componets/EstadoCarga";
import {
  listarAutos,
  crearAuto,
  eliminarAuto,
  CATALOGO_INICIAL,
  type Auto,
} from "../data/Auto";
import { validarFormulario, reglasAuto } from "../utils/validaciones";
import { api, ErrorApi } from "../services/api";
import { cerrarSesion, esAdmin } from "../services/sesion";

const FOTOS = [
  { nombre: "Mercedes-Benz", ruta: "/assets/mercedes.jpeg" },
  { nombre: "Lamborghini", ruta: "/assets/lambo.jpg" },
  { nombre: "Ferrari", ruta: "/assets/ferrari.jpg" },
  { nombre: "Rolls Royce", ruta: "/assets/rollsRoyce.jpg" },
  { nombre: "McLaren", ruta: "/assets/Mclarenjpg.jpg" },
  { nombre: "Bugatti", ruta: "/assets/bugatti.jpg" },
];

// Datos que devuelve el backend para Boletas y Usuarios
interface Boleta {
  id: number;
  nombreCliente: string;
  rutCliente: string;
  total: number;
  estado: string;
  fechaEmision: string;
  autos: { id: number; nombre: string }[];
}

interface Usuario {
  id: number;
  roles: { nombre: string }[];
}

const colorEstado = (estado: string) =>
  estado.toLowerCase() === "confirmado"
    ? "bg-success"
    : estado.toLowerCase() === "pendiente"
      ? "bg-warning text-dark"
      : "bg-secondary";

// Pide al backend todo lo que muestra el panel
async function cargarDatosAdmin() {
  const [autos, boletas, usuarios] = await Promise.all([
    listarAutos(),
    api.get<Boleta[]>("/Boletas"),
    api.get<Usuario[]>("/usuarios"),
  ]);
  return {
    autos,
    boletas: [...boletas].sort((a, b) => b.id - a.id),
    totalClientes: usuarios.filter((u) =>
      u.roles?.some((r) => r.nombre === "ROLE_CLIENTE"),
    ).length,
  };
}

const FORM_VACIO = {
  marca: "",
  modelo: "",
  precio: "",
  img: "/assets/lambo.jpg",
  desc: "",
};

function Admin() {
  const navigate = useNavigate();

  const [autos, setAutos] = useState<Auto[]>([]);
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [totalClientes, setTotalClientes] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [guardando, setGuardando] = useState(false);

  // Si la sesión no es válida, se vuelve al login
  const manejarError = useCallback(
    (e: unknown) => {
      if (e instanceof ErrorApi && (e.estado === 401 || e.estado === 403)) {
        alert("Tu sesión expiró o no tienes permisos. Inicia sesión como Administrador.");
        navigate("/login");
        return;
      }
      alert((e as Error).message);
    },
    [navigate],
  );

  const [intento, setIntento] = useState(0); // al cambiar, se recargan los datos

  // Solo el administrador puede entrar. Si lo es, se cargan autos, boletas y usuarios
  useEffect(() => {
    if (!esAdmin()) {
      alert("Acceso denegado. Debes identificarte como Administrador.");
      navigate("/login");
      return;
    }
    let activo = true;
    cargarDatosAdmin()
      .then((datos) => {
        if (!activo) return;
        setAutos(datos.autos);
        setBoletas(datos.boletas);
        setTotalClientes(datos.totalClientes);
        setError(null);
      })
      .catch((e) => {
        if (!activo) return;
        if (e instanceof ErrorApi && (e.estado === 401 || e.estado === 403)) {
          manejarError(e);
        } else {
          setError((e as Error).message);
        }
      })
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [navigate, manejarError, intento]);

  const reintentar = () => {
    setCargando(true);
    setError(null);
    setIntento((n) => n + 1);
  };

  // Un solo handler para todos los campos (usa el atributo "name")
  const cambiar = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrores({ ...errores, [e.target.name]: "" });
  };

  const claseInput = (campo: string) =>
    `form-control bg-black text-white border-secondary ${errores[campo] ? "is-invalid" : ""}`;

  const handleGuardarAuto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;

    const resultado = validarFormulario(form, reglasAuto);
    setErrores(resultado.errores as Record<string, string>);
    if (!resultado.esValido) return;

    const nombre = `${form.marca.trim()} ${form.modelo.trim()}`;
    setGuardando(true);
    try {
      // POST /api/Autos (requiere token de ADMIN)
      const nuevo = await crearAuto({
        nombre,
        precio: Number(form.precio),
        descripcion:
          form.desc.trim() || "Vehículo de alta gama disponible para arriendo.",
        urlImagen: form.img,
        altImagen: nombre,
      });
      setAutos([...autos, nuevo]);
      alert("¡Vehículo agregado al catálogo con éxito!");
      setForm(FORM_VACIO);
      setMostrarForm(false);
    } catch (e) {
      manejarError(e);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (auto: Auto) => {
    if (!window.confirm(`¿Deseas eliminar el vehículo "${auto.nombre}"?`)) return;
    try {
      // DELETE /api/Autos/{id} (requiere token de ADMIN)
      await eliminarAuto(auto.id);
      setAutos(autos.filter((a) => a.id !== auto.id));
    } catch (e) {
      if (e instanceof ErrorApi && (e.estado === 405 || e.estado === 500)) {
        // En el backend, @DeleteMapping de AutoController no tiene "/{id}",
        // por eso DELETE /api/Autos/{id} no existe (405) y el auto no se puede borrar.
        alert(
          "El backend no permitió eliminar el vehículo.\n" +
            'Para habilitarlo, en AutoController.java cambia @DeleteMapping por @DeleteMapping("/{id}").',
        );
        return;
      }
      manejarError(e);
    }
  };

  // Carga los 6 autos de ejemplo en la base de datos (POST /api/Autos por cada uno)
  const handleCargarCatalogo = async () => {
    if (guardando) return;
    setGuardando(true);
    try {
      const creados: Auto[] = [];
      for (const auto of CATALOGO_INICIAL) {
        creados.push(await crearAuto(auto));
      }
      setAutos([...autos, ...creados]);
      alert(`¡Se agregaron ${creados.length} vehículos al catálogo!`);
    } catch (e) {
      manejarError(e);
    } finally {
      setGuardando(false);
    }
  };

  const handleCerrarSesion = () => {
    cerrarSesion();
    navigate("/");
  };

  return (
    <div className="container py-4 text-white">
      {/* CABECERA */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary gap-3">
        <div>
          <h2 className="text-warning fw-bold mb-0">Panel de Administración</h2>
          <small className="text-secondary">
            Gestión de inventario y reservas
          </small>
        </div>
        <div className="d-flex gap-2">
          <Button
            clase="btn btn-warning fw-semibold btn-sm"
            alHacerClic={() => setMostrarForm(!mostrarForm)}
          >
            {mostrarForm ? "Ocultar Formulario" : "+ Agregar Vehículo"}
          </Button>
          <Link to="/" className="btn btn-outline-light btn-sm">
            Ver Tienda
          </Link>
          <Button
            clase="btn btn-outline-danger btn-sm"
            alHacerClic={handleCerrarSesion}
          >
            Cerrar Sesión
          </Button>
        </div>
      </div>

      <EstadoCarga cargando={cargando} error={error} alReintentar={reintentar} />

      {/* MÉTRICAS */}
      <div className="row g-3 mb-4">
        {[
          { titulo: "Autos en Inventario", valor: autos.length, icono: "🚗" },
          { titulo: "Clientes Registrados", valor: totalClientes, icono: "👥" },
          { titulo: "Boletas Emitidas", valor: boletas.length, icono: "🧾" },
        ].map((m) => (
          <div className="col-md-4" key={m.titulo}>
            <div className="card bg-dark border-secondary p-3 shadow-sm">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <span className="text-secondary small">{m.titulo}</span>
                  <h3 className="text-white mt-1 mb-0">{m.valor}</h3>
                </div>
                <span className="fs-1 text-warning">{m.icono}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* FORMULARIO NUEVO VEHÍCULO */}
      {mostrarForm && (
        <div className="card bg-dark border-warning p-4 rounded-4 shadow mb-5">
          <h4 className="text-warning fw-bold mb-3">
            Datos del Nuevo Vehículo
          </h4>
          <form onSubmit={handleGuardarAuto} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label text-light small">Marca</label>
                <input
                  name="marca"
                  type="text"
                  placeholder="ej: Audi"
                  className={claseInput("marca")}
                  value={form.marca}
                  onChange={cambiar}
                />
                {errores.marca && (
                  <div className="invalid-feedback">{errores.marca}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label text-light small">Modelo</label>
                <input
                  name="modelo"
                  type="text"
                  placeholder="ej: A4 Sportback"
                  className={claseInput("modelo")}
                  value={form.modelo}
                  onChange={cambiar}
                />
                {errores.modelo && (
                  <div className="invalid-feedback">{errores.modelo}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label text-light small">
                  Precio Diario ($)
                </label>
                <input
                  name="precio"
                  type="number"
                  placeholder="ej: 350000"
                  className={claseInput("precio")}
                  value={form.precio}
                  onChange={cambiar}
                />
                {errores.precio && (
                  <div className="invalid-feedback">{errores.precio}</div>
                )}
              </div>

              <div className="col-md-6">
                <label className="form-label text-light small">
                  Seleccionar Foto
                </label>
                <select
                  name="img"
                  className="form-select bg-black text-white border-secondary"
                  value={form.img}
                  onChange={cambiar}
                >
                  {FOTOS.map((foto) => (
                    <option key={foto.ruta} value={foto.ruta}>
                      {foto.nombre} ({foto.ruta})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label text-light small">
                  Especificaciones / Detalles
                </label>
                <input
                  name="desc"
                  type="text"
                  placeholder="Transmisión, motor, etc."
                  className={claseInput("desc")}
                  value={form.desc}
                  onChange={cambiar}
                />
                {errores.desc && (
                  <div className="invalid-feedback">{errores.desc}</div>
                )}
              </div>
            </div>

            <div className="mt-4 d-flex justify-content-end gap-2">
              <Button
                clase="btn btn-outline-secondary"
                alHacerClic={() => setMostrarForm(false)}
              >
                Cancelar
              </Button>
              <Button tipo="submit" clase="btn btn-warning fw-bold text-dark">
                {guardando ? "Guardando..." : "Confirmar Nuevo Vehículo"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* CATÁLOGO */}
      <h4 className="text-warning fw-bold mb-3">Catálogo de Flota</h4>
      {!cargando && !error && autos.length === 0 && (
        <div className="card bg-dark border-secondary p-4 rounded-4 text-center mb-5">
          <p className="text-secondary mb-3">
            La base de datos aún no tiene vehículos. Puedes agregarlos uno a uno
            con "+ Agregar Vehículo" o cargar el catálogo de ejemplo.
          </p>
          <div>
            <Button
              clase="btn btn-outline-warning fw-semibold"
              alHacerClic={handleCargarCatalogo}
            >
              {guardando ? "Cargando..." : "Cargar catálogo inicial (6 autos)"}
            </Button>
          </div>
        </div>
      )}
      <div className="row g-4 mb-5">
        {autos.map((auto) => (
          <div className="col-md-4 d-flex justify-content-center" key={auto.id}>
            <Tarjeta
              titulo={auto.nombre}
              texto={auto.desc}
              urlImagen={auto.img}
              altImagen={auto.nombre}
              clase="card bg-dark text-white border-secondary h-100 shadow-sm"
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-warning fw-bold">ID: #{auto.id}</span>
                <span className="fw-bold">
                  ${auto.precio.toLocaleString("es-CL")}/d
                </span>
              </div>
              <div className="d-flex gap-2 mt-auto">
                <Link
                  to={`/detalle/${auto.id}`}
                  className="btn btn-outline-light btn-sm flex-grow-1"
                >
                  Ver Ficha
                </Link>
                <Button
                  clase="btn btn-outline-danger btn-sm"
                  alHacerClic={() => handleEliminar(auto)}
                >
                  Eliminar
                </Button>
              </div>
            </Tarjeta>
          </div>
        ))}
      </div>

      {/* ÚLTIMAS RESERVAS */}
      <div className="card bg-dark border-secondary p-4 rounded-4 shadow-sm">
        <h5 className="text-warning fw-bold mb-3">
          Últimas Reservas Registradas
        </h5>
        <div className="table-responsive">
          <table className="table table-dark table-hover align-middle mb-0">
            <thead>
              <tr className="text-secondary small">
                <th>#</th>
                <th>Cliente</th>
                <th>Vehículo</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {boletas.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-secondary">
                    Aún no hay reservas registradas.
                  </td>
                </tr>
              )}
              {boletas.slice(0, 10).map((b) => (
                <tr key={b.id}>
                  <td>{String(b.id).padStart(3, "0")}</td>
                  <td>
                    {b.nombreCliente}
                    <small className="d-block text-secondary">{b.rutCliente}</small>
                  </td>
                  <td>{b.autos?.map((a) => a.nombre).join(", ")}</td>
                  <td>${Number(b.total).toLocaleString("es-CL")}</td>
                  <td>
                    <span className={`badge ${colorEstado(b.estado)}`}>{b.estado}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Admin;
