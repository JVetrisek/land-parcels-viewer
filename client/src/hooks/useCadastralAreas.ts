import { useMemo } from 'react';
import { getCadastralAreas } from '../api/cadastralAreas';
import { buildBoundsByCode } from '../map/bounds';
import type { Bounds } from '../types';
import { useApi } from './useApi';

export function useCadastralAreas() {
  const { data, error } = useApi(getCadastralAreas, []);

  const boundsByCode = useMemo(
    () => (data ? buildBoundsByCode(data) : new Map<number, Bounds>()),
    [data],
  );

  return { areas: data, error, boundsByCode };
}
