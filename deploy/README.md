# Deploying the hosted demo

This manual takes you from an empty GCP project to a running demo, through redeploys and teardown. The environment is described in `deploy/terraform/`: one Compute Engine VM with Docker Compose (the operator app, the control center and Caddy for HTTPS), a persistent data disk, a static IP, an Artifact Registry repository, and Workload Identity Federation so GitHub Actions can deploy without a stored key. Why a VM: [ADR 0006](../docs/adr/0006-compute-engine-vm.md). How deploys work: [ADR 0013](../docs/adr/0013-deploy-by-instance-metadata.md).

Things to know before you start:

- **The VM runs all the time** and costs money while it exists. The defaults (`e2-small`, balanced disks, Frankfurt) cost about 19 USD a month before tax at the list prices of December 2026. For a cheaper setup, see "Free tier" below. Stopping the VM saves little: the disks stay billed, and so does a static IP that no running VM uses.
- **The Terraform state holds secrets**: the generated `BETTER_AUTH_SECRET` and control center API key. Anyone who can read the state, or read the VM instance in GCP, sees them. Keep the state private (see "State" below).
- **Deleting the data disk re-seeds the demo.** The SQLite file and Caddy's certificates live on it.

## Prerequisites

- `gcloud`, signed in (`gcloud auth login` and `gcloud auth application-default login`).
- Terraform **1.7 or newer** (the offline tests use mock providers).
- A GCP project with billing enabled, and rights to create IAM, Compute Engine and Artifact Registry resources in it (project Owner is the simple choice).
- The `gh` CLI, signed in with admin rights on the repository, and `jq`.
- A domain you control. You will create two DNS records.

## 1. Terraform: init, plan, apply

```
cd deploy/terraform
cp terraform.tfvars.example terraform.tfvars
```

Fill in `terraform.tfvars`. The numeric repository id comes from `gh api repos/OWNER/NAME --jq .id`. Optional variables (`region`, `zone`, `machine_type`, `data_disk_size_gb`, `disk_type`, `app_time_zone`, `allow_iap_ssh`) are listed in `variables.tf`.

```
gcloud config set project YOUR_PROJECT_ID
terraform init
terraform plan
terraform apply
```

Read the plan before you apply. `apply` enables the project services, creates everything below and starts the VM. The first boot installs Docker and prepares the disk, but starts no app yet: nothing is deployed until step 4.

### Free tier

Google's free tier covers one `e2-micro` VM and 30 GB of standard disk in `us-west1`, `us-central1` or `us-east1`, with 1 GB of outgoing traffic a month ([current limits](https://docs.cloud.google.com/free/docs/free-cloud-features)). The two disks are 30 GB together with the defaults. In `terraform.tfvars`:

```
region       = "us-east1"
zone         = "us-east1-b"
machine_type = "e2-micro"
disk_type    = "pd-standard"
```

The trade-offs are 1 GB of memory, a slower disk and a longer round trip from Europe. Changing the region, zone or disk type later replaces the disks and loses the data.

### Offline tests

`terraform test` also loads `terraform.tfvars`, so its checks of the default values fail when you have set other ones. Run the tests in a checkout without that file.

### State

State is local by default (`terraform.tfstate`, git-ignored). To keep it in a bucket you own instead, create the bucket, uncomment the `backend "gcs"` block in `versions.tf`, and run `terraform init -migrate-state`. Either way, treat the state as secret.

## 2. DNS

Create two A records at your DNS provider, both pointing to the static IP:

```
terraform output dns_records
```

| Name             | Type | Value       |
| ---------------- | ---- | ----------- |
| `DOMAIN`         | A    | `static_ip` |
| `control.DOMAIN` | A    | `static_ip` |

Caddy gets its certificates on its own once the names resolve and ports 80 and 443 are reachable. Check with `dig +short DOMAIN`. If the domain has a wildcard record, both names resolve before you create the records, so check that the answer is the static IP and not just that there is one.

## 3. GitHub settings

Set the eight repository variables the deploy workflow reads, from the Terraform output:

```
cd deploy/terraform
terraform output -json github_variables \
  | jq -r 'to_entries[] | "gh variable set \(.key) --body \(.value|@sh) --repo OWNER/NAME"'
```

That prints one `gh variable set` command per variable (`GCP_PROJECT_ID`, `GCP_REGION`, `GCP_ZONE`, `GCP_WIF_PROVIDER`, `GCP_DEPLOY_SERVICE_ACCOUNT`, `GCP_ARTIFACT_REPOSITORY`, `GCE_INSTANCE`, `APP_DOMAIN`). Review them, replace `OWNER/NAME`, and run them. None of them is secret, and no secret or service account key is stored in GitHub.

**Branch protection on `main`.** Pull requests must pass CI before they merge. GitHub offers this for public repositories, or for private ones on a paid plan; on a free private repository the command below answers `403`. Turn it on before the first deploy: the deploy workflow runs on every push to `main` and does not run the checks itself, so this rule is what keeps a failing change from going live. In the repository settings (Settings, Branches, Add rule for `main`), turn on "Require status checks to pass before merging" and "Require branches to be up to date before merging", and select the check **`CI result`**. Or with the CLI:

```
gh api -X PUT repos/OWNER/NAME/branches/main/protection --input - <<'JSON'
{
  "required_status_checks": { "strict": true, "contexts": ["CI result"] },
  "enforce_admins": false,
  "required_pull_request_reviews": null,
  "restrictions": null
}
JSON
```

Only the `main` branch of this repository can sign in to GCP; pull request workflows never do.

## 4. First start

1. Run the deploy workflow by hand: `gh workflow run deploy.yml --ref main` (or Actions, "Deploy", Run workflow). It pushes the images, sets the `app-version` metadata and waits for the VM to report `ok`.
2. Wait for the certificates. The first HTTPS request can take a minute while Caddy asks for them. If it fails, see "Troubleshooting".
3. Open `https://DOMAIN` and sign in with a seeded account:
   - Eva Nováková, `eva@jstalk.test` / `eva-demo-2026`
   - Tomáš Svoboda, `tomas@jstalk.test` / `tomas-demo-2026`
4. Open `https://control.DOMAIN` to simulate calls.

## Redeploy and rollback

**Redeploy.** Merge to `main`, or run the deploy workflow by hand. It builds and pushes both images tagged with the commit SHA, then sets the instance metadata `app-version` to that SHA. An agent on the VM sees the change within about ten seconds, pulls the images and runs `docker compose up -d --wait`, then reports the result. The data disk is untouched and migrations run on start.

**Rollback.** Set `app-version` to an older commit SHA (its images must still be in the registry: the registry deletes versions older than 30 days, except the 10 most recent of each image):

```
gcloud compute instances add-metadata INSTANCE --zone ZONE --metadata app-version=OLDER_FULL_SHA
```

Then read the result:

```
gcloud compute instances get-guest-attributes INSTANCE --zone ZONE --query-path=jstalk/status
```

The value starts with the SHA it is about: `<sha> ok` or `<sha> failed: <reason>`. If a deploy fails, the agent restores the images of the last good SHA by itself and reports the failure. A failed SHA is not retried in a loop. To retry the same SHA, delete `/var/lib/jstalk/last-handled` on the VM (the agent picks it up on its next poll), or deploy another SHA first and then this one again.

**Re-running the deploy workflow for the same commit does nothing on the VM.** The agent records every SHA it has handled in `/var/lib/jstalk/last-handled`, successful or not, and acts only when `app-version` changes. The workflow still builds, pushes and sets the metadata, but the VM keeps running what it has. Its wait step then passes or fails at once from the existing `jstalk/status` value for that SHA, so a green re-run is not a fresh deploy. To force a redeploy, push a new commit, or delete `/var/lib/jstalk/last-handled` on the VM and let the agent pick the SHA up on its next poll.

**If Terraform replaces the VM** (for example after a machine type or image change that cannot be done in place), the `app-version` metadata is lost and nothing starts until you run the deploy workflow again. The data disk survives and the new VM mounts it. The deploy account's binding on the instance is re-created with it (`replace_triggered_by`), so `terraform apply` must finish before you deploy.

**Image builds.** The deploy workflow pushes with `provenance: false`, so each tag is a plain image manifest and the cleanup policy counts versions correctly.

**Changes to `docker-compose.yml` or `docker/Caddyfile`** reach the VM only through Terraform, because they are copied into instance metadata. Run `terraform apply`, then on the VM:

```
sudo google_metadata_script_runner startup   # rewrites the files (or reboot the VM)
sudo docker compose -p jstalk --project-directory /opt/jstalk -f /opt/jstalk/docker-compose.yml up -d
sudo docker compose -p jstalk --project-directory /opt/jstalk -f /opt/jstalk/docker-compose.yml restart caddy
```

## Troubleshooting

Connect through IAP (port 22 is open only to Google's IAP range, and only when `allow_iap_ssh` is true):

```
gcloud compute ssh INSTANCE --zone ZONE --tunnel-through-iap
```

On the VM:

```
sudo journalctl -u jstalk-deploy-agent -n 100 --no-pager     # the deploy agent
sudo journalctl -u google-startup-scripts -n 100 --no-pager  # the boot script
alias jc='sudo docker compose -p jstalk --project-directory /opt/jstalk -f /opt/jstalk/docker-compose.yml'
jc ps
jc logs --tail 100 web
jc logs --tail 100 caddy
cat /var/lib/jstalk/last-deployed /var/lib/jstalk/last-handled
```

From your machine, read what the agent last reported with the `get-guest-attributes` command above.

Common causes: DNS records missing or not yet propagated (Caddy cannot get a certificate), ports 80 and 443 blocked by a network you are testing from, or an image pull error because the SHA was never pushed.

The VM always runs the base `docker-compose.yml` alone, never `docker-compose.override.yml` (which holds local development secrets).

## Reset the demo data

To start from the seed again:

```
gcloud compute ssh INSTANCE --zone ZONE --tunnel-through-iap
sudo rm /mnt/disks/data/jstalk/app.db*
sudo docker compose -p jstalk --project-directory /opt/jstalk -f /opt/jstalk/docker-compose.yml restart web
```

The web container migrates and seeds an empty database on start. Caddy's certificates are kept. Deleting the whole data disk does the same and also drops the certificates.

## Teardown

```
cd deploy/terraform
terraform destroy
```

This removes everything Terraform created, **including the data disk and the images in the repository**. Remove the DNS records and the GitHub repository variables yourself. Because a deleted Workload Identity pool's id stays reserved for 30 days, the pool's id has a random suffix (`jstalk-gh-xxxxxxxx`), and the two custom IAM roles carry the same suffix, so you can apply again straight after a destroy.

## What Terraform creates

| Resource                        | Notes                                                                               |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| Project services                | compute, artifactregistry, IAM, STS and the APIs they need; left enabled on destroy |
| Artifact Registry `jstalk`      | Docker images; deletes versions older than 30 days, keeps the 10 most recent        |
| VPC and subnet `jstalk`         | Dedicated, so no default firewall rule applies                                      |
| Firewall                        | TCP 80 and 443 from anywhere; TCP 22 from IAP only (optional)                       |
| Static IP, data disk, VM        | `e2-small` by default, Debian 12, disk mounted at `/mnt/disks/data`                 |
| Service account `jstalk-vm`     | Pulls images, writes logs and metrics                                               |
| Service account `jstalk-deploy` | Used by GitHub Actions; may only push images and set metadata on this one VM        |
| Workload Identity Federation    | Trusts only this repository's `main` branch                                         |
