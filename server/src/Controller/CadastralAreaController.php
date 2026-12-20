<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dao\CadastralAreaDao;
use App\Json;

final class CadastralAreaController
{
    private const MIN_QUERY_LENGTH = 2;

    public function __construct(private CadastralAreaDao $dao)
    {
    }

    public function index(): void
    {
        header('Content-Type: application/geo+json; charset=utf-8');
        echo $this->dao->featureCollection();
    }

    public function search(string $query): void
    {
        $query = trim($query);

        if (mb_strlen($query) < self::MIN_QUERY_LENGTH) {
            Json::send([]);
            return;
        }

        Json::send(array_map(static fn (array $area): array => [
            'code' => (int) $area['code'],
            'name' => $area['name'],
            'bbox' => [
                round((float) $area['min_lon'], 6),
                round((float) $area['min_lat'], 6),
                round((float) $area['max_lon'], 6),
                round((float) $area['max_lat'], 6),
            ],
        ], $this->dao->search($query)));
    }
}
