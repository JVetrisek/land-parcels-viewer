# land-parcels-viewer

Webová mapa parcel okresu Jičín: po kliknutí na parcelu se zobrazí její údaje z katastru. Vznikla jako úloha v rámci přijímacího řízení do firmy Viagem. Data pocházejí z ČÚZK a ukládají se do PostGIS, aby mapa zůstala plynulá i nad celým okresem. Server je v čistém PHP, client v Reactu s MapLibre.

## Rychlé spuštění

Stačí Docker.

```bash
cp .env.example .env
docker compose up
```

Pak je dostupné:

- mapa: http://localhost:5173
- server: http://localhost:8080/api/health (vrací `{"status":"ok","db":"ok"}`)

Zastavení: `docker compose down`, s přepínačem `-v` se smažou i data databáze.

## Struktura

- `server/` – PHP (`public/` vstupní bod, `src/` kód, `bin/` CLI skripty, `database/` SQL schéma)
- `client/` – React + Vite
