# 0006 · Compute Engine VM instead of Cloud Run

Status: accepted · Date: 2026-12-20

## Context

The app is handed over as a running demo on GCP. It stores its data in a SQLite file, which needs a persistent local disk and working file locks.

## Decision

Host both apps on one small Compute Engine VM with Docker Compose: the operator app, the control center and a Caddy container for HTTPS. A persistent disk holds the SQLite file, the VM has a static external IP, and Terraform in `deploy/terraform/` describes the environment. GitHub Actions push images to Artifact Registry and redeploy the VM on merge to `main`, signing in with Workload Identity Federation.

## Alternatives considered

- **Cloud Run.** Its own disk is temporary, so the SQLite file would be lost when an instance restarts, and Cloud Storage volume mounts don't give SQLite the file locking it needs. ([ephemeral disk](https://docs.cloud.google.com/run/docs/configuring/services/ephemeral-disk), [Cloud Storage mounts](https://docs.cloud.google.com/run/docs/configuring/services/cloud-storage-volume-mounts))
- **Cloud Run with Cloud SQL.** Works, but replaces SQLite with Postgres and costs more for a demo.

## Consequences

- The VM runs all the time, a few dollars a month.
- One VM is one point of failure. Fine for a demo.
- We own OS-level concerns (Docker install, disk mount) through the startup script.
- Running `terraform apply` is a separate step approved by the owner; the build only writes the Terraform.
