const areaFormat = new Intl.NumberFormat('cs-CZ');
const hectareFormat = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 4 });

export function formatArea(areaM2: number): string {
  return `${areaFormat.format(areaM2)} m²`;
}

export function formatHectares(areaM2: number): string {
  return `${hectareFormat.format(areaM2 / 10000)} ha`;
}
