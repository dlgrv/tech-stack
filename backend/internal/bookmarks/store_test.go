package bookmarks

import (
	"context"
	"errors"
	"fmt"
	"testing"

	"github.com/jackc/pgx/v5/pgconn"
)

func TestBookmarkError(t *testing.T) {
	missing := &pgconn.PgError{Code: "23503", ConstraintName: "bookmarks_user_fk"}
	if got := bookmarkError(fmt.Errorf("insert: %w", missing)); !errors.Is(got, ErrNoUser) {
		t.Fatalf("missing user: got %v", got)
	}
	for _, err := range []error{
		nil,
		context.Canceled,
		&pgconn.PgError{Code: "23503", ConstraintName: "bookmarks_company_id_fkey"},
		&pgconn.PgError{Code: "42501", ConstraintName: "bookmarks_user_fk"},
	} {
		if got := bookmarkError(err); got != err {
			t.Errorf("got %v, want unchanged %v", got, err)
		}
	}
}
