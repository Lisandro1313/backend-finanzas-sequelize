# Finance service

Sales, expenses and monthly totals for **Libro de caja**, a small full stack cash book. Node.js, Express and Sequelize on PostgreSQL.

![The app fed by this service](https://raw.githubusercontent.com/Lisandro1313/frontend-finanzas/main/docs/resumen.png)

## Where it fits

| Repository | Responsibility | Port |
|---|---|---|
| [frontend-finanzas](https://github.com/Lisandro1313/frontend-finanzas) | Web client, and `docker-compose.yml` for the whole app | 3000 |
| [backend-auth-drizzle](https://github.com/Lisandro1313/backend-auth-drizzle) | Accounts, passwords and signed session tokens | 3002 |
| **backend-finanzas-sequelize** (this one) | Sales, expenses and monthly totals | 3001 |

The authentication service signs a token; this one verifies it with the same `JWT_SECRET` and takes the owner of each record from it.

**To run the three parts together, follow the [frontend README](https://github.com/Lisandro1313/frontend-finanzas#run-everything).**

## Run only this service

You need Node.js 20 or newer and a PostgreSQL database. Run the authentication service first: it creates the `usuarios` table and gives you a token.

```bash
npm install
cp .env.example .env    # JWT_SECRET must match the authentication service
npm run migrate
npm run dev
```

## Endpoints

Everything except `/` and `/health` needs `Authorization: Bearer <token>`.

| Method | Path | What it does |
|---|---|---|
| GET | `/ventas`, `/gastos` | List. Optional `?mes=2026-12` or `?periodo=dia\|semana\|mes\|año` |
| POST | `/ventas`, `/gastos` | Create |
| PUT | `/ventas/:id`, `/gastos/:id` | Replace |
| DELETE | `/ventas/:id`, `/gastos/:id` | Soft delete: the row is hidden, not erased |
| GET | `/dashboard/resumen?mes=2026-12` | Totals, balance and categories of a month |
| GET | `/dashboard/line-chart?mes=2026-12` | Totals per day |
| POST | `/import-json` | Up to 500 rows: `{ "tipo": "ventas", "datos": [...] }` |

```json
{ "fecha": "2026-12-31", "categoria": "Servicios", "monto": "1500.50", "descripcion": "Optional" }
```

Errors always look like `{ "error": "message" }`. There is a Postman collection in `postman_collection.json` and sample rows in `data/`.

## Design decisions

- **Each person only reaches their own data.** The owner is part of every query (`propios()` in `src/utils/filtros.js`). Someone else's record answers `404`, the same as one that does not exist.
- **Exact money.** `DECIMAL(10,2)` in the database, text in JSON, and integer cents for the only subtraction done in JavaScript. `0.1 + 0.2` is rejected instead of rounded.
- **Dates without time.** A `DATE` column, so a movement never changes day because of the time zone.
- **One controller for two tables.** Sales and expenses behave the same, so `src/controllers/movimientosController.js` builds both.
- **Imports are all or nothing.** One invalid row rejects the whole file.

Also: Zod validation, 600 requests per person every 15 minutes, Helmet headers, CORS limited to `CORS_ORIGIN`, and generic messages for internal errors.

**Known limits:** lists are not paginated, and the request counter lives in memory.

## Migrations

```bash
npm run migrate         # applies what is pending; also runs on npm start
npm run migrate:undo    # reverts the last one
```

## Tests

They run against a real PostgreSQL database of their own, never a mock:

```bash
docker run --rm -d --name finanzas-test -p 5433:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=finanzas_test postgres:16-alpine
export DB_PORT=5433 DB_NAME=finanzas_test
npm run migrate
npm test
docker stop finanzas-test
```
