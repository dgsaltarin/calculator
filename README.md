# Calculator

A full-stack calculator application with a React (TypeScript) frontend and a Go backend REST API.

## Architecture

```
calculator/
├── backend/                  # Go REST API — standard library, clean architecture
│   ├── main.go               # Entry point: read config, start server
│   ├── model/                # Domain types: Operation, request/response DTOs
│   ├── service/              # Business logic: Calculator interface + implementation
│   ├── handler/              # HTTP layer: request decoding, response encoding
│   ├── middleware/            # Cross-cutting concerns (CORS)
│   └── server/               # Composition root: wires dependencies, registers routes
├── frontend/                 # React + TypeScript + Tailwind CSS (Vite)
├── scripts/
│   └── dev.sh                # Runs backend in Docker + frontend dev server
└── docker-compose.yml
```

No math is performed client-side. The frontend sends calculations to the backend via two endpoints:

- `POST /api/calculate` — single binary or unary operation (used for `sqrt`)
- `POST /api/evaluate` — multi-term expression evaluated in one request (used for everything else)

### Why this architecture

- **Testability** — The handler depends on a `Calculator` interface, not the concrete service. Handler tests use a mock to verify HTTP behavior (status codes, JSON shape) without involving real business logic. Service tests verify math in isolation. Each layer is tested independently.

- **Separation of concerns** — CORS lives in a middleware that wraps the entire mux, rather than being duplicated in every handler. JSON encoding helpers are extracted into `response.go`. Route registration and dependency wiring happen in `server/server.go`, keeping `main.go` minimal.

- **Type safety** — Operations are a typed `Operation` string with `IsValid()` and `RequiresSecondOperand()` methods, replacing raw string comparisons and eliminating six duplicated `if b == nil` guards in the service layer.

- **Extensibility** — Adding a new operation means adding a constant to `model/operation.go` and a `case` in the service. No handler changes needed. Swapping the calculator implementation (e.g., for a version that logs to a database) only requires passing a different `Calculator` to the handler.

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

| Field       | Type   | Required    | Description                        |
| ----------- | ------ | ----------- | ---------------------------------- |
| `operation` | string | yes         | See supported operations below     |
| `operand_a` | number | yes         | First operand                      |
| `operand_b` | number | conditional | Required for all binary operations |

**Supported operations:**

| Operation    | Description | `operand_b` required |
| ------------ | ----------- | -------------------- |
| `add`        | a + b       | yes                  |
| `subtract`   | a − b       | yes                  |
| `multiply`   | a × b       | yes                  |
| `divide`     | a ÷ b       | yes                  |
| `power`      | a ^ b       | yes                  |
| `sqrt`       | √a          | no                   |
| `percentage` | a × b / 100 | yes                  |

**Success response (200):**

```json
{ "result": 15 }
```

**Error response (400):**

```json
{ "error": "division by zero" }
```

### `POST /api/evaluate`

Evaluates a multi-term expression left-to-right in a single request.

**Request body:**

| Field        | Type     | Description                             |
| ------------ | -------- | --------------------------------------- |
| `operands`   | number[] | Ordered list of operands (length N)     |
| `operations` | string[] | Ordered list of operations (length N−1) |

**Example — `5 + 3 × 2`:**

```json
{ "operands": [5, 3, 2], "operations": ["add", "multiply"] }
```

**Success response (200):**

```json
{ "result": 11 }
```

**Error response (400):**

```json
{ "error": "operands count must be operations count + 1" }
```

### `GET /api/health`

Returns `{ "status": "ok" }` when the service is running.

## Features

- **Basic operations** — addition, subtraction, multiplication, division
- **Advanced operations** — exponentiation, square root, percentage
- **Multi-term expressions** — chain as many operands as needed (`5 + 3 × 2 − 1 =`); the full expression is shown on screen and sent to the backend in a single `/api/evaluate` request when `=` is pressed
- **Expression display** — the full expression builds up on screen as you type (e.g. `5 + 3 ×`)
- **Calculation history** — completed calculations are saved to `localStorage` and shown below the calculator. Clicking an entry loads its result into the display. History persists across page refreshes and is capped at 50 entries.

## Design decisions

- **Clean architecture in the backend** — Layered with dependency injection via interfaces. Handler tests use mocks, service tests verify pure logic, middleware tests verify CORS. Each layer can change independently.
- **Two endpoints, clear responsibilities** — `/api/calculate` handles single binary/unary operations; `/api/evaluate` handles multi-term expressions. Unary operations like `sqrt` don't fit the `operands[]` model, so keeping them separate avoids awkward special-casing in the evaluate endpoint.
- **Go standard library only** — Go 1.22+ `net/http` supports method-based routing, eliminating the need for third-party routers. The `server/server.go` composition root wires dependencies without a DI framework.
- **Typed operations** — `type Operation string` with `IsValid()` and `RequiresSecondOperand()` methods. Centralizes validation, provides compile-time constants, and eliminates duplicated nil-checks in the service.
- **`operand_b` as optional pointer** — Distinguishes "not provided" from zero, which matters for `sqrt` and for correctly handling `5 + 0`.
- **History in `localStorage`** — No backend storage needed; history is per-browser and survives page refreshes without any server round-trips.
- **Tailwind CSS v4** — Utility-first styling with no custom CSS files; configured via the `@tailwindcss/vite` plugin.
- **Vite** — Used instead of Create React App (which is deprecated) for faster builds and HMR.

## AI Tools used for this project

This projects includes a CLAUDE.md file, this file give claude code tool a clear context about the project, including the architecture, funtions and logic for the project. During the development process with claude code I carefully read the requirements of the challenge, provided claude with a clear path of what was supposed to achive and ask for a details plan to achieve the goal using deep thinking models like Opus 4.7, then which a clear path the implementation was made wit the help of fasters models like Sonnet. The development process included a couple of refinment phases which included a careful review of the generated code, manual updated to fix architecture and logic flaws, and refinament of the app to cover more practical scenarios and improvement of the code.
