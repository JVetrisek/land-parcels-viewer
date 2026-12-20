import type { CadastralAreaCollection, CadastralAreaSearchResult } from '../types';
import { getJson } from './http';

export function getCadastralAreas(signal: AbortSignal): Promise<CadastralAreaCollection> {
  return getJson<CadastralAreaCollection>('/api/cadastral-areas', signal);
}

export function searchCadastralAreas(
  query: string,
  signal: AbortSignal,
): Promise<CadastralAreaSearchResult[]> {
  return getJson<CadastralAreaSearchResult[]>(
    `/api/cadastral-areas?q=${encodeURIComponent(query)}`,
    signal,
  );
}
