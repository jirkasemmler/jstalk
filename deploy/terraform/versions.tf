terraform {
  # 1.7 is the first version with `terraform test` mock providers (tests/).
  required_version = ">= 1.7"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }

  # Local state by default. The state holds the generated secrets. To keep it in
  # a bucket you own instead, create the bucket and uncomment this block, then
  # run `terraform init -migrate-state`.
  #
  # backend "gcs" {
  #   bucket = "YOUR-STATE-BUCKET"
  #   prefix = "jstalk"
  # }
}

provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}
