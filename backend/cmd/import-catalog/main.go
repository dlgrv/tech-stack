package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5"

	"github.com/dlgrv/tech-stack/backend/internal/importer"
)

func main() {
	preview := flag.Bool("dry-run", false, "validate, execute and roll back the import")
	dir := flag.String("dir", "frontend/src/app", "catalog directory containing data/, featured.json and roles.json")
	research := flag.String("research", "", "directory with review rules and sources (default: research/ beside frontend/)")
	flag.Parse()
	if flag.NArg() != 0 {
		flag.Usage()
		os.Exit(2)
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	err := run(ctx, *dir, *preview, *research)
	stop()
	if err != nil {
		fmt.Fprintln(os.Stderr, "catalog import:", importer.Diagnostic(err))
		os.Exit(1)
	}
}

func run(parent context.Context, dir string, preview bool, research string) error {
	input, err := importer.Load(dir)
	if err != nil {
		return err
	}
	if research == "" {
		research = filepath.Join(dir, "..", "..", "..", "research")
	}
	input, err = importer.LoadResearch(input, research)
	if err != nil {
		return err
	}
	dsn := os.Getenv("IMPORT_DATABASE_URL")
	if dsn == "" {
		return errors.New("IMPORT_DATABASE_URL is required")
	}
	cfg, err := pgx.ParseConfig(dsn)
	if err != nil || cfg.User != "techstack_importer" {
		return errors.New("invalid IMPORT_DATABASE_URL: use techstack_importer")
	}
	cfg.ConnectTimeout = 5 * time.Second
	ctx, cancel := context.WithTimeout(parent, 2*time.Minute)
	defer cancel()
	conn, err := pgx.ConnectConfig(ctx, cfg)
	if err != nil {
		return errors.New("cannot connect to import database")
	}
	defer conn.Close(context.Background())
	report, err := importer.Import(ctx, conn, input, preview)
	if err != nil {
		return err
	}
	enc := json.NewEncoder(os.Stdout)
	enc.SetIndent("", "  ")
	if err := enc.Encode(report); err != nil {
		if !preview {
			return fmt.Errorf("import committed, but report output failed: %w", err)
		}
		return err
	}
	return nil
}
