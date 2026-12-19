import { useEffect, useRef } from 'react';
import { Map as MapLibreMap } from 'maplibre-gl';

const JICIN_CENTER: [number, number] = [15.35, 50.43];

export function MapView() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = new MapLibreMap({
      container: container.current!,
      center: JICIN_CENTER,
      zoom: 10,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© přispěvatelé OpenStreetMap',
          },
        },
        layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
      },
    });

    return () => map.remove();
  }, []);

  return <div ref={container} style={{ width: '100%', height: '100%' }} />;
}
