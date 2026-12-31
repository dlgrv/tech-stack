package main

import (
	"strings"
	"testing"
)

func TestRequireImporter(t *testing.T) {
	for _, dsn := range []string{"", "postgres://techstack_importer:private@localhost:invalid/db", "postgres://postgres:private@localhost/db", "postgres://techstack_reader:private@localhost/db"} {
		t.Setenv("IMPORT_DATABASE_URL", dsn)
		err := run(t.Context(), "../../../frontend/src/app", true, "../../../research")
		if err == nil || !strings.Contains(err.Error(), "IMPORT_DATABASE_URL") || strings.Contains(err.Error(), "private") {
			t.Fatal("expected a safe configuration error before connecting")
		}
	}
}
