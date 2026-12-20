import { useState } from 'react';
import { PARCEL_MIN_ZOOM } from '../constants';
import { useBelowZoom } from '../hooks/useBelowZoom';
import { useMap } from '../map/MapContext';

export function ZoomHint() {
  const map = useMap();
  const lowZoom = useBelowZoom(map, PARCEL_MIN_ZOOM);
  const [dismissed, setDismissed] = useState(false);

  if (!lowZoom || dismissed) {
    return null;
  }

  return (
    <div
      className="surface position-absolute bottom-0 start-50 translate-middle-x mb-4 z-1 d-flex align-items-center gap-2 px-3 py-2 small text-nowrap"
      role="status"
    >
      <i className="bi bi-zoom-in text-primary" aria-hidden="true" />
      Parcely se zobrazí po přiblížení.
      <button
        type="button"
        className="btn-close ms-2"
        aria-label="Zavřít nápovědu"
        onClick={() => setDismissed(true)}
      />
    </div>
  );
}
