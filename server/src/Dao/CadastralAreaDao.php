<?php

declare(strict_types=1);

namespace App\Dao;

use PDO;

final class CadastralAreaDao
{
    private const SIMPLIFY_TOLERANCE = 30;
    private const SEARCH_LIMIT = 10;

    public function __construct(private PDO $pdo)
    {
    }

    public function featureCollection(): string
    {
        $statement = $this->pdo->prepare(
            "SELECT jsonb_build_object('type', 'FeatureCollection', 'features', jsonb_agg(f))::text
             FROM (
                 SELECT jsonb_build_object(
                     'type', 'Feature',
                     'properties', jsonb_build_object('code', code, 'name', name),
                     'geometry', ST_AsGeoJSON(ST_Transform(ST_SimplifyPreserveTopology(geom, :tolerance), 4326), 6)::jsonb
                 ) AS f
                 FROM cadastral_areas
                 UNION ALL
                 SELECT jsonb_build_object(
                     'type', 'Feature',
                     'properties', jsonb_build_object('code', code, 'name', name),
                     'geometry', ST_AsGeoJSON(ST_Transform(ST_PointOnSurface(geom), 4326), 6)::jsonb
                 )
                 FROM cadastral_areas
             ) s"
        );
        $statement->execute(['tolerance' => self::SIMPLIFY_TOLERANCE]);

        return (string) $statement->fetchColumn();
    }

    public function search(string $name): array
    {
        $escaped = addcslashes($name, '%_\\');

        $statement = $this->pdo->prepare(
            "SELECT a.code, a.name,
                    ST_XMin(b.env) AS min_lon, ST_YMin(b.env) AS min_lat,
                    ST_XMax(b.env) AS max_lon, ST_YMax(b.env) AS max_lat
             FROM cadastral_areas a
             CROSS JOIN LATERAL (SELECT ST_Envelope(ST_Transform(a.geom, 4326)) AS env) b
             WHERE unaccent(lower(a.name)) LIKE '%' || unaccent(lower(:contains)) || '%'
             ORDER BY (unaccent(lower(a.name)) LIKE unaccent(lower(:prefix)) || '%') DESC, a.name
             LIMIT " . self::SEARCH_LIMIT
        );
        $statement->execute(['contains' => $escaped, 'prefix' => $escaped]);

        return $statement->fetchAll();
    }
}
