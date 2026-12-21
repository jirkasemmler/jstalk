# Running with Docker

`docker compose up` runs the whole stack locally: the operator app, the control center and a Caddy proxy. It needs no `.env` and no certificates.

```
docker compose up -d --wait
```

The first run builds the images. Then:

| What | URL |
| --- | --- |
| Operator app | <http://localhost> |
| API docs | <http://localhost/api/docs> |
| Control center | <http://control.localhost> |

Chrome, Firefox and curl resolve `*.localhost` to your machine. Safari may not: add `127.0.0.1 control.localhost` to `/etc/hosts`. Port 80 must be free.

## Demo accounts

The first start loads the seed (contract section 2.7):

- Eva Nováková, `eva@jstalk.test` / `eva-demo-2026`
- Tomáš Svoboda, `tomas@jstalk.test` / `tomas-demo-2026`

## Data

The database lives in the named volume `jstalk-data`, and Caddy's state in `caddy-data`. `docker compose restart`, `down` and `up` keep both.

To reset the demo (fresh seed, waits start over), delete the volumes and start again:

```
docker compose down -v
docker compose up -d --wait
```

## Configuration

`docker-compose.yml` is the base file (images only, used on the VM). `docker-compose.override.yml` is loaded automatically and adds the local build and non-production secrets. Variables:

| Variable | Default | Used for |
| --- | --- | --- |
| `DOMAIN` | `localhost` | Caddy site addresses and the app origins |
| `PUBLIC_SCHEME` | `http` | `http` locally, `https` on the VM |
| `BETTER_AUTH_SECRET` | local value (override) | web; empty in the base file, so the app refuses to start |
| `CONTROL_CENTER_API_KEY` | `dev-control-center-key` (override) | web and the control center |
| `APP_TIME_ZONE` | `Europe/Prague` | web |
| `WEB_IMAGE`, `CONTROL_CENTER_IMAGE` | `jstalk-web:local`, `jstalk-control-center:local` | image tags |
| `DATA_DIR`, `CADDY_DATA_DIR` | named volumes | host paths for the data on the VM |

The control center reads its API URL and key when the container starts (`/config.js`), so one image runs everywhere. The key may only contain letters, digits and `._~-`.

## Smoke test

`bash docker/smoke.sh` starts the stack and checks it end to end, including restarts. **It deletes the compose project's data volumes.** On exit, pass or fail, it runs `docker compose down -v`, so run it only when you do not need the data of a local stack (a fresh start re-seeds the demo data).
