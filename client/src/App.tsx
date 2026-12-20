import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Legend } from './components/Legend';
import { MapControls } from './components/MapControls';
import { MapView } from './components/MapView';
import { ParcelPanel } from './components/ParcelPanel';
import { SearchBox } from './components/SearchBox';
import { ZoomHint } from './components/ZoomHint';
import { DISTRICT_BOUNDS, PANEL_WIDTH_PX } from './constants';
import { useCadastralAreas } from './hooks/useCadastralAreas';
import { useEscapeKey } from './hooks/useEscapeKey';
import { useParcel } from './hooks/useParcel';
import { useParcelUrl } from './hooks/useParcelUrl';
import { ALL_LAND_TYPE_CODES } from './landTypes';
import type { Bounds, MapFocus } from './types';

const LAYOUT_STYLE = { '--panel-width': `${PANEL_WIDTH_PX}px` } as CSSProperties;

export function App() {
  const flyToParcel = useRef(true);
  const markFlyToParcel = useCallback(() => {
    flyToParcel.current = true;
  }, []);

  const [parcelId, selectParcel] = useParcelUrl(markFlyToParcel);
  const parcel = useParcel(parcelId);
  const { areas, error: areasError, boundsByCode } = useCadastralAreas();
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [visibleLandTypes, setVisibleLandTypes] = useState(ALL_LAND_TYPE_CODES);
  const panelOpen = parcelId !== null;

  const closePanel = useCallback(() => selectParcel(null), [selectParcel]);
  useEscapeKey(closePanel, panelOpen);

  useEffect(() => {
    if (parcel.data && flyToParcel.current) {
      flyToParcel.current = false;
      setFocus({ bounds: parcel.data.bbox });
    }
  }, [parcel.data]);

  const focusBounds = (bounds: Bounds) => setFocus({ bounds });
  const showDistrict = () => focusBounds(DISTRICT_BOUNDS);

  const showArea = (code: number) => {
    const bounds = boundsByCode.get(code);
    if (bounds) {
      focusBounds(bounds);
    }
  };

  const pickParcel = (id: number) => {
    if (parcel.data?.id === id) {
      focusBounds(parcel.data.bbox);
      return;
    }

    flyToParcel.current = true;
    selectParcel(id);
  };

  const clickParcel = (id: number) => {
    flyToParcel.current = false;
    selectParcel(id);
  };

  return (
    <main
      className={`vh-100 position-relative overflow-hidden ${panelOpen ? 'panel-open' : ''}`}
      style={LAYOUT_STYLE}
    >
      <MapView
        areas={areas}
        selectedParcelId={parcelId}
        focus={focus}
        rightInset={panelOpen ? PANEL_WIDTH_PX : 0}
        visibleLandTypes={visibleLandTypes}
        onParcelClick={clickParcel}
        onAreaClick={showArea}
      >
        <ZoomHint />
        <MapControls onShowDistrict={showDistrict} />
        <Legend />
      </MapView>
      <ParcelPanel
        open={panelOpen}
        state={parcel}
        onClose={closePanel}
        onShowDistrict={showDistrict}
        onShowArea={showArea}
      />
      <SearchBox
        visibleLandTypes={visibleLandTypes}
        onLandTypesChange={setVisibleLandTypes}
        onPickParcel={pickParcel}
        onPickArea={focusBounds}
      />
      {areasError && (
        <div className="alert alert-danger position-absolute top-0 start-50 translate-middle-x mt-5 z-3">
          Katastrální území se nepodařilo načíst.
        </div>
      )}
    </main>
  );
}
