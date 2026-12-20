import type { SearchData, SearchItem } from '../types';

export function toSearchItems(data: SearchData | null): SearchItem[] {
  if (data === null) {
    return [];
  }

  return [
    ...data.areas.map((area): SearchItem => ({ kind: 'area', key: `area-${area.code}`, area })),
    ...data.parcels.map(
      (parcel): SearchItem => ({ kind: 'parcel', key: `parcel-${parcel.id}`, parcel }),
    ),
  ];
}
