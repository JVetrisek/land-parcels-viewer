import type { ExpressionSpecification, FilterSpecification, StyleSpecification } from 'maplibre-gl';
import {
  PARCEL_LABEL_MIN_ZOOM,
  PARCEL_MIN_ZOOM,
  TILE_MAX_ZOOM,
} from '../constants';
import { DEFAULT_LAND_TYPE_COLOR, LAND_TYPES } from '../landTypes';

export const SOURCE_AREAS = 'areas';
export const SOURCE_PARCELS = 'parcels';

export const LAYER_AREA_FILL = 'area-fill';
export const LAYER_PARCEL_FILL = 'parcel-fill';
export const LAYER_PARCEL_LINE = 'parcel-line';
export const LAYER_PARCEL_LABEL = 'parcel-label';
export const LAYER_PARCEL_SELECTED_FILL = 'parcel-selected-fill';
export const LAYER_PARCEL_SELECTED_LINE = 'parcel-selected-line';

const FONT = ['Noto Sans Regular'];
const HIGHLIGHT_COLOR = '#dc3545';
const AREA_COLOR = '#0d6efd';

const landTypeColor = [
  'match',
  ['get', 'land_type'],
  ...LAND_TYPES.flatMap((type) => [type.code, type.color]),
  DEFAULT_LAND_TYPE_COLOR,
] as unknown as ExpressionSpecification;

export const FILTERED_PARCEL_LAYERS = [LAYER_PARCEL_FILL, LAYER_PARCEL_LINE, LAYER_PARCEL_LABEL];

export function landTypeFilter(visibleCodes: string[]): FilterSpecification | null {
  if (visibleCodes.length === LAND_TYPES.length) {
    return null;
  }

  return ['in', ['get', 'land_type'], ['literal', visibleCodes]];
}

export function selectedFilter(parcelId: number | null): FilterSpecification {
  return ['==', ['get', 'id'], parcelId ?? -1];
}

export function createMapStyle(): StyleSpecification {
  return {
    version: 8,
    glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
    sources: {
      basemap: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        maxzoom: 19,
        attribution: '© přispěvatelé OpenStreetMap',
      },
      [SOURCE_AREAS]: {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      },
      [SOURCE_PARCELS]: {
        type: 'vector',
        tiles: [`${window.location.origin}/api/tiles/{z}/{x}/{y}.pbf`],
        minzoom: PARCEL_MIN_ZOOM,
        maxzoom: TILE_MAX_ZOOM,
      },
    },
    layers: [
      {
        id: 'basemap',
        type: 'raster',
        source: 'basemap',
        paint: {
          'raster-saturation': -0.85,
          'raster-brightness-min': 0.3,
          'raster-contrast': -0.15,
        },
      },
      {
        id: LAYER_AREA_FILL,
        type: 'fill',
        source: SOURCE_AREAS,
        paint: {
          'fill-color': AREA_COLOR,
          'fill-opacity': ['step', ['zoom'], 0.08, PARCEL_MIN_ZOOM, 0],
        },
      },
      {
        id: LAYER_PARCEL_FILL,
        type: 'fill',
        source: SOURCE_PARCELS,
        'source-layer': 'parcels',
        paint: {
          'fill-color': landTypeColor,
          'fill-opacity': 0.6,
        },
      },
      {
        id: LAYER_PARCEL_LINE,
        type: 'line',
        source: SOURCE_PARCELS,
        'source-layer': 'parcels',
        paint: {
          'line-color': '#495057',
          'line-opacity': 0.7,
          'line-width': ['interpolate', ['linear'], ['zoom'], PARCEL_MIN_ZOOM, 0.2, 18, 1.2],
        },
      },
      {
        id: LAYER_PARCEL_SELECTED_FILL,
        type: 'fill',
        source: SOURCE_PARCELS,
        'source-layer': 'parcels',
        filter: selectedFilter(null),
        paint: { 'fill-color': HIGHLIGHT_COLOR, 'fill-opacity': 0.35 },
      },
      {
        id: LAYER_PARCEL_SELECTED_LINE,
        type: 'line',
        source: SOURCE_PARCELS,
        'source-layer': 'parcels',
        filter: selectedFilter(null),
        paint: { 'line-color': HIGHLIGHT_COLOR, 'line-width': 3 },
      },
      {
        id: 'area-line',
        type: 'line',
        source: SOURCE_AREAS,
        paint: {
          'line-color': AREA_COLOR,
          'line-opacity': 0.8,
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 0.8, 14, 2],
        },
      },
      {
        id: LAYER_PARCEL_LABEL,
        type: 'symbol',
        source: SOURCE_PARCELS,
        'source-layer': 'parcels',
        minzoom: PARCEL_LABEL_MIN_ZOOM,
        layout: {
          'text-field': ['get', 'label'],
          'text-font': FONT,
          'text-size': 11,
        },
        paint: {
          'text-color': '#212529',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.5,
        },
      },
      {
        id: 'area-label',
        type: 'symbol',
        source: SOURCE_AREAS,
        maxzoom: PARCEL_MIN_ZOOM,
        filter: ['==', ['geometry-type'], 'Point'],
        layout: {
          'text-field': ['get', 'name'],
          'text-font': FONT,
          'text-size': ['interpolate', ['linear'], ['zoom'], 9, 10, 13, 14],
          'text-max-width': 8,
        },
        paint: {
          'text-color': '#084298',
          'text-halo-color': '#ffffff',
          'text-halo-width': 1.5,
        },
      },
    ],
  };
}
