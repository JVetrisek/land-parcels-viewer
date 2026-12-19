<?php

declare(strict_types=1);

namespace App\Import;

use DOMDocument;
use DOMNode;
use DOMXPath;
use Generator;
use RuntimeException;
use XMLReader;

final class GmlReader
{
    private const NS_CP_EXT = 'http://services.cuzk.cz/xsd/inspire/cp-ext/4.0';
    private const NS_CP = 'http://inspire.ec.europa.eu/schemas/cp/4.0';
    private const NS_GML = 'http://www.opengis.net/gml/3.2';
    private const NS_XLINK = 'http://www.w3.org/1999/xlink';

    public function __construct(private string $path)
    {
    }

    public function read(): Generator
    {
        $reader = new XMLReader();
        if (!$reader->open($this->path)) {
            throw new RuntimeException("Soubor {$this->path} nelze otevřít.");
        }

        try {
            while ($reader->read()) {
                if ($reader->nodeType !== XMLReader::ELEMENT || $reader->namespaceURI !== self::NS_CP_EXT) {
                    continue;
                }

                if ($reader->localName === 'CadastralZoning') {
                    [$doc, $node] = $this->expand($reader);
                    yield 'zoning' => $this->zoning(new DOMXPath($doc), $node);
                } elseif ($reader->localName === 'CadastralParcel') {
                    [$doc, $node] = $this->expand($reader);
                    yield 'parcel' => $this->parcel(new DOMXPath($doc), $node);
                }

                $reader->next();
            }
        } finally {
            $reader->close();
        }
    }

    private function expand(XMLReader $reader): array
    {
        $doc = new DOMDocument();
        $node = $doc->importNode($reader->expand(), true);
        $doc->appendChild($node);

        return [$doc, $node];
    }

    private function zoning(DOMXPath $xpath, DOMNode $node): array
    {
        $this->registerNamespaces($xpath);

        return [
            'code' => $this->idNumber($node),
            'name' => $xpath->evaluate('string(cp:label)', $node),
            'wkt' => $this->geometryWkt($xpath, $node),
        ];
    }

    private function parcel(DOMXPath $xpath, DOMNode $node): array
    {
        $this->registerNamespaces($xpath);
        $label = $xpath->evaluate('string(cp:label)', $node);

        return [
            'id' => $this->idNumber($node),
            'label' => $label,
            'is_building' => str_starts_with($label, 'st.'),
            'area_m2' => (int) $xpath->evaluate('string(cp:areaValue)', $node),
            'land_type' => $this->codeFromHref($xpath->evaluate('string(cp-ext:landType/@xlink:href)', $node)),
            'land_use' => $this->codeFromHref($xpath->evaluate('string(cp-ext:landUse/@xlink:href)', $node)),
            'wkt' => $this->geometryWkt($xpath, $node),
        ];
    }

    private function registerNamespaces(DOMXPath $xpath): void
    {
        $xpath->registerNamespace('cp', self::NS_CP);
        $xpath->registerNamespace('cp-ext', self::NS_CP_EXT);
        $xpath->registerNamespace('gml', self::NS_GML);
        $xpath->registerNamespace('xlink', self::NS_XLINK);
    }

    private function idNumber(DOMNode $node): int
    {
        $id = $node->getAttributeNS(self::NS_GML, 'id');

        return (int) substr($id, strrpos($id, '.') + 1);
    }

    private function codeFromHref(string $href): ?string
    {
        if ($href === '') {
            return null;
        }

        return substr($href, strrpos($href, '/') + 1);
    }

    private function geometryWkt(DOMXPath $xpath, DOMNode $node): string
    {
        $polygons = [];
        foreach ($xpath->query('cp:geometry//gml:Polygon', $node) as $polygon) {
            $rings = [];
            foreach ($xpath->query('gml:exterior/gml:LinearRing/gml:posList', $polygon) as $posList) {
                $rings[] = $this->ringWkt($posList->textContent);
            }
            foreach ($xpath->query('gml:interior/gml:LinearRing/gml:posList', $polygon) as $posList) {
                $rings[] = $this->ringWkt($posList->textContent);
            }
            $polygons[] = '(' . implode(',', $rings) . ')';
        }

        if ($polygons === []) {
            throw new RuntimeException('Prvek v souboru nemá žádnou geometrii.');
        }

        return 'MULTIPOLYGON(' . implode(',', $polygons) . ')';
    }

    private function ringWkt(string $posList): string
    {
        $values = preg_split('/\s+/', trim($posList));
        if (count($values) % 2 !== 0) {
            throw new RuntimeException('Neplatný počet souřadnic v geometrii.');
        }

        $points = [];
        for ($i = 0, $n = count($values); $i < $n; $i += 2) {
            $points[] = $values[$i + 1] . ' ' . $values[$i];
        }

        return '(' . implode(',', $points) . ')';
    }
}
