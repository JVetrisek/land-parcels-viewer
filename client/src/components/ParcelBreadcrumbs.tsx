import type { ParcelDetail } from '../types';

interface ParcelBreadcrumbsProps {
  parcel: ParcelDetail;
  onShowDistrict: () => void;
  onShowArea: (code: number) => void;
}

const BUTTON_CLASS = 'btn btn-sm btn-outline-secondary rounded-pill';

function Separator() {
  return <i className="bi bi-chevron-right small text-body-secondary" aria-hidden="true" />;
}

export function ParcelBreadcrumbs({ parcel, onShowDistrict, onShowArea }: ParcelBreadcrumbsProps) {
  return (
    <nav aria-label="Poloha parcely">
      <ol className="list-unstyled d-flex flex-wrap align-items-center gap-1 mb-0">
        <li>
          <button type="button" className={BUTTON_CLASS} onClick={onShowDistrict}>
            Okres Jičín
          </button>
        </li>
        <li>
          <Separator />
        </li>
        <li>
          <button
            type="button"
            className={BUTTON_CLASS}
            onClick={() => onShowArea(parcel.cadastralArea.code)}
          >
            {parcel.cadastralArea.name}
          </button>
        </li>
        <li>
          <Separator />
        </li>
        <li aria-current="page">
          <span className="btn btn-sm btn-primary rounded-pill pe-none tabular-nums">
            {parcel.label}
          </span>
        </li>
      </ol>
    </nav>
  );
}
