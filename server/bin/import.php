<?php

declare(strict_types=1);

use App\Database;
use App\Import\AreaImporter;
use App\Import\AreaLookup;
use App\Import\Downloader;

require __DIR__ . '/../vendor/autoload.php';

$usage = <<<'TEXT'
Použití: php bin/import.php <cíl>... [--reimport] [--redownload]
Cíle (lze zadat víc najednou):
  district:<kód>        všechna katastrální území okresu (3604 = Jičín)
  municipality:<kód>    všechna katastrální území obce
  area:<kód>            jedno katastrální území
Už naimportovaná území se přeskočí.
  --reimport            naimportuje je znovu ze staženého souboru
  --redownload          stáhne ZIP znovu a naimportuje znovu

TEXT;

$redownload = in_array('--redownload', $argv, true);
$reimport = $redownload || in_array('--reimport', $argv, true);
$targets = array_values(array_filter(
    array_slice($argv, 1),
    static fn (string $argument): bool => !str_starts_with($argument, '--'),
));

if ($targets === []) {
    fwrite(STDERR, $usage);
    exit(1);
}

$lookup = new AreaLookup();
$areas = [];

try {
    foreach ($targets as $target) {
        [$mode, $code] = array_pad(explode(':', $target, 2), 2, '');
        $code = (int) $code;

        if ($code <= 0) {
            fwrite(STDERR, $usage);
            exit(1);
        }

        $found = match ($mode) {
            'district' => $lookup->byDistrict($code),
            'municipality' => $lookup->byMunicipality($code),
            'area' => $lookup->byArea($code),
            default => null,
        };

        if ($found === null) {
            fwrite(STDERR, $usage);
            exit(1);
        }

        if ($found === []) {
            fwrite(STDERR, "Pro cíl {$target} nebylo v RÚIAN nalezeno žádné katastrální území.\n");
            exit(1);
        }

        $areas += $found;
    }
} catch (\RuntimeException $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}

$downloader = new Downloader(__DIR__ . '/../data');
$importer = new AreaImporter(Database::connect());

$total = count($areas);
$position = 0;
$skipped = 0;
$failed = [];

foreach ($areas as $areaCode => $name) {
    $position++;
    echo sprintf('[%d/%d] %d %s: ', $position, $total, $areaCode, $name);

    if (!$reimport && $importer->isImported($areaCode)) {
        echo "přeskočeno, už je naimportované\n";
        $skipped++;
        continue;
    }

    $started = microtime(true);

    try {
        $count = $importer->import($areaCode, $downloader->get($areaCode, $redownload));
        echo sprintf("%d parcel, %.1f s\n", $count, microtime(true) - $started);
    } catch (Throwable $e) {
        echo 'CHYBA: ' . $e->getMessage() . "\n";
        $failed[] = $areaCode;
    }
}

echo sprintf(
    "Hotovo: %d z %d území naimportováno, %d přeskočeno.\n",
    $total - count($failed) - $skipped,
    $total,
    $skipped,
);
if ($failed !== []) {
    echo 'Selhala území: ' . implode(', ', $failed) . "\n";
    exit(1);
}
