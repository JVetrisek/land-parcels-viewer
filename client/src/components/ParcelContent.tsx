import { landTypeColor } from '../landTypes';
import type { ParcelDetail } from '../types';
import { formatArea, formatHectares } from '../utils/format';
import { DetailSection } from './DetailSection';
import { InfoRow } from './InfoRow';
import { ParcelActions } from './ParcelActions';

interface ParcelContentProps {
  parcel: ParcelDetail;
}

export function ParcelContent({ parcel }: ParcelContentProps) {
  return (
    <>
      <header className="mb-4">
        <div className="small text-uppercase text-body-secondary fw-semibold">
          Přehled nemovitosti
        </div>
        <div className="text-body-secondary mt-2">Číslo parcely</div>
        <h2 className="display-6 fw-semibold tabular-nums mb-2">{parcel.label}</h2>
        <div className="d-flex flex-wrap gap-2">
          <span className="badge rounded-pill text-bg-secondary d-inline-flex align-items-center py-2 px-3">
            {parcel.isBuilding ? 'Stavební parcela' : 'Pozemková parcela'}
          </span>
          <span className="badge rounded-pill text-bg-light border d-inline-flex align-items-center gap-2 py-2 px-3">
            <span className="swatch" style={{ backgroundColor: landTypeColor(parcel.landType.code) }} />
            {parcel.landType.name}
          </span>
        </div>
      </header>

      <DetailSection icon="rulers" title="Výměra">
        <div className="py-3">
          <div className="fs-2 fw-semibold tabular-nums lh-1">{formatArea(parcel.areaM2)}</div>
          <div className="text-body-secondary tabular-nums mt-1">{formatHectares(parcel.areaM2)}</div>
        </div>
      </DetailSection>

      <DetailSection icon="geo-alt" title="Poloha">
        <InfoRow label="Katastrální území" value={parcel.cadastralArea.name} />
      </DetailSection>

      <DetailSection icon="tree" title="Využití">
        <InfoRow label="Druh pozemku" value={parcel.landType.name} />
        <InfoRow label="Způsob využití" value={parcel.landUse?.name ?? null} />
      </DetailSection>

      <div className="mt-auto pt-2">
        <ParcelActions parcelId={parcel.id} />
      </div>
    </>
  );
}
