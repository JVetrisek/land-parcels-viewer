import { searchCadastralAreas } from '../api/cadastralAreas';
import { searchParcels } from '../api/parcels';
import { SEARCH_DELAY_MS, SEARCH_MIN_LENGTH } from '../constants';
import type { SearchData } from '../types';
import { useApi } from './useApi';
import type { ApiState } from './useApi';
import { useDebouncedValue } from './useDebouncedValue';

async function searchAll(query: string, signal: AbortSignal): Promise<SearchData> {
  const [areas, parcels] = await Promise.all([
    searchCadastralAreas(query, signal),
    searchParcels(query, signal),
  ]);

  return { areas, parcels };
}

export function useSearch(query: string): ApiState<SearchData> {
  const text = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);
  const active = text.length >= SEARCH_MIN_LENGTH;

  return useApi(active ? (signal) => searchAll(text, signal) : null, [text]);
}
