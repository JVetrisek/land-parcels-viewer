CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE TABLE cadastral_areas (
    code        integer PRIMARY KEY,
    name        text NOT NULL,
    geom        geometry(MultiPolygon, 3857) NOT NULL,
    imported_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE parcels (
    id                  bigint PRIMARY KEY,
    cadastral_area_code integer NOT NULL REFERENCES cadastral_areas (code),
    label               text NOT NULL,
    is_building         boolean NOT NULL,
    area_m2             integer NOT NULL,
    land_type           text NOT NULL,
    land_use            text,
    geom                geometry(MultiPolygon, 3857) NOT NULL
);

CREATE INDEX parcels_geom_idx ON parcels USING gist (geom);
CREATE INDEX parcels_cadastral_area_idx ON parcels (cadastral_area_code);
CREATE INDEX parcels_label_idx ON parcels (label);
