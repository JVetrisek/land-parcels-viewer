# land-parcels-viewer

Webová mapa parcel okresu Jičín: po kliknutí na parcelu se zobrazí její údaje z katastru. Vznikla jako úloha v rámci přijímacího řízení do firmy Viagem. Data pocházejí z ČÚZK a ukládají se do PostGIS, aby mapa zůstala plynulá i nad celým okresem. Server je v čistém PHP, client v Reactu s MapLibre.

## Spuštění

Celá aplikace (databáze, server i client) je zadockerizovaná. Ke spuštění stačí v terminálu v kořenu repozitáře:

```bash
cp .env.example .env
docker compose up
```

Pak je dostupné:

- mapa: http://localhost:5173
- server: http://localhost:8080/api/health (vrací `{"status":"ok","db":"ok"}`)

Zastavení: `docker compose down`, s přepínačem `-v` se smažou i data databáze.

## Import dat

Parcely se stahují z ČÚZK (INSPIRE CPX) po katastrálních územích a ukládají do databáze. Seznam území okresu nebo obce se zjišťuje ze služby RÚIAN, takže další okres stačí zadat jeho kódem. Stažené ZIPy zůstávají v `server/data/`.

```bash
docker compose exec server php bin/import.php district 3604
```

Režimy: `district <kód okresu>` (3604 = Jičín), `municipality <kód obce>`, `area <kód katastrálního území>`. Přepínač `--redownload` stáhne ZIPy znovu.

## Endpointy

| Endpoint | Popis |
|---|---|
| `GET /api/health` | stav serveru a databáze |
| `GET /api/tiles/{z}/{x}/{y}.pbf` | vektorová dlaždice parcel (od zoomu 14) |
| `GET /api/parcels/{id}` | detail parcely |
| `GET /api/parcels?q=` | hledání parcely podle čísla a katastrálního území |
| `GET /api/cadastral-areas` | hranice katastrálních území (GeoJSON) |
| `GET /api/cadastral-areas?q=` | hledání katastrálního území podle názvu |

## Struktura

- `server/` – PHP (`public/` vstupní bod, `src/` kód, `bin/` CLI skripty, `db/` SQL schéma)
- `client/` – React + Vite
