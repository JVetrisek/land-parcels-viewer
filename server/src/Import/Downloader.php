<?php

declare(strict_types=1);

namespace App\Import;

use RuntimeException;
use ZipArchive;

final class Downloader
{
    private const URL = 'https://services.cuzk.cz/gml/inspire/cpx/epsg-5514/%d.zip';
    private const ATTEMPTS = 3;
    private const TIMEOUT_SECONDS = 60;

    public function __construct(private string $cacheDir)
    {
    }

    public function get(int $code, bool $redownload = false): string
    {
        if (!is_dir($this->cacheDir) && !mkdir($this->cacheDir, 0777, true) && !is_dir($this->cacheDir)) {
            throw new RuntimeException("Nelze vytvořit složku {$this->cacheDir}.");
        }

        $path = "{$this->cacheDir}/{$code}.zip";

        if (!$redownload && $this->isValidZip($path)) {
            return $path;
        }

        $this->download($code, $path);

        return $path;
    }

    private function download(int $code, string $path): void
    {
        $partPath = $path . '.part';
        $context = stream_context_create(['http' => ['timeout' => self::TIMEOUT_SECONDS]]);

        for ($attempt = 1; $attempt <= self::ATTEMPTS; $attempt++) {
            $in = @fopen(sprintf(self::URL, $code), 'rb', false, $context);

            if ($in !== false) {
                $expected = $this->contentLength($http_response_header ?? []);
                $out = fopen($partPath, 'wb');
                $copied = stream_copy_to_stream($in, $out);
                fclose($in);
                fclose($out);

                if ($copied !== false && $copied > 0 && ($expected === null || $copied === $expected)) {
                    rename($partPath, $path);
                    return;
                }
            }

            if ($attempt < self::ATTEMPTS) {
                sleep($attempt * 2);
            }
        }

        @unlink($partPath);

        throw new RuntimeException("Stažení území {$code} selhalo.");
    }

    private function isValidZip(string $path): bool
    {
        if (!is_file($path)) {
            return false;
        }

        $zip = new ZipArchive();
        $valid = $zip->open($path) === true;
        if ($valid) {
            $zip->close();
        }

        return $valid;
    }

    private function contentLength(array $headers): ?int
    {
        foreach ($headers as $header) {
            if (stripos($header, 'Content-Length:') === 0) {
                return (int) trim(substr($header, 15));
            }
        }

        return null;
    }
}
