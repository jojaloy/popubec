# Popubec Back End (Spring Boot + MySQL)

REST API for the Popubec React app. Layers: `controller` -> `service` -> `repository` -> `entity`.

## Run

Needs JDK 17+, Maven, and MySQL (XAMPP or Workbench) running on port 3306.

```bash
cd backend
mvn spring-boot:run        # http://localhost:8080
mvn test                   # rule tests (no database needed)
```

The database `popubec_db` and its tables are created on first start. An empty database is filled
with the demo data (see below).

| Setting          | Environment variable | Default                              |
| ---------------- | -------------------- | ------------------------------------ |
| Database URL     | `DB_URL`             | `jdbc:mysql://localhost:3306/popubec_db` |
| Database user    | `DB_USERNAME`        | `root`                               |
| Database password| `DB_PASSWORD`        | empty                                |
| Allowed origins  | `CORS_ORIGINS`       | `http://localhost:5173`              |
| Seed demo data   | `SEED_DEMO_DATA`     | `true`                               |

## Demo accounts

| Role   | Email             | Password  |
| ------ | ----------------- | --------- |
| Admin  | admin@popubec.ph  | admin123  |
| Tenant | tenant@popubec.ph | tenant123 |
| User   | user@popubec.ph   | user123   |

## API

Send the token from login as `Authorization: Bearer <token>`. Errors look like
`{ "error": "message", "errors": { "field": "message" } }`.

| Method | Path                            | Who               |
| ------ | ------------------------------- | ----------------- |
| POST   | `/api/auth/register`, `/login`  | anyone            |
| GET    | `/api/auth/me`                  | signed in         |
| PUT    | `/api/auth/me`                  | signed in (name, profile picture) |
| POST   | `/api/auth/logout`              | signed in         |
| GET    | `/api/events`, `/{id}`, `/{id}/tents` | anyone (drafts: Admin only) |
| POST / PUT / DELETE | `/api/events`, `/api/events/{id}` | Admin |
| GET    | `/api/tenants`                  | anyone (inactive: Admin and owner) |
| PUT    | `/api/tenants/me`               | Tenant            |
| PATCH  | `/api/tenants/{id}/active`      | Admin             |
| GET    | `/api/products`                 | anyone            |
| POST / PUT / DELETE | `/api/products`, `/{id}` | Tenant (own products) |
| GET    | `/api/applications`             | Admin: all. Tenant: own + taken tents. Others: taken tents |
| POST   | `/api/applications`             | Tenant            |
| PATCH  | `/api/applications/{id}/status` | Admin (approve, reject, cancel), Tenant (confirm, cancel own) |
| GET    | `/api/ratings`                  | anyone            |
| PUT    | `/api/ratings`                  | User              |
| POST   | `/api/admin/reset-demo`         | Admin             |

## Pictures

Users, tenants, products and events have an optional picture, stored as a small `data:image/...;base64,...`
string in a `LONGTEXT` column (`rules/ImageRules` checks the type and a size limit of about 500 KB).
The React app shrinks each picture before upload. `ddl-auto=update` adds the new columns on the next start.

## Rules

- Tents are not stored. Available tents = total tents - tents held by Approved or Confirmed
  applications (`rules/TentRules`).
- Status flow: `Pending -> Approved -> Confirmed`; `Rejected` and `Cancelled` are dead ends
  (`rules/ApplicationRules`).
- Approving locks the event row, so two admins cannot give away the same tent.
- Sessions are kept in memory, so restarting the backend logs everyone out.
- Passwords are stored as BCrypt hashes.
