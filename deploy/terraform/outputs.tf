output "static_ip" {
  description = "The VM's static external IP."
  value       = google_compute_address.vm.address
}

output "dns_records" {
  description = "The two A records to create at your DNS provider."
  value = [
    "${var.domain}. A ${google_compute_address.vm.address}",
    "control.${var.domain}. A ${google_compute_address.vm.address}",
  ]
}

# Keys are exactly the repository variable names the deploy workflow (2.4.3) reads.
output "github_variables" {
  description = "Repository variables for GitHub Actions. Set them with the gh commands in deploy/README.md."
  value = {
    GCP_PROJECT_ID             = var.project_id
    GCP_REGION                 = var.region
    GCP_ZONE                   = var.zone
    GCP_WIF_PROVIDER           = google_iam_workload_identity_pool_provider.github.name
    GCP_DEPLOY_SERVICE_ACCOUNT = google_service_account.deploy.email
    GCP_ARTIFACT_REPOSITORY    = local.image_repo
    GCE_INSTANCE               = google_compute_instance.vm.name
    APP_DOMAIN                 = var.domain
  }
}
