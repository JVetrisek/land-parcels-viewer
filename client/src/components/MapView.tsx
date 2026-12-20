import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Map as MapLibreMap, ScaleControl } from 'maplibre-gl';
import type { GeoJSONSource } from 'maplibre-gl';
import {
  DISTRICT_BOUNDS,
  MAP_PADDING_PX,
  MAP_TOP_INSET_PX,
  PARCEL_FOCUS_MAX_ZOOM,
  PARCEL_MIN_ZOOM,
} from '../constants';
import { MapProvider } from '../map/MapContext';
import {
  createMapStyle,
  FILTERED_PARCEL_LAYERS,
  LAYER_AREA_FILL,
  LAYER_PARCEL_FILL,
  LAYER_PARCEL_SELECTED_FILL,
  LAYER_PARCEL_SELECTED_LINE,
  landTypeFilter,
  selectedFilter,
  SOURCE_AREAS,
} from '../map/style';
import type { CadastralAreaCollection, MapFocus } from '../types';

interface MapViewProps {
  areas: CadastralAreaCollection | null;
  selectedParcelId: number | null;
  focus: MapFocus | null;
  rightInset: number;
  visibleLandTypes: string[];
  children: ReactNode;
  onParcelClick: (id: number) => void;
  onAreaClick: (code: number) => void;
}

export function MapView({
  areas,
  selectedParcelId,
  focus,
  rightInset,
  visibleLandTypes,
  children,
  onParcelClick,
  onAreaClick,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const handlersRef = useRef({ onParcelClick, onAreaClick });
  const insetRef = useRef(rightInset);

  useEffect(() => {
    handlersRef.current = { onParcelClick, onAreaClick };
    insetRef.current = rightInset;
  }, [onParcelClick, onAreaClick, rightInset]);

  useEffect(() => {
    const instance = new MapLibreMap({
      container: containerRef.current!,
      style: createMapStyle(),
      bounds: DISTRICT_BOUNDS,
      fitBoundsOptions: { padding: MAP_PADDING_PX },
      maxPitch: 0,
      attributionControl: { compact: true },
    });

    instance.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');

    instance.on('load', () => {
      instance.on('click', (event) => {
        const parcel = instance.queryRenderedFeatures(event.point, {
          layers: [LAYER_PARCEL_FILL],
        })[0];
        if (parcel) {
          handlersRef.current.onParcelClick(Number(parcel.properties.id));
          return;
        }

        if (instance.getZoom() >= PARCEL_MIN_ZOOM) {
          return;
        }

        const area = instance.queryRenderedFeatures(event.point, {
          layers: [LAYER_AREA_FILL],
        })[0];
        if (area) {
          handlersRef.current.onAreaClick(Number(area.properties.code));
        }
      });

      for (const layer of [LAYER_PARCEL_FILL, LAYER_AREA_FILL]) {
        instance.on('mouseenter', layer, () => {
          instance.getCanvas().style.cursor = 'pointer';
        });
        instance.on('mouseleave', layer, () => {
          instance.getCanvas().style.cursor = '';
        });
      }

      setMap(instance);
    });

    return () => {
      setMap(null);
      instance.remove();
    };
  }, []);

  useEffect(() => {
    if (map && areas) {
      (map.getSource(SOURCE_AREAS) as GeoJSONSource).setData(areas);
    }
  }, [map, areas]);

  useEffect(() => {
    if (map) {
      const filter = landTypeFilter(visibleLandTypes);
      for (const layer of FILTERED_PARCEL_LAYERS) {
        map.setFilter(layer, filter);
      }
    }
  }, [map, visibleLandTypes]);

  useEffect(() => {
    if (map) {
      const filter = selectedFilter(selectedParcelId);
      map.setFilter(LAYER_PARCEL_SELECTED_FILL, filter);
      map.setFilter(LAYER_PARCEL_SELECTED_LINE, filter);
    }
  }, [map, selectedParcelId]);

  useEffect(() => {
    if (!map || !focus) {
      return;
    }

    const width = map.getContainer().clientWidth;
    map.fitBounds(focus.bounds, {
      padding: {
        top: MAP_TOP_INSET_PX,
        bottom: MAP_PADDING_PX,
        left: MAP_PADDING_PX,
        right: Math.min(MAP_PADDING_PX + insetRef.current, width / 2),
      },
      maxZoom: PARCEL_FOCUS_MAX_ZOOM,
      duration: 800,
    });
  }, [map, focus]);

  return (
    <>
      <div ref={containerRef} className="position-absolute top-0 bottom-0 start-0 end-0" />
      <MapProvider value={map}>{map && children}</MapProvider>
    </>
  );
}
