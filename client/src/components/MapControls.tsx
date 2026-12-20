import { useMap } from '../map/MapContext';
import { IconButton } from './IconButton';

interface MapControlsProps {
  onShowDistrict: () => void;
}

export function MapControls({ onShowDistrict }: MapControlsProps) {
  const map = useMap();
  const buttonClass = 'btn btn-light border-0';

  return (
    <div
      className="map-controls surface position-absolute bottom-0 mb-5 me-3 z-1 p-1 d-flex flex-column gap-1"
      role="group"
      aria-label="Ovládání mapy"
    >
      <IconButton icon="plus-lg" label="Přiblížit" className={buttonClass} onClick={() => map?.zoomIn()} />
      <IconButton icon="dash-lg" label="Oddálit" className={buttonClass} onClick={() => map?.zoomOut()} />
      <IconButton
        icon="arrows-fullscreen"
        label="Celý okres"
        className={buttonClass}
        onClick={onShowDistrict}
      />
    </div>
  );
}
