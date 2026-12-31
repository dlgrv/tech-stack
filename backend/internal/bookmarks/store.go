// Package bookmarks stores authenticated users' bookmarks for published companies.
package bookmarks

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/dlgrv/tech-stack/backend/internal/database/db"
)

var (
	ErrNotFound   = errors.New("company not found")
	ErrNoUser     = errors.New("bookmark user no longer exists")
	ErrUnsafeRole = errors.New("unexpected bookmark privileges or missing auth constraint")
)

type Store struct {
	pool *pgxpool.Pool
}

func New(pool *pgxpool.Pool) *Store {
	return &Store{pool: pool}
}

func (s *Store) Ready(ctx context.Context) error {
	allowed, err := db.New(s.pool).IsBookmarkWriter(ctx)
	if err != nil {
		return err
	}
	if !allowed {
		return ErrUnsafeRole
	}
	return nil
}

// The identity for RLS must expire before the connection returns to the pool.
// Scope the SQL explicitly to the same verified user as a second check.
func (s *Store) withUser(ctx context.Context, user uuid.UUID, fn func(*db.Queries, pgtype.UUID) error) error {
	if user == uuid.Nil {
		return ErrNoUser
	}
	id := pgtype.UUID{Bytes: user, Valid: true}
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		if err := q.SetBookmarkUser(ctx, id); err != nil {
			return err
		}
		return fn(q, id)
	})
	return bookmarkError(err)
}

func bookmarkError(err error) error {
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23503" && pg.ConstraintName == "bookmarks_user_fk" {
		return ErrNoUser
	}
	return err
}

func (s *Store) Put(ctx context.Context, user uuid.UUID, slug string) error {
	return s.withUser(ctx, user, func(q *db.Queries, id pgtype.UUID) error {
		matched, err := q.AddBookmarks(ctx, db.AddBookmarksParams{UserID: id, Slugs: []string{slug}})
		if err != nil {
			return err
		}
		if !matched {
			return ErrNotFound
		}
		return nil
	})
}

func (s *Store) Delete(ctx context.Context, user uuid.UUID, slug string) error {
	return s.withUser(ctx, user, func(q *db.Queries, id pgtype.UUID) error {
		return q.DeleteBookmark(ctx, db.DeleteBookmarkParams{UserID: id, Slug: slug})
	})
}

func (s *Store) List(ctx context.Context, user uuid.UUID) ([]string, error) {
	return s.Merge(ctx, user, nil)
}

// Merge adds the known slugs and lists all visible bookmarks in one transaction.
// An empty input only reads; unlike PUT, unmatched slugs are not an error.
func (s *Store) Merge(ctx context.Context, user uuid.UUID, slugs []string) ([]string, error) {
	var result []string
	err := s.withUser(ctx, user, func(q *db.Queries, id pgtype.UUID) error {
		if len(slugs) != 0 {
			if _, err := q.AddBookmarks(ctx, db.AddBookmarksParams{UserID: id, Slugs: slugs}); err != nil {
				return err
			}
		}
		var err error
		result, err = q.ListBookmarks(ctx, id)
		return err
	})
	if err != nil {
		return nil, err
	}
	return result, nil
}
