import type { FeatureCollection, Point, Polygon } from 'geojson';

export type Bounds = [number, number, number, number];

export interface CodeName {
  code: string;
  name: string;
}

export interface CadastralAreaRef {
  code: number;
  name: string;
}

export interface ParcelDetail {
  id: number;
  label: string;
  isBuilding: boolean;
  areaM2: number;
  landType: CodeName;
  landUse: CodeName | null;
  cadastralArea: CadastralAreaRef;
  bbox: Bounds;
}

export interface ParcelSearchResult {
  id: number;
  label: string;
  isBuilding: boolean;
  areaM2: number;
  cadastralArea: CadastralAreaRef;
}

export interface CadastralAreaSearchResult {
  code: number;
  name: string;
  bbox: Bounds;
}

export interface SearchData {
  areas: CadastralAreaSearchResult[];
  parcels: ParcelSearchResult[];
}

export type CadastralAreaCollection = FeatureCollection<Polygon | Point, CadastralAreaRef>;

export type SearchItem =
  | { kind: 'area'; key: string; area: CadastralAreaSearchResult }
  | { kind: 'parcel'; key: string; parcel: ParcelSearchResult };

export interface MapFocus {
  bounds: Bounds;
}
