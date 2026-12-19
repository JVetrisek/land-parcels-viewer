<?php

declare(strict_types=1);

namespace App\Import;

use RuntimeException;
use ZipArchive;

final class Downloader
{
    private const URL = 'https://services.cuzk.cz/gml/inspire/cpx/epsg-4258/%d.zip';

    public function fetch(int $code): string
    {
        $dir = $this->dir($code);
        if (!is_dir($dir) && !mkdir($dir)) {
            throw new RuntimeException("Nelze vytvořit složku {$dir}.");
        }

        $zipPath = $dir . '/data.zip';
        $in = @fopen(sprintf(self::URL, $code), 'rb');
        if ($in === false) {
            throw new RuntimeException("Stažení území {$code} selhalo.");
        }
        $out = fopen($zipPath, 'wb');
        stream_copy_to_stream($in, $out);
        fclose($in);
        fclose($out);

        $zip = new ZipArchive();
        if ($zip->open($zipPath) !== true) {
            throw new RuntimeException("Soubor ZIP pro území {$code} nelze otevřít.");
        }

        $entry = null;
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $name = $zip->getNameIndex($i);
            if (str_ends_with(strtolower($name), '.xml')) {
                $entry = $name;
                break;
            }
        }
        if ($entry === null) {
            throw new RuntimeException("ZIP pro území {$code} neobsahuje XML.");
        }

        $xmlPath = $dir . '/data.xml';
        $in = $zip->getStream($entry);
        $out = fopen($xmlPath, 'wb');
        stream_copy_to_stream($in, $out);
        fclose($in);
        fclose($out);
        $zip->close();
        unlink($zipPath);

        return $xmlPath;
    }

    public function remove(int $code): void
    {
        $dir = $this->dir($code);
        foreach (glob($dir . '/*') ?: [] as $file) {
            unlink($file);
        }
        if (is_dir($dir)) {
            rmdir($dir);
        }
    }

    private function dir(int $code): string
    {
        return sys_get_temp_dir() . '/cpx-' . $code;
    }
}
