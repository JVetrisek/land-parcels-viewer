<?php

declare(strict_types=1);

use App\Controller\CadastralAreaController;
use App\Controller\ParcelController;
use App\Dao\CadastralAreaDao;
use App\Dao\ParcelDao;
use App\Database;
use App\Json;

require __DIR__ . '/../vendor/autoload.php';

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    Json::error('Metoda není povolena.', 405);
    return;
}

try {
    $pdo = Database::connect();
    $parcels = new ParcelController(new ParcelDao($pdo));
    $areas = new CadastralAreaController(new CadastralAreaDao($pdo));

    if ($path === '/api/health') {
        Json::send(['status' => 'ok', 'db' => $pdo->query('SELECT 1')->fetchColumn() === 1 ? 'ok' : 'error']);
    } elseif (preg_match('#^/api/tiles/(\d+)/(\d+)/(\d+)\.pbf$#', $path, $m) === 1) {
        $parcels->tile((int) $m[1], (int) $m[2], (int) $m[3]);
    } elseif ($path === '/api/parcels') {
        $parcels->search((string) ($_GET['q'] ?? ''));
    } elseif (preg_match('#^/api/parcels/(\d+)$#', $path, $m) === 1) {
        $parcels->show((int) $m[1]);
    } elseif ($path === '/api/cadastral-areas') {
        isset($_GET['q']) ? $areas->search((string) $_GET['q']) : $areas->index();
    } else {
        Json::error('Nenalezeno.', 404);
    }
} catch (Throwable $e) {
    error_log((string) $e);
    Json::error('Chyba serveru.', 500);
}
