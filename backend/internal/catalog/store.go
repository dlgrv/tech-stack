// Package catalog reads the public catalog. Only the generated queries access SQL.
package catalog

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/dlgrv/tech-stack/backend/internal/database/db"
)

var (
	ErrNotFound   = errors.New("company not found")
	ErrUnsafeRole = errors.New("unexpected catalog privileges")
)

type Store struct {
	pool    *pgxpool.Pool
	queries *db.Queries
}

func New(pool *pgxpool.Pool) *Store {
	return &Store{pool: pool, queries: db.New(pool)}
}

func (s *Store) Ready(ctx context.Context) error {
	allowed, err := s.queries.IsCatalogReader(ctx)
	if err != nil {
		return err
	}
	if !allowed {
		return ErrUnsafeRole
	}
	return s.queries.CheckCatalog(ctx)
}

func (s *Store) List(ctx context.Context) ([]db.ListCompaniesRow, error) {
	return s.queries.ListCompanies(ctx)
}

type Profile struct {
	Company      db.GetCompanyRow
	Groups       []db.ListCompanyGroupsRow
	Sources      []db.ListCompanySourcesRow
	Applications []db.ListCompanyApplicationsRow
}

func (s *Store) Get(ctx context.Context, slug string) (Profile, error) {
	// Publication changes between queries must not leave a profile without evidence.
	var p Profile
	opts := pgx.TxOptions{IsoLevel: pgx.RepeatableRead, AccessMode: pgx.ReadOnly}
	err := pgx.BeginTxFunc(ctx, s.pool, opts, func(tx pgx.Tx) error {
		q := s.queries.WithTx(tx)
		var err error
		p.Company, err = q.GetCompany(ctx, slug)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return err
		}
		p.Groups, err = q.ListCompanyGroups(ctx, p.Company.ID)
		if err != nil {
			return err
		}
		p.Sources, err = q.ListCompanySources(ctx, p.Company.ID)
		if err != nil {
			return err
		}
		p.Applications, err = q.ListCompanyApplications(ctx, p.Company.ID)
		return err
	})
	if err != nil {
		return Profile{}, err
	}
	return p, nil
}
