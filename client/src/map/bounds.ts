import type { Polygon } from 'geojson';
import type { Bounds, CadastralAreaCollection } from '../types';

function polygonBounds(polygon: Polygon): Bounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const [x, y] of polygon.coordinates.flat()) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }

  return [minX, minY, maxX, maxY];
}

export function buildBoundsByCode(collection: CadastralAreaCollection): Map<number, Bounds> {
  const result = new Map<number, Bounds>();

  for (const feature of collection.features) {
    if (feature.geometry.type === 'Polygon') {
      result.set(feature.properties.code, polygonBounds(feature.geometry));
    }
  }

  return result;
}
