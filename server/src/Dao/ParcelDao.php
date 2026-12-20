<?php

declare(strict_types=1);

namespace App\Dao;

use PDO;

final class ParcelDao
{
    private const SEARCH_LIMIT = 20;

    public function __construct(private PDO $pdo)
    {
    }

    public function find(int $id): ?array
    {
        $statement = $this->pdo->prepare(
            'SELECT p.id, p.label, p.is_building, p.area_m2, p.land_type, p.land_use,
                    a.code AS area_code, a.name AS area_name,
                    ST_XMin(b.env) AS min_lon, ST_YMin(b.env) AS min_lat,
                    ST_XMax(b.env) AS max_lon, ST_YMax(b.env) AS max_lat
             FROM parcels p
             JOIN cadastral_areas a ON a.code = p.cadastral_area_code
             CROSS JOIN LATERAL (SELECT ST_Envelope(ST_Transform(p.geom, 4326)) AS env) b
             WHERE p.id = :id'
        );
        $statement->execute(['id' => $id]);

        return $statement->fetch() ?: null;
    }

    public function tile(int $z, int $x, int $y): string
    {
        $statement = $this->pdo->prepare(
            "WITH envelope AS (SELECT ST_TileEnvelope(:z, :x, :y) AS geom)
             SELECT ST_AsMVT(q, 'parcels', 4096, 'geom') AS tile
             FROM (
                 SELECT p.id, p.label, p.land_type, p.is_building,
                        ST_AsMVTGeom(p.geom, envelope.geom, 4096, 64, true) AS geom
                 FROM parcels p, envelope
                 WHERE p.geom && envelope.geom
             ) q"
        );
        $statement->execute(['z' => $z, 'x' => $x, 'y' => $y]);

        $tile = $statement->fetchColumn();

        return is_resource($tile) ? stream_get_contents($tile) : (string) $tile;
    }

    public function search(string $label, string $areaName): array
    {
        $statement = $this->pdo->prepare(
            "SELECT p.id, p.label, p.is_building, p.area_m2, a.code AS area_code, a.name AS area_name
             FROM parcels p
             JOIN cadastral_areas a ON a.code = p.cadastral_area_code
             WHERE p.label = :label
               AND unaccent(lower(a.name)) LIKE '%' || unaccent(lower(:area)) || '%'
             ORDER BY a.name
             LIMIT " . self::SEARCH_LIMIT
        );
        $statement->execute(['label' => $label, 'area' => addcslashes($areaName, '%_\\')]);

        return $statement->fetchAll();
    }
}
