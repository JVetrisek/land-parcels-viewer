import { getParcel } from '../api/parcels';
import type { ParcelDetail } from '../types';
import { useApi } from './useApi';
import type { ApiState } from './useApi';

export function useParcel(id: number | null): ApiState<ParcelDetail> {
  return useApi(id === null ? null : (signal) => getParcel(id, signal), [id]);
}
