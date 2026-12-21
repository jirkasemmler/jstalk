# The suffix avoids the 30-day soft delete that blocks reusing a deleted pool's id (and the
# custom role ids in iam.tf) after destroy.
resource "random_id" "pool_suffix" {
  byte_length = 4
}

resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "jstalk-gh-${random_id.pool_suffix.hex}"
  display_name              = "jstalk GitHub"

  depends_on = [google_project_service.services]
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github"
  display_name                       = "GitHub Actions"

  attribute_mapping = {
    "google.subject"          = "assertion.sub"
    "attribute.repository"    = "assertion.repository"
    "attribute.repository_id" = "assertion.repository_id"
    "attribute.ref"           = "assertion.ref"
  }

  # Only this repository's main branch. The id stops a deleted and re-created
  # repository with the same name from getting a token.
  attribute_condition = "assertion.repository == \"${var.github_repository}\" && assertion.repository_id == \"${var.github_repository_id}\" && assertion.ref == \"refs/heads/main\""

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}
