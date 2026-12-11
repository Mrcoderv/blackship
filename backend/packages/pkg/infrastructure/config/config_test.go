package config

import "testing"

func TestLoadWithoutEnvFile(t *testing.T) {
	t.Chdir(t.TempDir())
	for k, v := range map[string]string{
		"DATABASE_URL":          "postgres://x",
		"CASDOOR_CLIENT_ID":     "id",
		"CASDOOR_CLIENT_SECRET": "secret",
		"CASDOOR_CERTIFICATE":   "eA==",
		"CASDOOR_APPLICATION":   "app",
		"CASDOOR_ENDPOINT":      "https://auth.test",
		"CASDOOR_ORGANIZATION":  "org",
		"CASDOOR_GROUP":         "group",
	} {
		t.Setenv(k, v)
	}
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.DatabaseURL != "postgres://x" {
		t.Fatalf("DatabaseURL = %q", cfg.DatabaseURL)
	}
}
