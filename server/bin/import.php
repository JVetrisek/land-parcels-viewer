<?php

declare(strict_types=1);

use App\Database;
use App\Import\AreaImporter;
use App\Import\AreaLookup;
use App\Import\Downloader;

require __DIR__ . '/../vendor/autoload.php';

$usage = <<<'TEXT'
Použití:
  php bin/import.php district <kód>        všechna katastrální území okresu (např. 3604 = Jičín)
  php bin/import.php municipality <kód>    všechna katastrální území obce
  php bin/import.php area <kód>            jedno katastrální území
Přepínač --redownload stáhne ZIP znovu i když už je ve složce data/.

TEXT;

$redownload = in_array('--redownload', $argv, true);
$arguments = array_values(array_diff(array_slice($argv, 1), ['--redownload']));
$mode = $arguments[0] ?? '';
$code = (int) ($arguments[1] ?? 0);

if (!in_array($mode, ['district', 'municipality', 'area'], true) || $code <= 0) {
    fwrite(STDERR, $usage);
    exit(1);
}

try {
    $lookup = new AreaLookup();
    $areas = match ($mode) {
        'district' => $lookup->byDistrict($code),
        'municipality' => $lookup->byMunicipality($code),
        'area' => $lookup->byArea($code),
    };
} catch (\RuntimeException $e) {
    fwrite(STDERR, $e->getMessage() . "\n");
    exit(1);
}

if ($areas === []) {
    fwrite(STDERR, "Pro kód {$code} nebylo v RÚIAN nalezeno žádné katastrální území.\n");
    exit(1);
}

$downloader = new Downloader(__DIR__ . '/../data');
$importer = new AreaImporter(Database::connect());

$total = count($areas);
$position = 0;
$failed = [];

foreach ($areas as $areaCode => $name) {
    $position++;
    echo sprintf('[%d/%d] %d %s: ', $position, $total, $areaCode, $name);
    $started = microtime(true);

    try {
        $count = $importer->import($areaCode, $downloader->get($areaCode, $redownload));
        echo sprintf("%d parcel, %.1f s\n", $count, microtime(true) - $started);
    } catch (Throwable $e) {
        echo 'CHYBA: ' . $e->getMessage() . "\n";
        $failed[] = $areaCode;
    }
}

echo sprintf("Hotovo: %d z %d území naimportováno.\n", $total - count($failed), $total);
if ($failed !== []) {
    echo 'Selhala území: ' . implode(', ', $failed) . "\n";
    exit(1);
}
