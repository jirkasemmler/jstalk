locals {
  image_repo  = "${var.region}-docker.pkg.dev/${var.project_id}/jstalk"
  network_tag = "jstalk"
}

# --- Project services -------------------------------------------------------

resource "google_project_service" "services" {
  for_each = toset([
    "serviceusage.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "compute.googleapis.com",
    "artifactregistry.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "sts.googleapis.com",
  ])

  service            = each.value
  disable_on_destroy = false
}

# --- Artifact Registry ------------------------------------------------------

resource "google_artifact_registry_repository" "jstalk" {
  repository_id = "jstalk"
  location      = var.region
  format        = "DOCKER"
  description   = "jstalk images (web, control-center), tagged with the commit SHA"

  cleanup_policy_dry_run = false
  # KEEP policies only exempt versions from deletion, so a DELETE policy is needed too.
  cleanup_policies {
    id     = "delete-old"
    action = "DELETE"
    condition {
      tag_state  = "ANY"
      older_than = "2592000s"
    }
  }
  cleanup_policies {
    id     = "keep-recent"
    action = "KEEP"
    most_recent_versions {
      keep_count = 10
    }
  }

  depends_on = [google_project_service.services]
}

# --- Network ----------------------------------------------------------------

resource "google_compute_network" "jstalk" {
  name                    = "jstalk"
  auto_create_subnetworks = false

  depends_on = [google_project_service.services]
}

resource "google_compute_subnetwork" "jstalk" {
  name          = "jstalk"
  region        = var.region
  network       = google_compute_network.jstalk.id
  ip_cidr_range = "10.10.0.0/24"
}

resource "google_compute_address" "vm" {
  name         = "jstalk"
  region       = var.region
  address_type = "EXTERNAL"

  depends_on = [google_project_service.services]
}

# The VPC is dedicated, so no default firewall rule applies: these are the only ones.
locals {
  firewall_rules = merge(
    {
      public_web = {
        name          = "jstalk-allow-web"
        description   = "HTTP and HTTPS from anywhere (Caddy)"
        ports         = ["80", "443"]
        source_ranges = ["0.0.0.0/0"]
      }
    },
    var.allow_iap_ssh ? {
      iap_ssh = {
        name          = "jstalk-allow-iap-ssh"
        description   = "SSH from Google's IAP range only, for troubleshooting"
        ports         = ["22"]
        source_ranges = ["35.235.240.0/20"]
      }
    } : {}
  )
}

resource "google_compute_firewall" "rules" {
  for_each = local.firewall_rules

  name          = each.value.name
  description   = each.value.description
  network       = google_compute_network.jstalk.id
  direction     = "INGRESS"
  source_ranges = each.value.source_ranges
  target_tags   = [local.network_tag]

  allow {
    protocol = "tcp"
    ports    = each.value.ports
  }
}

# --- Secrets (letters and digits only: 2.4.1's entrypoint accepts them unescaped) ---

resource "random_password" "auth_secret" {
  length  = 48
  special = false
}

resource "random_password" "api_key" {
  length  = 32
  special = false
}

# --- Disk and VM ------------------------------------------------------------

resource "google_compute_disk" "data" {
  name = "jstalk-data"
  type = "pd-balanced"
  zone = var.zone
  size = var.data_disk_size_gb

  depends_on = [google_project_service.services]
}

resource "google_compute_instance" "vm" {
  name         = "jstalk"
  zone         = var.zone
  machine_type = var.machine_type
  tags         = [local.network_tag]

  allow_stopping_for_update = true

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
      size  = 20
      type  = "pd-balanced"
    }
  }

  attached_disk {
    source      = google_compute_disk.data.self_link
    device_name = "jstalk-data"
  }

  network_interface {
    subnetwork = google_compute_subnetwork.jstalk.id

    access_config {
      nat_ip = google_compute_address.vm.address
    }
  }

  service_account {
    email  = google_service_account.vm.email
    scopes = ["cloud-platform"] # IAM limits what the account can do
  }

  # `app-version` is not set here: the deploy workflow sets it to a commit SHA.
  metadata = {
    enable-guest-attributes = "TRUE"
    startup-script          = file("${path.module}/startup.sh")
    jstalk-deploy-agent     = file("${path.module}/deploy-agent.sh")
    jstalk-compose          = file("${path.module}/../../docker-compose.yml")
    jstalk-caddyfile        = file("${path.module}/../../docker/Caddyfile")
    jstalk-domain           = var.domain
    jstalk-time-zone        = var.app_time_zone
    jstalk-image-repo       = local.image_repo
    jstalk-auth-secret      = random_password.auth_secret.result
    jstalk-api-key          = random_password.api_key.result
  }

  lifecycle {
    ignore_changes = [metadata["app-version"]]
  }

  depends_on = [
    google_project_service.services,
    google_artifact_registry_repository_iam_member.repository,
  ]
}
