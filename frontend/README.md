# Popubec Front End (React + Vite + Tailwind)

Pop-up event platform for Cebu City: visitors browse events and tenants, tenants apply for tents,
organizers review applications. All 5 epics of the Trello board are done, and the app talks to the
Spring Boot API in `../backend`.

## Run

The backend must be running first (see `../backend/README.md`), otherwise the app shows a
"Can't reach the server" screen.

```bash
npm install
npm run dev        # http://localhost:5173, /api is proxied to http://localhost:8080
```

| Script                 | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                     |
| `npm run build`        | Production build into `dist/`                 |
| `npm run lint`         | ESLint                                        |
| `npm run format`       | Prettier (write)                              |
| `npm run format:check` | Prettier (check only, used before committing) |
| `npm test`             | Unit tests for the business rules (`src/lib`) |

## Demo accounts

| Role   | Email             | Password  |
| ------ | ----------------- | --------- |
| Admin  | admin@popubec.ph  | admin123  |
| Tenant | tenant@popubec.ph | tenant123 |
| User   | user@popubec.ph   | user123   |

Data lives in MySQL behind the API. Admin > Dashboard > **Reset demo data** restores the seed data.
Your login token is kept in `localStorage` (`popubec-token`).

## Project layout

```
src/
  components/   Layout, ui kit, TentMap, Rating, PageHeader, TenantGate, ProtectedRoute
  context/      AuthContext (login, token) and AppContext (loads data from the API, runs actions)
  lib/          api.js (fetch client) and pure helpers with unit tests: tents, applications, events, ratings, format
  pages/        Public and tenant pages; pages/admin for organizer pages
```

## How tent availability works

Tents are not stored. They are derived from each event's `totalTents` and its applications
(`src/lib/tents.js`), so the numbers cannot drift apart:

- **available tents = total tents - tents held by Approved or Confirmed applications**
- A Pending application only records a tent preference. It does not hold a tent.
- Approving needs a free tent. Rejecting, cancelling or deleting releases it.
- An event cannot be shrunk below its highest reserved tent.

Application status flow: `Pending -> Approved -> Confirmed`, with `Rejected` and `Cancelled`
as dead ends (`src/lib/applications.js`). The server enforces the same rules (`backend/.../rules`).

## Trello coverage

| Epic        | Cards                                                                            | Where                                                       |
| ----------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| 1 Setup     | 1.1 to 1.4                                                                       | `vite.config.js`, `src/App.jsx`, backend `DemoDataSeeder`   |
| 2 Shared UI | 2.1 to 2.5                                                                       | `src/components`, `src/context`                             |
| 3 Public    | 3.1 Home, 3.2 About, 3.3 Event, 3.4 TentMap, 3.5 Tenant profile                  | `Home`, `About`, `Event`, `TentMap`, `TenantProfile`        |
| 4 Tenant    | 4.1 Apply, 4.2 Status, 4.3 Edit profile, 4.4 Reservations                        | `Apply`, `ApplicationStatus`, `EditProfile`, `Reservations` |
| 5 Admin     | 5.1 Dashboard, 5.2 Events, 5.3 Applications, 5.4 Availability logic, 5.5 Tenants | `pages/admin/*`, `src/lib/tents.js`                         |

Also added: shopper ratings for events and tenants (role `User`), cancel and confirm actions for
tenants, and activate/deactivate for tenants.

Quality of life: buttons disable while a request runs (`hooks/useBusy`), toasts and in-app confirm
dialogs (`context/FeedbackContext`), searchable and sortable admin tables, a pending-review badge for
admins, tent-to-application shortcuts on the event page, a progress timeline on My applications, and
CSV export of applications.
