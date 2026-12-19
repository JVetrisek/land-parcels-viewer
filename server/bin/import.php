<?php

declare(strict_types=1);

use App\Database;
use App\Import\AreaImporter;
use App\Import\Downloader;

require __DIR__ . '/../vendor/autoload.php';

$areas = [];
$handle = fopen(__DIR__ . '/../config/cadastral_areas.csv', 'rb');
fgetcsv($handle, null, ';', '"', '');
while (($row = fgetcsv($handle, null, ';', '"', '')) !== false) {
    $areas[(int) $row[0]] = $row[1];
}
fclose($handle);

if (isset($argv[1])) {
    $code = (int) $argv[1];
    if (!isset($areas[$code])) {
        fwrite(STDERR, "Území {$argv[1]} není v config/cadastral_areas.csv.\n");
        exit(1);
    }
    $areas = [$code => $areas[$code]];
}

$downloader = new Downloader();
$importer = new AreaImporter(Database::connect());

$total = count($areas);
$position = 0;
$failed = [];

foreach ($areas as $code => $name) {
    $position++;
    echo sprintf('[%d/%d] %d %s: ', $position, $total, $code, $name);
    $started = microtime(true);

    try {
        $count = $importer->import($code, $downloader->fetch($code));
        echo sprintf("%d parcel, %.1f s\n", $count, microtime(true) - $started);
    } catch (Throwable $e) {
        echo 'CHYBA: ' . $e->getMessage() . "\n";
        $failed[] = $code;
    } finally {
        $downloader->remove($code);
    }
}

echo sprintf("Hotovo: %d z %d území naimportováno.\n", $total - count($failed), $total);
if ($failed !== []) {
    echo 'Selhala území: ' . implode(', ', $failed) . "\n";
    exit(1);
}
