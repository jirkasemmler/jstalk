# App architecture

JSTalk runs on one Google Cloud server as three containers. Everything that must survive a restart is on one data disk, mainly in a single SQLite file.

## How it fits together

```mermaid
flowchart TB
  operator["<b>Operator browser</b><br/>Work list, customers and case actions"]
  demo["<b>Control center browser</b><br/>Loads the page, then sends calls to the web API"]

  subgraph vm["Google Cloud VM with Docker Compose"]
    caddy["<b>caddy</b><br/>Reverse proxy and HTTPS<br/>Only container with public ports (80 and 443)"]
    web["<b>web</b><br/>Next.js: operator app and REST API<br/>Runs database migrations on start<br/>Only container that uses the database"]
    cc["<b>control-center</b><br/>Static page, simulates calls<br/>API address set on start<br/>Stores no data"]
    subgraph disk["Persistent data disk: /mnt/disks/data"]
      db[("<b>jstalk/app.db</b><br/>SQLite: accounts, calls and cases")]
      certs[("<b>caddy/</b><br/>HTTPS certificates")]
    end
    agent["<b>Deploy agent</b> (system service, not a container)<br/>Checks for a new version every 10 seconds,<br/>pulls its images and updates the containers"]
  end

  actions["<b>GitHub Actions</b><br/>A merge to main builds two images"]
  registry["<b>Artifact Registry</b><br/>Both images, tagged by commit"]

  operator -->|jstalk.jirisemmler.eu| caddy
  demo -->|control.jstalk.jirisemmler.eu| caddy
  caddy --> web
  caddy --> cc
  caddy --> certs
  web --> db
  actions -->|pushes images| registry
  actions -->|sets the version| agent
  registry -->|images pulled| agent

  style db stroke:#2a78d6,stroke-width:3px
```

The containers can be replaced at any time; the highlighted database file cannot. This design allows one server and one `web` container, because SQLite is a local file.

The containers, their images and ports are described in the [main README](../README.md#containers).

## Where the data is

All business data is in one SQLite file, `app.db`. On the server it sits on a separate persistent disk, so it survives redeploys, reboots and a replaced server.

| Data | On the server | Locally with Docker | Locally with `npm run dev` |
| --- | --- | --- | --- |
| Database | `/mnt/disks/data/jstalk/app.db` | Volume `jstalk-data` | `apps/web/data/app.db` |
| HTTPS certificates | `/mnt/disks/data/caddy` | Volume `caddy-data` | Not used |
| Settings and secrets | `/opt/jstalk/.env`, rewritten from the server metadata on every boot | `docker-compose.override.yml` | Defaults in the code, or `.env` |
| Deployed version | `/var/lib/jstalk/last-deployed` | Not used | Not used |

SQLite runs in WAL mode, so recent writes can sit in `app.db-wal` next to the main file. Copying `app.db` alone from a running app can lose them.

The database has three groups of tables:

- **Operators:** `user`, `account` (password hashes), `session` and `verification`, managed by Better Auth.
- **Business data:** `customers`, `cases`, `calls` and `case_events`.
- **Technical:** `sequence` (the ordering counter) and `__drizzle_migrations` (which migrations have run).

The production secrets are also in the Terraform state and in the server metadata. Keep the state file private: losing it means Terraform no longer knows which resources it manages.
