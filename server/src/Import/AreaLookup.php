<?php

declare(strict_types=1);

namespace App\Import;

use RuntimeException;

final class AreaLookup
{
    private const BASE_URL = 'https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer';
    private const LAYER_CADASTRAL_AREA = 7;
    private const LAYER_MUNICIPALITY = 12;
    private const TIMEOUT_SECONDS = 30;

    public function byArea(int $code): array
    {
        return $this->query(self::LAYER_CADASTRAL_AREA, "kod = {$code}", 'kod, nazev');
    }

    public function byMunicipality(int $code): array
    {
        return $this->query(self::LAYER_CADASTRAL_AREA, "obec = {$code}", 'kod, nazev');
    }

    public function byDistrict(int $code): array
    {
        $municipalities = $this->query(self::LAYER_MUNICIPALITY, "okres = {$code}", 'kod, nazev');

        if ($municipalities === []) {
            return [];
        }

        $codes = implode(', ', array_keys($municipalities));

        return $this->query(self::LAYER_CADASTRAL_AREA, "obec IN ({$codes})", 'kod, nazev');
    }

    private function query(int $layer, string $where, string $fields): array
    {
        $url = sprintf('%s/%d/query?%s', self::BASE_URL, $layer, http_build_query([
            'where' => $where,
            'outFields' => $fields,
            'returnGeometry' => 'false',
            'orderByFields' => 'kod',
            'f' => 'json',
        ]));

        $context = stream_context_create(['http' => ['timeout' => self::TIMEOUT_SECONDS]]);
        $json = @file_get_contents($url, false, $context);
        if ($json === false) {
            throw new RuntimeException('Služba RÚIAN není dostupná, zkus to znovu později.');
        }

        $data = json_decode($json, true);
        if (!isset($data['features'])) {
            throw new RuntimeException('Služba RÚIAN vrátila neočekávanou odpověď.');
        }

        $result = [];
        foreach ($data['features'] as $feature) {
            $result[(int) $feature['attributes']['kod']] = $feature['attributes']['nazev'];
        }

        return $result;
    }
}
