// Muestra "Cargando..." o un mensaje de error mientras se espera al backend
interface Props {
  cargando: boolean;
  error: string | null;
  alReintentar?: () => void;
}

function EstadoCarga({ cargando, error, alReintentar }: Props) {
  if (cargando) {
    return (
      <div className="text-center text-secondary my-5">
        <div className="spinner-border text-warning mb-3" role="status" />
        <p>Cargando...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="alert alert-danger text-center mx-auto my-4" style={{ maxWidth: 600 }}>
        <p className="mb-2">{error}</p>
        {alReintentar && (
          <button className="btn btn-outline-light btn-sm" onClick={alReintentar}>
            Reintentar
          </button>
        )}
      </div>
    );
  }
  return null;
}

export default EstadoCarga;
