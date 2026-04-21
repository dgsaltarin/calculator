# Calculator

A full-stack calculator application with a React (TypeScript) frontend and a Go backend REST API.

## Architecture

```
calculator/
├── backend/       # Go REST API — standard library, no frameworks
├── frontend/      # React + TypeScript + Tailwind CSS (Vite)
├── scripts/
│   └── dev.sh     # Runs backend in Docker + frontend dev server
└── docker-compose.yml
```

The frontend sends every calculation to the backend via `POST /api/calculate`. No math is performed client-side.

## Prerequisites

- Go 1.22+
- Node.js 18+ and npm
- Docker and Docker Compose (for the dev script and backend container)

## Running locally

### Option 1 — Dev script (recommended for e2e testing)

Starts the backend in Docker and the frontend dev server together:

```bash
./scripts/dev.sh
```

Frontend: http://localhost:5173  
Backend: http://localhost:8080

Press `Ctrl+C` to stop both.

### Option 2 — Run each service manually

**Backend:**
```bash
cd backend
go run ./main.go
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Running tests

**Backend:**
```bash
cd backend
go test ./...
```

**Frontend:**
```bash
cd frontend
npm test
```

## API Reference

### `POST /api/calculate`

Performs an arithmetic operation.

**Request body:**

| Field | Type | Required | Description |
|---|---|---|---|
| `operation` | string | yes | See supported operations below |
| `operand_a` | number | yes | First operand |
| `operand_b` | number | conditional | Required for all binary operations |

**Supported operations:**

| Operation | Description | `operand_b` required |
|---|---|---|
| `add` | a + b | yes |
| `subtract` | a − b | yes |
| `multiply` | a × b | yes |
| `divide` | a ÷ b | yes |
| `power` | a ^ b | yes |
| `sqrt` | √a | no |
| `percentage` | a × b / 100 | yes |

**Success response (200):**
```json
{ "result": 15 }
```

**Error response (400):**
```json
{ "error": "division by zero" }
```

### `GET /api/health`

Returns `{ "status": "ok" }` when the service is running.

## Features

- **Basic operations** — addition, subtraction, multiplication, division
- **Advanced operations** — exponentiation, square root, percentage
- **Expression display** — shows the first operand and operator while entering the second number (e.g. `53 +`)
- **Calculation history** — completed calculations are saved to `localStorage` and shown below the calculator. Clicking an entry loads its result into the display. History persists across page refreshes and is capped at 50 entries.

## Design decisions

- **Single endpoint** — All operations share the same request/response shape, so one `POST /api/calculate` endpoint is cleaner than per-operation routes.
- **Go standard library only** — Go 1.22+ `net/http` supports method-based routing, eliminating the need for third-party routers.
- **`operand_b` as optional pointer** — Distinguishes "not provided" from zero, which matters for `sqrt` and for correctly handling `5 + 0`.
- **History in `localStorage`** — no backend storage needed; history is per-browser and survives page refreshes without any server round-trips.
- **Tailwind CSS v4** — Utility-first styling with no custom CSS files; configured via the `@tailwindcss/vite` plugin.
- **Vite** — Used instead of Create React App (which is deprecated) for faster builds and HMR.
