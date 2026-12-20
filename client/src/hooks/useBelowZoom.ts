import { useEffect, useState } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';

export function useBelowZoom(map: MapLibreMap | null, zoom: number): boolean {
  const [below, setBelow] = useState(false);

  useEffect(() => {
    if (!map) {
      return;
    }

    const update = () => setBelow(map.getZoom() < zoom);
    update();
    map.on('zoom', update);

    return () => {
      map.off('zoom', update);
    };
  }, [map, zoom]);

  return below;
}
