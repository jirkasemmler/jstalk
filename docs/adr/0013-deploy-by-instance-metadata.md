# 0013 · Deploy by instance metadata and an on-VM agent, not SSH

Status: accepted · Date: 2026-12-21

## Context

GitHub Actions must deploy a new image tag to the single Compute Engine VM ([ADR 0006](0006-compute-engine-vm.md)) on every merge to `main`, without a stored key. The usual route is SSH from the runner, which needs port 22 open to GitHub's address ranges, an SSH key or OS Login rights, and a deploy identity that can log in to the VM.

## Decision

The workflow never connects to the VM. It pushes `web:<sha>` and `control-center:<sha>`, then sets the instance metadata `app-version=<sha>` with `gcloud compute instances add-metadata`. A small agent on the VM (a systemd service, `deploy-agent.sh`) polls that key every 10 seconds. For a new SHA it points `.env` at the images, runs `docker compose pull` and `up -d --wait`, and reports through the guest attribute `jstalk/status`: `<sha> ok` or `<sha> failed: <reason>`. The workflow reads that attribute and matches only its own SHA. On failure the agent restores the images of the last good SHA. Rollback is the same `add-metadata` call with an older SHA. Terraform does not manage `app-version` (`ignore_changes`).

The deploy service account is limited to: `artifactregistry.writer` on the repository; a custom role on the one instance with `compute.instances.get`, `setMetadata` and `getGuestAttributes`; `iam.serviceAccountUser` on the VM's service account only; and a project-level custom role with only `compute.zoneOperations.get`. No key is created. Only this repository's `main` branch can assume it, through Workload Identity Federation.

## Alternatives considered

- **SSH from GitHub** (`gcloud compute ssh`, or an SSH action). Needs port 22 open to the internet or IAP plus OS Login rights, and gives the deploy identity a shell. More exposure for the same result.
- **Cloud Build or Cloud Deploy.** More moving parts and cost than a one-VM demo needs.
- **The VM polls the registry for a `latest` tag.** No identity can set metadata, but deploys are implicit, there is no per-deploy status to wait for, and rollback means re-tagging.

## Consequences

- No inbound port is needed for deploys, and the workflow gets a definite success or failure for its SHA.
- **Trade-off we accept:** `setMetadata` on the instance also lets this identity change `startup-script`, which runs as root at the next boot, and `instances.get` lets it read the metadata, which includes the generated secrets. So the deploy identity is effectively root on the VM. This is accepted because only this repository's `main` branch can assume it, it can already push the images the VM runs (so it can run code there anyway), and it reaches nothing else in the project.
- The secrets (`BETTER_AUTH_SECRET`, the API key) live in instance metadata and in the Terraform state. The API key is public by design ([ADR 0005](0005-control-center-separate-app.md)).
- Changes to `docker-compose.yml` and `docker/Caddyfile` ride in metadata too, so they reach the VM only through `terraform apply`, then re-running the startup script on the VM (or rebooting it) to rewrite the files, and `docker compose up -d` there (steps in the deployment manual). Images change often, these files rarely.
- A failed SHA is recorded as handled and is not retried in a loop. On reboot the VM prefers the last deployed SHA over a failed `app-version`.
- The agent and the startup script cannot be tested without a real VM. They are shellchecked, and proven by the first `terraform apply` and deploy.
