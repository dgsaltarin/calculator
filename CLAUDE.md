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

**Backend** (`backend/`) — pure Go standard library, no frameworks.

- `model/` — request/response structs (`CalculateRequest`, `CalculateResponse`, `ErrorResponse`)
- `service/` — pure business logic, no HTTP awareness. `Calculate(op, a, b)` is the entry point
- `handler/` — HTTP layer: JSON decode, call service, JSON encode, CORS headers
- `main.go` — registers routes and starts the server

**Frontend** (`frontend/src/`) — React 19, TypeScript, Tailwind CSS v4, Vite.

- `types/` — shared TypeScript types (`Operation`, request/response interfaces)
- `api/calculator.ts` — single `calculate()` fetch function; base URL from `VITE_API_URL` env var
- `hooks/useHistory.ts` — reads/writes history to `localStorage` (`calculator-history` key, max 50 entries)
- `components/Calculator.tsx` — stateful root component; manages display, operands, API calls, and history
- `components/Display.tsx` — stateless display panel (`data-testid="display-value"`); shows expression line (e.g. `53 +`) when an operator is active
- `components/History.tsx` — scrollable list of past calculations; clicking an entry restores its result
- `components/Keypad.tsx` — stateless button grid

**API contract** — single endpoint `POST /api/calculate`:
```json
// request
{ "operation": "add", "operand_a": 10, "operand_b": 5 }
// success
{ "result": 15 }
// error
{ "error": "division by zero" }
```

Operations: `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt` (unary), `percentage`.

`operand_b` is a pointer in Go / optional in TypeScript to distinguish "not provided" from zero (needed for `sqrt` and `5 + 0`).

## Testing approach

- **Backend**: standard `testing` package, table-driven tests. Service tests are pure unit tests; handler tests use `httptest.NewRecorder`.
- **Frontend**: Vitest + React Testing Library. API calls are mocked with `vi.mock('../../api/calculator')`. Test setup in `src/test/setup.ts`.

## npm cache issue

If `npm install` fails with `EACCES` on the npm cache, run with:
```bash
npm install --cache /tmp/npm-cache
```
