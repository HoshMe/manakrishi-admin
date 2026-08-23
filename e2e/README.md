# ManaKrishi Admin E2E

The suite exercises the Next.js admin panel against the ManaKrishi Django API. It requires a running backend and a superuser account because `/api/auth/admin-login/` only permits superusers.

Run the backend from its directory first:

```bash
docker compose -f docker-compose.dev.yml up -d --build
docker compose -f docker-compose.dev.yml exec web python manage.py migrate
```

Create a local-only superuser if one does not exist. Its `role` must be `admin` or `manager` for the admin API mutations to succeed.

Then run the read-only suite from `manakrishi-admin`:

```bash
E2E_ADMIN_PHONE=9876543210 E2E_ADMIN_PASSWORD='your-password' npm run e2e
```

To exercise the full booking lifecycle, explicitly opt into backend writes:

```bash
E2E_ADMIN_PHONE=9876543210 E2E_ADMIN_PASSWORD='your-password' E2E_ALLOW_MUTATIONS=true npm run e2e
```

The mutating test creates a uniquely tagged farmer and booking (`Playwright E2E <timestamp>`), then advances the booking to `completed`. Do not enable it against production data. KYC, training approval, user-role changes, partner district edits, commission saves, and pricing saves are intentionally read-only because those actions alter existing records and cannot be safely restored by the API.
