export class HttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Server vrátil chybu ${status}`);
    this.status = status;
  }
}

export async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  return response.json() as Promise<T>;
}
