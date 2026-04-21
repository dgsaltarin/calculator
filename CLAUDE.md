# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend (Go)

```bash
cd backend
go run ./main.go          # Start server on :8080
go test ./...             # Run all tests
go test ./service/...     # Run a single package's tests
go build -o calculator .  # Build binary
```

### Frontend (React + TypeScript + Vite)

```bash
cd frontend
npm run dev      # Start dev server on :5173
npm test         # Run all tests (vitest)
npm run build    # Production build
npm run lint     # Lint
```

### Full stack (e2e dev)

```bash
./scripts/dev.sh   # Backend in Docker + frontend dev server
```

## Architecture

**Backend** (`backend/`) — pure Go standard library, clean architecture with dependency injection.

- `model/` — `Operation` typed string with constants + validation methods, request/response DTOs
- `service/` — `Calculator` interface + implementation. Pure business logic, no HTTP awareness
- `handler/` — HTTP handler struct with injected `Calculator` interface; `response.go` has JSON helpers
- `middleware/` — CORS middleware wrapping the entire mux
- `server/` — composition root: wires dependencies, registers routes, returns `http.Handler`
- `main.go` — reads config and starts the server

**Frontend** (`frontend/src/`) — React 19, TypeScript, Tailwind CSS v4, Vite.

- `types/` — shared TypeScript types (`Operation`, `CalculateRequest`, `EvaluateRequest`, response interfaces)
- `api/calculator.ts` — `calculate()` and `evaluate()` fetch functions; base URL from `VITE_API_URL` env var
- `hooks/useHistory.ts` — reads/writes history to `localStorage` (`calculator-history` key, max 50 entries)
- `components/Calculator.tsx` — stateful root component; builds a token array (`Token[]`) as the user types, sends a single `/api/evaluate` request on `=`, calls `/api/calculate` for unary ops (sqrt)
- `components/Display.tsx` — stateless display panel (`data-testid="display-value"`); shows the building expression (e.g. `5 + 3 ×`) above the current input
- `components/History.tsx` — scrollable list of past calculations; clicking an entry restores its result
- `components/Keypad.tsx` — stateless button grid (`data-testid="keypad"`)

**API contract** — two endpoints:

`POST /api/calculate` — single binary or unary operation:
```json
// request
{ "operation": "add", "operand_a": 10, "operand_b": 5 }
// success
{ "result": 15 }
// error
{ "error": "division by zero" }
```

`POST /api/evaluate` — multi-term expression, evaluated left-to-right:
```json
// request  (operands.length == operations.length + 1)
{ "operands": [5, 3, 2], "operations": ["add", "multiply"] }
// success
{ "result": 11 }
```

Operations: `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt` (unary, `/api/calculate` only), `percentage`.

`operand_b` is a pointer in Go / optional in TypeScript to distinguish "not provided" from zero (needed for `sqrt` and `5 + 0`).

## Testing approach

- **Backend**: standard `testing` package, table-driven tests. Service tests are pure unit tests. Handler tests use a `mockCalculator` to test HTTP concerns in isolation. CORS tests are in `middleware/`.
- **Frontend**: Vitest + React Testing Library. API calls are mocked with `vi.mock('../../api/calculator')`. Test setup in `src/test/setup.ts`.

## Code style

Only comment complex logic or explicit design decisions. Functions and structs should be self-explanatory through naming.

## npm cache issue

If `npm install` fails with `EACCES` on the npm cache, run with:
```bash
npm install --cache /tmp/npm-cache
```
