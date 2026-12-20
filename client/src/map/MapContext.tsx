import { createContext, useContext } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';

const MapContext = createContext<MapLibreMap | null>(null);

export const MapProvider = MapContext.Provider;

export function useMap(): MapLibreMap | null {
  return useContext(MapContext);
}
