<?php

declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

header('Content-Type: application/json; charset=utf-8');

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($path === '/api/health') {
    try {
        $dsn = sprintf(
            'pgsql:host=%s;port=%s;dbname=%s',
            getenv('DB_HOST'),
            getenv('DB_PORT'),
            getenv('DB_NAME'),
        );
        $pdo = new PDO($dsn, getenv('DB_USER'), getenv('DB_PASSWORD'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        ]);
        $db = $pdo->query('SELECT 1')->fetchColumn() === 1 ? 'ok' : 'error';
    } catch (PDOException $e) {
        $db = 'error';
    }

    echo json_encode(['status' => 'ok', 'db' => $db]);
    return;
}

http_response_code(404);
echo json_encode(['error' => 'Nenalezeno']);
