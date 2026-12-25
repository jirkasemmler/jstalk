variable "project_id" {
  description = "GCP project id that hosts the demo."
  type        = string
}

variable "region" {
  description = "Region of the Artifact Registry repository, the subnet and the static IP."
  type        = string
  default     = "europe-west3"
}

variable "zone" {
  description = "Zone of the VM and the data disk. Must be in var.region."
  type        = string
  default     = "europe-west3-a"
}

variable "domain" {
  description = "Public domain of the operator app, for example jstalk.example.com. The control center is served on control.<domain>."
  type        = string

  validation {
    condition     = can(regex("^([a-z0-9]([a-z0-9-]*[a-z0-9])?\\.)+[a-z]{2,}$", var.domain))
    error_message = "domain must be a lowercase host name such as jstalk.example.com, with no scheme or path."
  }
}

variable "github_repository" {
  description = "GitHub repository that may deploy, as owner/name."
  type        = string

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repository))
    error_message = "github_repository must look like owner/name."
  }
}

variable "github_repository_id" {
  description = "Numeric id of the GitHub repository: gh api repos/OWNER/NAME --jq .id"
  type        = string

  validation {
    condition     = can(regex("^[0-9]+$", var.github_repository_id))
    error_message = "github_repository_id must be the numeric repository id."
  }
}

variable "machine_type" {
  description = "VM machine type."
  type        = string
  default     = "e2-small"
}

variable "data_disk_size_gb" {
  description = "Size of the persistent data disk (SQLite file and Caddy certificates)."
  type        = number
  default     = 10
}

variable "disk_type" {
  description = "Type of the boot and data disks. pd-standard is slower and cheaper; it is the type the Compute Engine free tier covers."
  type        = string
  default     = "pd-balanced"

  validation {
    condition     = contains(["pd-standard", "pd-balanced", "pd-ssd"], var.disk_type)
    error_message = "disk_type must be pd-standard, pd-balanced or pd-ssd."
  }
}

variable "app_time_zone" {
  description = "IANA time zone the app uses for \"today\"."
  type        = string
  default     = "Europe/Prague"
}

variable "allow_iap_ssh" {
  description = "Open TCP 22 from Google's IAP range only, for troubleshooting through `gcloud compute ssh --tunnel-through-iap`."
  type        = bool
  default     = true
}
