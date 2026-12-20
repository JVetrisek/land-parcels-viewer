import { useEffect, useState } from 'react';
import type { DependencyList } from 'react';

export interface ApiState<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
}

type Request<T> = (signal: AbortSignal) => Promise<T>;

export function useApi<T>(request: Request<T> | null, deps: DependencyList): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    error: null,
    loading: request !== null,
  });

  useEffect(() => {
    if (request === null) {
      setState({ data: null, error: null, loading: false });
      return;
    }

    const controller = new AbortController();
    setState({ data: null, error: null, loading: true });

    request(controller.signal).then(
      (data) => setState({ data, error: null, loading: false }),
      (error: Error) => {
        if (!controller.signal.aborted) {
          setState({ data: null, error, loading: false });
        }
      },
    );

    return () => controller.abort();
  }, deps);

  return state;
}
