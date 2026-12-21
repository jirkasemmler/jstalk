# --- Service accounts -------------------------------------------------------

resource "google_service_account" "vm" {
  account_id   = "jstalk-vm"
  display_name = "jstalk VM"

  depends_on = [google_project_service.services]
}

resource "google_service_account" "deploy" {
  account_id   = "jstalk-deploy"
  display_name = "jstalk GitHub deploy"

  depends_on = [google_project_service.services]
}

# --- Custom roles (see ADR for the deploy-by-metadata trade-off) -------------

# gcloud compute instances add-metadata waits for its zone operation.
resource "google_project_iam_custom_role" "zone_operations" {
  # The suffix keeps `destroy` then `apply` working: deleted role ids stay reserved for weeks.
  role_id     = "jstalk_zone_operations_get_${random_id.pool_suffix.hex}"
  title       = "jstalk: read zone operations"
  description = "Lets the deploy account wait for the operation that sets instance metadata."
  permissions = ["compute.zoneOperations.get"]

  depends_on = [google_project_service.services]
}

resource "google_project_iam_custom_role" "instance_deploy" {
  role_id     = "jstalk_instance_deploy_${random_id.pool_suffix.hex}"
  title       = "jstalk: deploy to the VM"
  description = "Set app-version metadata on the jstalk instance and read its guest attributes."
  permissions = [
    "compute.instances.get",
    "compute.instances.setMetadata",
    "compute.instances.getGuestAttributes",
  ]

  depends_on = [google_project_service.services]
}

# --- Project level: exactly three bindings ----------------------------------

resource "google_project_iam_member" "project" {
  for_each = {
    vm_log_writer     = { role = "roles/logging.logWriter", member = "serviceAccount:${google_service_account.vm.email}" }
    vm_metric_writer  = { role = "roles/monitoring.metricWriter", member = "serviceAccount:${google_service_account.vm.email}" }
    deploy_operations = { role = google_project_iam_custom_role.zone_operations.id, member = "serviceAccount:${google_service_account.deploy.email}" }
  }

  project = var.project_id
  role    = each.value.role
  member  = each.value.member
}

# --- Repository level -------------------------------------------------------

resource "google_artifact_registry_repository_iam_member" "repository" {
  for_each = {
    vm_reader     = { role = "roles/artifactregistry.reader", member = "serviceAccount:${google_service_account.vm.email}" }
    deploy_writer = { role = "roles/artifactregistry.writer", member = "serviceAccount:${google_service_account.deploy.email}" }
  }

  project    = var.project_id
  location   = google_artifact_registry_repository.jstalk.location
  repository = google_artifact_registry_repository.jstalk.name
  role       = each.value.role
  member     = each.value.member
}

# --- Instance level ---------------------------------------------------------

resource "google_compute_instance_iam_member" "deploy" {
  project       = var.project_id
  zone          = google_compute_instance.vm.zone
  instance_name = google_compute_instance.vm.name
  role          = google_project_iam_custom_role.instance_deploy.id
  member        = "serviceAccount:${google_service_account.deploy.email}"

  # The binding is lost when the instance is replaced: re-create it with the new one.
  lifecycle {
    replace_triggered_by = [google_compute_instance.vm.id]
  }
}

# --- Service account level --------------------------------------------------

# Needed to set metadata on an instance that runs as a service account.
resource "google_service_account_iam_member" "deploy_acts_as_vm" {
  service_account_id = google_service_account.vm.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${google_service_account.deploy.email}"
}

# Only this repository's main branch can get a token (see wif.tf), and only
# through this binding.
resource "google_service_account_iam_member" "github_impersonates_deploy" {
  service_account_id = google_service_account.deploy.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/${var.github_repository}"
}
