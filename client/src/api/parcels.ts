import type { ParcelDetail, ParcelSearchResult } from '../types';
import { getJson } from './http';

export function getParcel(id: number, signal: AbortSignal): Promise<ParcelDetail> {
  return getJson<ParcelDetail>(`/api/parcels/${id}`, signal);
}

export function searchParcels(query: string, signal: AbortSignal): Promise<ParcelSearchResult[]> {
  return getJson<ParcelSearchResult[]>(`/api/parcels?q=${encodeURIComponent(query)}`, signal);
}
