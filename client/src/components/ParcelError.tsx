import { HttpError } from '../api/http';

interface ParcelErrorProps {
  error: Error;
}

export function ParcelError({ error }: ParcelErrorProps) {
  const notFound = error instanceof HttpError && error.status === 404;

  return (
    <div className="alert alert-danger d-flex gap-3 mb-0" role="alert">
      <i className="bi bi-exclamation-triangle fs-5" aria-hidden="true" />
      <div>
        {notFound
          ? 'Parcela s tímto číslem neexistuje.'
          : 'Parcelu se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.'}
      </div>
    </div>
  );
}
