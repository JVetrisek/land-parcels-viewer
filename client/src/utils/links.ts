export function cadastreParcelUrl(parcelId: number): string {
  return `https://nahlizenidokn.cuzk.gov.cz/ZobrazObjekt.aspx?typ=parcela&id=${parcelId}`;
}
