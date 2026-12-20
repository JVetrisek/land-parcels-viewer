export interface LandTypeStyle {
  code: string;
  name: string;
  color: string;
}

export const LAND_TYPES: LandTypeStyle[] = [
  { code: 'ArableGround', name: 'Orná půda', color: '#e0c26a' },
  { code: 'Grassland', name: 'Trvalý travní porost', color: '#b5d68a' },
  { code: 'Forest', name: 'Lesní pozemek', color: '#4f9a63' },
  { code: 'Garden', name: 'Zahrada', color: '#d7a6c9' },
  { code: 'Orchard', name: 'Ovocný sad', color: '#e08f62' },
  { code: 'Vineyard', name: 'Vinice', color: '#9a6fb0' },
  { code: 'WaterArea', name: 'Vodní plocha', color: '#6aaee0' },
  { code: 'BuiltUpArea', name: 'Zastavěná plocha a nádvoří', color: '#c9605a' },
  { code: 'OtherArea', name: 'Ostatní plocha', color: '#adb5bd' },
];

export const ALL_LAND_TYPE_CODES = LAND_TYPES.map((type) => type.code);

export const DEFAULT_LAND_TYPE_COLOR = '#adb5bd';

export function landTypeColor(code: string): string {
  return LAND_TYPES.find((type) => type.code === code)?.color ?? DEFAULT_LAND_TYPE_COLOR;
}
