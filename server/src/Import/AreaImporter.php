<?php

declare(strict_types=1);

namespace App\Import;

use PDO;
use RuntimeException;
use Throwable;

final class AreaImporter
{
    private const GEOMETRY_SQL = 'ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Transform(ST_GeomFromGML(:gml, 5514), 3857)), 3))';

    public function __construct(private PDO $pdo)
    {
    }

    public function isImported(int $code): bool
    {
        $statement = $this->pdo->prepare('SELECT 1 FROM cadastral_areas WHERE code = :code');
        $statement->execute(['code' => $code]);

        return $statement->fetchColumn() !== false;
    }

    public function import(int $code, string $zipPath): int
    {
        $this->pdo->beginTransaction();

        try {
            $this->pdo
                ->prepare('DELETE FROM parcels WHERE cadastral_area_code = :code')
                ->execute(['code' => $code]);

            $saveArea = $this->pdo->prepare(
                'INSERT INTO cadastral_areas (code, name, geom)
                 VALUES (:code, :name, ' . self::GEOMETRY_SQL . ')
                 ON CONFLICT (code) DO UPDATE
                 SET name = EXCLUDED.name, geom = EXCLUDED.geom, imported_at = now()'
            );
            $saveParcel = $this->pdo->prepare(
                'INSERT INTO parcels (id, cadastral_area_code, label, is_building, area_m2, land_type, land_use, geom)
                 VALUES (:id, :code, :label, :is_building, :area_m2, :land_type, :land_use, ' . self::GEOMETRY_SQL . ')'
            );

            $areaSaved = false;
            $count = 0;

            foreach ((new GmlReader($zipPath))->read() as $type => $record) {
                if ($type === 'zoning') {
                    if ($record['code'] !== $code) {
                        throw new RuntimeException("Soubor obsahuje území {$record['code']}, ne {$code}.");
                    }
                    $saveArea->execute([
                        'code' => $code,
                        'name' => $record['name'],
                        'gml' => $record['gml'],
                    ]);
                    $areaSaved = true;
                    continue;
                }

                if (!$areaSaved) {
                    throw new RuntimeException('Hranice území se v souboru nachází až za parcelami.');
                }

                $saveParcel->execute([
                    'id' => $record['id'],
                    'code' => $code,
                    'label' => $record['label'],
                    'is_building' => $record['is_building'] ? 'true' : 'false',
                    'area_m2' => $record['area_m2'],
                    'land_type' => $record['land_type'],
                    'land_use' => $record['land_use'],
                    'gml' => $record['gml'],
                ]);
                $count++;
            }

            if (!$areaSaved) {
                throw new RuntimeException('Soubor neobsahuje hranici území.');
            }

            $this->pdo->commit();

            return $count;
        } catch (Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
