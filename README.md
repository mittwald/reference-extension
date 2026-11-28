# Glasspane Extension

mStudio-Marketplace-Extension zur Verwaltung von [Glasspane](../glasspane-core/README.md) Instanzen.

Dieses Projekt enthält **nicht** die Glasspane-Implementierung selbst, sondern den Extension-Code,
der die Einbindung und Verwaltung von Glasspane im mStudio Marktplatz ermöglicht.

## Zweck

Die Extension ermöglicht es, Glasspane direkt aus dem mStudio heraus für ein Projekt zu nutzen:

- **Glasspane-Instanz verwalten** — Glasspane für ein Projekt hochfahren und konfigurieren
- **Tester anlegen** — Tester-Accounts erstellen, die Zugang zur Feedback-Oberfläche erhalten
- **Magic Links generieren** — Authentifizierungs-Links für Tester erzeugen, damit diese ohne eigenes Login direkt Feedback geben können

## Technologie-Stack

### Frontend
- **React 19** mit **TanStack Start** (Full-Stack-Framework)
- **TanStack Router** — Type-safe Routing
- **TanStack Query** — Server-State-Management
- **Flow Remote Components** — mittwald Design System

### Backend
- **TanStack Start Server Functions** — Typsichere Server-Kommunikation
- **Drizzle ORM** — Datenbankzugriff (PostgreSQL)
- **mitthooks** — Lifecycle-Webhook-Handling

### Infrastruktur
- **PostgreSQL** — Datenhaltung
- **Docker / Docker Compose** — Lokale Entwicklung und Deployment

## Voraussetzungen

- Node.js 18+
- pnpm
- Docker & Docker Compose (für die Datenbank)

## Lokale Entwicklung

```bash
# Dependencies installieren
pnpm install

# .env aus Vorlage erstellen und konfigurieren
cp .env.example .env

# Encryption-Secrets generieren
pnpm run init:encryption

# Datenbank starten
pnpm run docker:dev

# Entwicklungsserver starten
pnpm run dev
```

## Repository-Struktur

```
src/
├── components/         UI-Komponenten
├── db/                 Drizzle ORM Schema und Client
├── hooks/              Custom React Hooks
├── middleware/          Auth- und Error-Handling-Middleware
├── routes/             TanStack Router Routen
│   ├── index.tsx       Haupt-UI
│   └── api/            API-Routen (Webhooks)
├── server/             Server-Plugins (Migrationen)
├── env.ts              Umgebungsvariablen-Validierung
└── global-errors.ts    Fehler-Definitionen
```

## Verfügbare Scripts

| Script | Beschreibung |
|--------|-------------|
| `pnpm run dev` | Entwicklungsserver starten |
| `pnpm run build` | Produktions-Build |
| `pnpm test` | Tests ausführen |
| `pnpm run lint` | Linting (Biome) |
| `pnpm run typecheck` | TypeScript-Typprüfung |
| `pnpm run db:generate-migrations` | Drizzle-Migrationen generieren |
| `pnpm run db:push` | Schema direkt auf DB pushen |
| `pnpm run docker:dev` | Docker Compose (Entwicklung) |
| `pnpm run docker:prod` | Docker Compose (Produktion) |

## Konfiguration

| Variable | Pflicht | Beschreibung |
|----------|---------|-------------|
| `POSTGRES_USER` | Ja | PostgreSQL-Benutzername |
| `POSTGRES_PASSWORD` | Ja | PostgreSQL-Passwort |
| `POSTGRES_DB` | Ja | Datenbankname |
| `POSTGRES_HOST` | Ja | Datenbank-Host |
| `POSTGRES_PORT` | Ja | Datenbank-Port |
| `EXTENSION_ID` | Ja | mStudio Extension ID |
| `EXTENSION_SECRET` | Ja | mStudio Extension Secret |
| `ENCRYPTION_MASTER_PASSWORD` | Ja | Master-Passwort für Verschlüsselung |
| `ENCRYPTION_SALT` | Ja | Salt für Verschlüsselung |
| `PORT` | Nein | Server-Port (Standard: `3000`) |
| `ZROK_RESERVED_TOKEN` | Nein | zrok-Token für Tunneling |

## Konzepte

Weiterführende Dokumentation zu den verwendeten Mechanismen:

- [Datenzugriff auf mStudio](concepts/Datenzugriff-mStudio.md)
- [Eigene Datenhaltung](concepts/Eigene-Datenhaltung.md)
- [Error Handling](concepts/Errorhandling.md)

## Lizenz

Siehe `LICENSE` im Root-Verzeichnis.
