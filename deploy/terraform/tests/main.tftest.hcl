# Offline checks: mocked providers, nothing touches GCP. Run with `terraform test`.

mock_provider "google" {}
mock_provider "random" {}

# Mocked computed values must look like the real ones where the provider validates them.
override_resource {
  target = google_service_account.vm
  values = {
    name  = "projects/my-gcp-project/serviceAccounts/jstalk-vm@my-gcp-project.iam.gserviceaccount.com"
    email = "jstalk-vm@my-gcp-project.iam.gserviceaccount.com"
  }
}

override_resource {
  target = google_service_account.deploy
  values = {
    name  = "projects/my-gcp-project/serviceAccounts/jstalk-deploy@my-gcp-project.iam.gserviceaccount.com"
    email = "jstalk-deploy@my-gcp-project.iam.gserviceaccount.com"
  }
}

override_resource {
  target = google_iam_workload_identity_pool.github
  values = {
    name = "projects/123456789012/locations/global/workloadIdentityPools/jstalk-gh-test"
  }
}

override_resource {
  target = google_iam_workload_identity_pool_provider.github
  values = {
    name = "projects/123456789012/locations/global/workloadIdentityPools/jstalk-gh-test/providers/github"
  }
}

variables {
  project_id           = "my-gcp-project"
  domain               = "jstalk.example.com"
  github_repository    = "my-owner/my-repo"
  github_repository_id = "123456789"
}

run "network" {
  command = apply

  assert {
    condition     = google_compute_network.jstalk.name == "jstalk" && google_compute_network.jstalk.auto_create_subnetworks == false
    error_message = "The VPC must be named jstalk and have no auto-created subnets."
  }

  assert {
    condition     = google_compute_subnetwork.jstalk.name == "jstalk" && google_compute_subnetwork.jstalk.ip_cidr_range == "10.10.0.0/24"
    error_message = "The subnet must be jstalk, 10.10.0.0/24."
  }

  assert {
    condition = (
      length(google_compute_instance.vm.network_interface) == 1 &&
      google_compute_instance.vm.network_interface[0].subnetwork == google_compute_subnetwork.jstalk.id
    )
    error_message = "The VM must have one network interface, on the jstalk subnet."
  }

  assert {
    condition     = alltrue([for rule in google_compute_firewall.rules : rule.network == google_compute_network.jstalk.id])
    error_message = "Every firewall rule must be on the jstalk network."
  }
}

run "registry_cleanup" {
  command = apply

  assert {
    condition = (
      length(google_artifact_registry_repository.jstalk.cleanup_policies) == 2 &&
      anytrue([for p in google_artifact_registry_repository.jstalk.cleanup_policies : p.action == "KEEP" && one([for v in p.most_recent_versions : v.keep_count]) == 10]) &&
      anytrue([for p in google_artifact_registry_repository.jstalk.cleanup_policies : p.action == "DELETE" && one([for c in p.condition : c.tag_state]) == "ANY"])
    )
    error_message = "The repository must delete old versions except the 10 most recent."
  }
}

run "firewall_with_iap_ssh" {
  command = apply

  assert {
    condition     = length(google_compute_firewall.rules) == 2
    error_message = "With allow_iap_ssh = true there must be exactly two rules."
  }

  assert {
    condition = (
      length(google_compute_firewall.rules["public_web"].allow) == 1 &&
      tolist(google_compute_firewall.rules["public_web"].allow)[0].protocol == "tcp" &&
      toset(tolist(google_compute_firewall.rules["public_web"].allow)[0].ports) == toset(["80", "443"]) &&
      toset(google_compute_firewall.rules["public_web"].source_ranges) == toset(["0.0.0.0/0"]) &&
      toset(google_compute_firewall.rules["public_web"].target_tags) == toset(["jstalk"])
    )
    error_message = "The public rule must allow only TCP 80 and 443 from 0.0.0.0/0 to the jstalk tag."
  }

  assert {
    condition = (
      length(google_compute_firewall.rules["iap_ssh"].allow) == 1 &&
      tolist(google_compute_firewall.rules["iap_ssh"].allow)[0].protocol == "tcp" &&
      toset(tolist(google_compute_firewall.rules["iap_ssh"].allow)[0].ports) == toset(["22"]) &&
      toset(google_compute_firewall.rules["iap_ssh"].source_ranges) == toset(["35.235.240.0/20"])
    )
    error_message = "The SSH rule must allow only TCP 22 from the IAP range."
  }
}

run "firewall_without_iap_ssh" {
  command = apply

  variables {
    allow_iap_ssh = false
  }

  assert {
    condition     = length(google_compute_firewall.rules) == 1 && contains(keys(google_compute_firewall.rules), "public_web")
    error_message = "With allow_iap_ssh = false only the public rule may exist."
  }
}

run "workload_identity_federation" {
  command = apply

  assert {
    condition = (
      strcontains(google_iam_workload_identity_pool_provider.github.attribute_condition, "assertion.repository == \"my-owner/my-repo\"") &&
      strcontains(google_iam_workload_identity_pool_provider.github.attribute_condition, "assertion.repository_id == \"123456789\"") &&
      strcontains(google_iam_workload_identity_pool_provider.github.attribute_condition, "assertion.ref == \"refs/heads/main\"")
    )
    error_message = "The attribute condition must pin repository, repository id and refs/heads/main."
  }

  assert {
    condition     = google_iam_workload_identity_pool_provider.github.oidc[0].issuer_uri == "https://token.actions.githubusercontent.com"
    error_message = "The provider must trust GitHub's OIDC issuer."
  }

  assert {
    condition = alltrue([
      for key in ["google.subject", "attribute.repository", "attribute.repository_id", "attribute.ref"] :
      contains(keys(google_iam_workload_identity_pool_provider.github.attribute_mapping), key)
    ])
    error_message = "The provider must map subject, repository, repository_id and ref."
  }
}

run "iam_project_level" {
  command = apply

  assert {
    condition     = length(google_project_iam_member.project) == 3
    error_message = "There must be exactly three project-level bindings."
  }

  assert {
    condition = (
      google_project_iam_member.project["vm_log_writer"].role == "roles/logging.logWriter" &&
      google_project_iam_member.project["vm_log_writer"].member == "serviceAccount:${google_service_account.vm.email}" &&
      google_project_iam_member.project["vm_metric_writer"].role == "roles/monitoring.metricWriter" &&
      google_project_iam_member.project["vm_metric_writer"].member == "serviceAccount:${google_service_account.vm.email}"
    )
    error_message = "The VM account gets logWriter and metricWriter at project level."
  }

  assert {
    condition = (
      google_project_iam_member.project["deploy_operations"].role == google_project_iam_custom_role.zone_operations.id &&
      google_project_iam_member.project["deploy_operations"].member == "serviceAccount:${google_service_account.deploy.email}"
    )
    error_message = "The deploy account gets only the operations custom role at project level."
  }

  assert {
    condition     = toset(google_project_iam_custom_role.zone_operations.permissions) == toset(["compute.zoneOperations.get"])
    error_message = "The operations role must have exactly compute.zoneOperations.get."
  }
}

run "iam_repository_level" {
  command = apply

  assert {
    condition     = length(google_artifact_registry_repository_iam_member.repository) == 2
    error_message = "There must be exactly two repository-level bindings."
  }

  assert {
    condition = (
      google_artifact_registry_repository_iam_member.repository["vm_reader"].role == "roles/artifactregistry.reader" &&
      google_artifact_registry_repository_iam_member.repository["vm_reader"].member == "serviceAccount:${google_service_account.vm.email}" &&
      google_artifact_registry_repository_iam_member.repository["deploy_writer"].role == "roles/artifactregistry.writer" &&
      google_artifact_registry_repository_iam_member.repository["deploy_writer"].member == "serviceAccount:${google_service_account.deploy.email}"
    )
    error_message = "The VM reads and the deploy account writes the repository."
  }
}

run "iam_instance_level" {
  command = apply

  assert {
    condition = (
      google_compute_instance_iam_member.deploy.role == google_project_iam_custom_role.instance_deploy.id &&
      google_compute_instance_iam_member.deploy.member == "serviceAccount:${google_service_account.deploy.email}" &&
      google_compute_instance_iam_member.deploy.instance_name == google_compute_instance.vm.name
    )
    error_message = "The deploy account gets the deploy custom role on the instance only."
  }

  assert {
    condition = toset(google_project_iam_custom_role.instance_deploy.permissions) == toset([
      "compute.instances.get",
      "compute.instances.setMetadata",
      "compute.instances.getGuestAttributes",
    ]) && length(google_project_iam_custom_role.instance_deploy.permissions) == 3
    error_message = "The instance role must have exactly the three permissions of rule 3."
  }
}

run "iam_service_account_level" {
  command = apply

  assert {
    condition = (
      google_service_account_iam_member.deploy_acts_as_vm.service_account_id == google_service_account.vm.name &&
      google_service_account_iam_member.deploy_acts_as_vm.role == "roles/iam.serviceAccountUser" &&
      google_service_account_iam_member.deploy_acts_as_vm.member == "serviceAccount:${google_service_account.deploy.email}"
    )
    error_message = "The deploy account must act as the VM account (serviceAccountUser on it only)."
  }

  assert {
    condition = (
      google_service_account_iam_member.github_impersonates_deploy.service_account_id == google_service_account.deploy.name &&
      google_service_account_iam_member.github_impersonates_deploy.role == "roles/iam.workloadIdentityUser" &&
      google_service_account_iam_member.github_impersonates_deploy.member == "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/my-owner/my-repo"
    )
    error_message = "The repository's principal set must hold workloadIdentityUser on the deploy account."
  }
}

run "secrets" {
  command = apply

  assert {
    condition     = random_password.auth_secret.special == false && random_password.auth_secret.length == 48
    error_message = "BETTER_AUTH_SECRET: 48 letters and digits."
  }

  assert {
    condition     = random_password.api_key.special == false && random_password.api_key.length == 32
    error_message = "CONTROL_CENTER_API_KEY: 32 letters and digits."
  }
}

run "outputs" {
  command = apply

  assert {
    condition = toset(keys(output.github_variables)) == toset([
      "GCP_PROJECT_ID",
      "GCP_REGION",
      "GCP_ZONE",
      "GCP_WIF_PROVIDER",
      "GCP_DEPLOY_SERVICE_ACCOUNT",
      "GCP_ARTIFACT_REPOSITORY",
      "GCE_INSTANCE",
      "APP_DOMAIN",
    ])
    error_message = "github_variables must have exactly the eight keys the deploy workflow reads."
  }

  assert {
    condition     = output.github_variables["GCP_ARTIFACT_REPOSITORY"] == "europe-west3-docker.pkg.dev/my-gcp-project/jstalk"
    error_message = "The repository path must be REGION-docker.pkg.dev/PROJECT/jstalk."
  }

  assert {
    condition     = length(output.dns_records) == 2
    error_message = "There are two DNS records."
  }
}

run "vm_metadata_and_scope" {
  command = apply

  assert {
    condition     = google_compute_instance.vm.metadata["enable-guest-attributes"] == "TRUE"
    error_message = "Guest attributes must be enabled (the agent reports through them)."
  }

  assert {
    condition     = !contains(keys(google_compute_instance.vm.metadata), "app-version")
    error_message = "Terraform must not set app-version; the deploy workflow does."
  }

  assert {
    condition     = contains(keys(google_compute_instance.vm.metadata), "startup-script") && contains(keys(google_compute_instance.vm.metadata), "jstalk-compose")
    error_message = "The startup script and the compose file must be in metadata."
  }

  assert {
    condition     = strcontains(google_compute_instance.vm.metadata["startup-script"], "systemctl --no-block restart jstalk-deploy-agent.service") && !strcontains(google_compute_instance.vm.metadata["startup-script"], "systemctl restart jstalk-deploy-agent")
    error_message = "The startup script must restart the agent with --no-block (a blocking restart deadlocks against google-startup-scripts.service)."
  }

  assert {
    condition     = toset(google_compute_instance.vm.service_account[0].scopes) == toset(["cloud-platform"])
    error_message = "The VM service account scope must be cloud-platform."
  }

  assert {
    condition     = length(google_compute_instance.vm.attached_disk) == 1 && google_compute_instance.vm.attached_disk[0].device_name == "jstalk-data"
    error_message = "The data disk must be attached with device name jstalk-data."
  }
}

run "disk_type_default" {
  command = plan

  assert {
    condition     = google_compute_disk.data.type == "pd-balanced" && google_compute_instance.vm.boot_disk[0].initialize_params[0].type == "pd-balanced"
    error_message = "Both disks must be pd-balanced by default."
  }
}

run "disk_type_standard" {
  command = plan

  variables {
    disk_type = "pd-standard"
  }

  assert {
    condition     = google_compute_disk.data.type == "pd-standard" && google_compute_instance.vm.boot_disk[0].initialize_params[0].type == "pd-standard"
    error_message = "disk_type must set the type of both disks."
  }
}
