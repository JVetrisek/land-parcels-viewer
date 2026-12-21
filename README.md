# land-parcels-viewer

Webová mapa parcel okresu Jičín: po kliknutí na parcelu se zobrazí její údaje z katastru. Vznikla jako úloha v rámci přijímacího řízení do firmy Viagem. Data pocházejí z ČÚZK a ukládají se do PostGIS, ze kterého server posílá mapě parcely jako vektorové dlaždice. Server je v čistém PHP, client v Reactu s MapLibre.

## Stack

- **BE:** PHP 8.3 bez frameworku (vlastní router, PDO, Composer s PSR-4), vestavěný server `php -S` s 8 workery
  - **DB:** PostgreSQL 16 s PostGIS 3.4, data v EPSG:3857
- **Client:** React 19, TypeScript, Vite, MapLibre GL JS
  - **Vzhled:** Bootstrap 5.3, Bootstrap Icons, písmo Inter, Sass
- **Zdroje dat:** ČÚZK INSPIRE CPX (parcely), RÚIAN (seznam katastrálních území), OpenStreetMap (podkladová mapa)

Celá aplikace je zadockerizovaná (Docker Compose, služby `db`, `server`, `import` a `client`).

## Spuštění

Celá aplikace (databáze, server i client) je zadockerizovaná. Ke spuštění stačí v terminálu v kořenu repozitáře:

```bash
cp .env.example .env
docker compose up
```

Pak je dostupné:

- client: http://localhost:5173
- server: http://localhost:8080/api/health (vrací `{"status":"ok","db":"ok"}`)

Při prvním startu se spustí i import dat (viz níže), takže mapa je zpočátku prázdná a plní se postupně. Průběh ukazuje `docker compose logs -f import`.

Zastavení: `docker compose down`, s parametrem `-v` se smažou i data databáze.

## Import dat

- Import běží při každém startu jako služba `import` a naplní databázi podle proměnné `IMPORT` v `.env`.
- Výchozí je celý okres Jičín (cca 11 minut). V `.env.example` je zakomentované minimum ze zadání, tedy Jičín a 3 další katastrální území (cca do 2 minut).
- Cíle se zapisují jako `district:<kód okresu>` (3604 = Jičín), `municipality:<kód obce>` a `area:<kód katastrálního území>`, víc cílů se odděluje mezerou.
- Seznam katastrálních území k cíli se zjistí ze služby RÚIAN, takže další okres je jen jiný kód.
- Parcely se stahují z ČÚZK (INSPIRE CPX) po katastrálních územích, ZIPy zůstávají v `server/data/`.
- Každé území se importuje v jedné transakci, přerušený import nenechá území napůl naplněné.
- Už naimportovaná území se při dalším startu přeskočí.
- Parametr `--reimport` je naimportuje znovu ze stažených ZIPů, `--redownload` stáhne ZIPy znovu.

Přidání dalšího okresu nebo katastrálního území za běhu aplikace:

```bash
docker compose run --rm import district:3605
docker compose run --rm import area:659541 municipality:572659
```

Znovu naimportovat už existující území:

```bash
docker compose run --rm import area:659541 --reimport
```

Smazání všech naimportovaných dat (databáze zůstane, tabulky se vyprázdní):

```bash
docker compose exec db psql -U parcels -d parcels -c "TRUNCATE parcels, cadastral_areas"
```

Pak import znovu spustí `docker compose run --rm import district:3604`.

## Klíčové endpointy

| Endpoint | Popis |
|---|---|
| `GET /api/tiles/{z}/{x}/{y}.pbf` | vektorová dlaždice parcel (od zoomu 14) |
| `GET /api/parcels/{id}` | detail parcely |
| `GET /api/parcels?q=` | hledání parcely podle čísla a katastrálního území |
| `GET /api/cadastral-areas` | hranice katastrálních území (GeoJSON) |
| `GET /api/cadastral-areas?q=` | hledání katastrálního území podle názvu |

## Struktura

- `server/` – BE v PHP
  - `public/` – vstupní bod a router
  - `src/` – kód: `Controller/` (HTTP vrstva), `Dao/` (dotazy do DB), `Import/` (stažení a import dat), `Enum/` (druhy pozemků a využití)
  - `bin/` – CLI skripty (import)
  - `db/` – SQL schéma
  - `data/` – stažené ZIPy z ČÚZK (mimo git)
- `client/` – React + Vite
  - `src/components/` – React komponenty
  - `src/hooks/` – hooky (načítání dat, hledání, URL)
  - `src/api/` – volání API
  - `src/map/` – styl a kontext mapy
  - `src/styles/` – Sass motiv
  - `src/utils/` – pomocné funkce
- `docker/` – Dockerfile pro PHP

## Poznatky k projektu

### Design rozhodnutí & features

- Data jsou stažená do PostGIS, ne čtená živě z WFS: kvůli plynulosti mapy a nezávislosti na dostupnosti služeb.
- Parcely se na mapu posílají jako vektorové dlaždice (MVT) generované přímo v PostGIS, kreslí se od zoomu 14.
- Data jsou uložená v EPSG:3857, aby se souřadnice nepřepočítávaly při každé dlaždici.
- Seznam katastrálních území se zjišťuje ze služby RÚIAN, takže import dalšího okresu je jen jiný kód.

### Co mě překvapilo

- Dlaždice na zoomu 14 má asi 250 kB, na zoomu 16 asi 25 kB. Proto se parcely kreslí až od zoomu 14.
- Podkladová mapa CARTO už chce API klíč a bez něj vrací dlaždici s nápisem, takže jsem zůstal u ztlumené OpenStreetMap.
- S katastrálními daty a parcelami jsem dosud v projektu nepracoval, takže pro mě byla celá práce s nimi nová a zajímavá.

### Co bych dělal s více časem

- Cache dlaždic (soubory nebo tabulka) a `Cache-Control` s gzip.
- Předgenerované dlaždice pro nízké zoomy.

### Hrubý odhad časové náročnosti

- Analýza zadání, průzkum datových zdrojů a návrh projektu (plán features a použitých technologií): 2 h
- DB a import dat: cca 40 min
- BE a základní testování: 1,5 h
- FE se základním testováním a postupným přidáváním funkcí: 1,5 h
- Průběžné optimalizace při propojování FE a BE a dodatečné optimalizační práce: 40 min

Celkem cca 6 h 20 min.
