# Carsgoo Frontend

A luxury car rental site for eight Indian cities. Customers browse and book chauffeur-driven cars, and staff manage the fleet and bookings from the same app.

**[Live site](https://carsgoo-frontend.vercel.app)** · **[Backend repository](https://github.com/TanishSen/Carsgoo-Backend)**

![A car page with its photos, prices for each package and a Book Now button](docs/car.jpg)

## What it does

**For customers**
- Browse the fleet by city, with local, outstation and airport prices
- Request a booking in three steps and see exactly what makes up the total
- Track and cancel bookings from their own account

**For staff**
- Add, edit and remove cars, with photos and prices for each city
- Import cars from a CSV file, checked row by row before anything is saved
- Confirm bookings and move them through to completion

**For admins**
- See booking totals by day, month or year, and export them as a CSV

Nothing is charged online. A booking is a request that staff confirm, and customers pay at pickup.

## Built with

React 18, TypeScript, Vite, Tailwind CSS and shadcn/ui. The [backend](https://github.com/TanishSen/Carsgoo-Backend) is NestJS, Prisma and PostgreSQL.

## Run it

Needs Node.js 22 or newer. Start the [backend](https://github.com/TanishSen/Carsgoo-Backend#run-it) first, then:

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:8080. The app calls the API at `http://localhost:3000` unless `VITE_API_URL` says otherwise. The backend's README lists demo accounts for each role.

## How it's organised

| Path | What it holds |
| --- | --- |
| `src/lib/api.ts` | Every API call, the login token and error messages |
| `src/contexts/AuthContext.tsx` | Who is logged in |
| `src/components/RequireRole.tsx` | Keeps people out of pages their role can't use |
| `src/lib/csvParser.ts` | Reads and checks fleet spreadsheets |
| `src/pages/` | One file for each page. Dashboards load only when opened |

The page guards are a convenience. The API checks the role on every request.

## Checks

```bash
npm run lint && npm run typecheck && npm test
```

CI runs these and a production build on every pull request. Vercel deploys `main`.
