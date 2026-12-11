locals {
  database_url = getenv("DATABASE_URL")
}

env "local" {
  src = "file://schema"
  url = local.database_url
  dev = "docker://postgres/18/dev?search_path=public"

  migration {
    dir = "file://migrations"
  }

  format {
    migrate {
      diff = "{{ sql . \"  \" }}"
    }
  }
}
