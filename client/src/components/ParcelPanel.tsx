import type { ApiState } from '../hooks/useApi';
import { useRetained } from '../hooks/useRetained';
import type { ParcelDetail } from '../types';
import { ParcelBreadcrumbs } from './ParcelBreadcrumbs';
import { ParcelContent } from './ParcelContent';
import { ParcelError } from './ParcelError';
import { ParcelSkeleton } from './ParcelSkeleton';

interface ParcelPanelProps {
  open: boolean;
  state: ApiState<ParcelDetail>;
  onClose: () => void;
  onShowDistrict: () => void;
  onShowArea: (code: number) => void;
}

export function ParcelPanel({ open, state, onClose, onShowDistrict, onShowArea }: ParcelPanelProps) {
  const retained = useRetained(state.data);
  const parcel = open ? state.data : retained;

  return (
    <aside
      className={`side-panel d-flex flex-column ${open ? 'is-open' : ''}`}
      aria-label="Detail parcely"
      inert={!open}
    >
      <div className="d-flex justify-content-between align-items-center gap-2 px-3 pt-3 pb-2">
        {parcel ? (
          <ParcelBreadcrumbs parcel={parcel} onShowDistrict={onShowDistrict} onShowArea={onShowArea} />
        ) : (
          <span className="small text-body-secondary">Parcela</span>
        )}
        <button type="button" className="btn-close" aria-label="Zavřít panel" onClick={onClose} />
      </div>
      <div className="d-flex flex-column flex-grow-1 overflow-auto px-3 pb-3 pt-2">
        {state.error && open && <ParcelError error={state.error} />}
        {state.loading && open && <ParcelSkeleton />}
        {parcel && <ParcelContent parcel={parcel} />}
      </div>
    </aside>
  );
}
