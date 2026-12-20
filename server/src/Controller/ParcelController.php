<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dao\ParcelDao;
use App\Enum\LandType;
use App\Enum\LandUse;
use App\Json;

final class ParcelController
{
    private const MIN_TILE_ZOOM = 14;
    private const MAX_TILE_ZOOM = 22;
    private const MIN_QUERY_LENGTH = 2;
    private const QUERY_PATTERN = '/^(?<name>.*?)\s*(?:(?<![\p{L}])(?<building>st\.?)\s*)?(?<number>\d+(?:\/\d+)?)$/iu';

    public function __construct(private ParcelDao $dao)
    {
    }

    public function show(int $id): void
    {
        $parcel = $this->dao->find($id);

        if ($parcel === null) {
            Json::error('Parcela nebyla nalezena.', 404);
            return;
        }

        $landType = $parcel['land_type'];
        $landUse = $parcel['land_use'];

        Json::send([
            'id' => (int) $parcel['id'],
            'label' => $parcel['label'],
            'isBuilding' => (bool) $parcel['is_building'],
            'areaM2' => (int) $parcel['area_m2'],
            'landType' => [
                'code' => $landType,
                'name' => LandType::tryFrom($landType)?->label() ?? $landType,
            ],
            'landUse' => $landUse === null ? null : [
                'code' => $landUse,
                'name' => LandUse::tryFrom($landUse)?->label() ?? $landUse,
            ],
            'cadastralArea' => [
                'code' => (int) $parcel['area_code'],
                'name' => $parcel['area_name'],
            ],
            'bbox' => [
                round((float) $parcel['min_lon'], 6),
                round((float) $parcel['min_lat'], 6),
                round((float) $parcel['max_lon'], 6),
                round((float) $parcel['max_lat'], 6),
            ],
        ]);
    }

    public function tile(int $z, int $x, int $y): void
    {
        if ($z > self::MAX_TILE_ZOOM || $x >= 2 ** $z || $y >= 2 ** $z) {
            Json::error('Neplatná dlaždice.', 404);
            return;
        }

        $tile = $z < self::MIN_TILE_ZOOM ? '' : $this->dao->tile($z, $x, $y);

        if ($tile === '') {
            http_response_code(204);
            return;
        }

        header('Content-Type: application/vnd.mapbox-vector-tile');
        echo $tile;
    }

    public function search(string $query): void
    {
        $query = trim($query);

        if (mb_strlen($query) < self::MIN_QUERY_LENGTH || preg_match(self::QUERY_PATTERN, $query, $match) !== 1) {
            Json::send([]);
            return;
        }

        $label = ($match['building'] !== '' ? 'st. ' : '') . $match['number'];

        Json::send(array_map(static fn (array $parcel): array => [
            'id' => (int) $parcel['id'],
            'label' => $parcel['label'],
            'isBuilding' => (bool) $parcel['is_building'],
            'areaM2' => (int) $parcel['area_m2'],
            'cadastralArea' => [
                'code' => (int) $parcel['area_code'],
                'name' => $parcel['area_name'],
            ],
        ], $this->dao->search($label, trim($match['name']))));
    }
}
