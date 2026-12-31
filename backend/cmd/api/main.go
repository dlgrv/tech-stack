package main

import (
	"context"
	"errors"
	"log/slog"
	"net"
	"net/http"
	"net/netip"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/dlgrv/tech-stack/backend/internal/authn"
	"github.com/dlgrv/tech-stack/backend/internal/bookmarks"
	"github.com/dlgrv/tech-stack/backend/internal/catalog"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api"
)

func main() {
	log := slog.New(slog.NewJSONHandler(os.Stderr, nil))
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	err := run(ctx, log)
	stop()
	if err != nil {
		log.Error("API stopped", "error", err)
		os.Exit(1)
	}
}

func listenAddress(addr string) (string, error) {
	if addr == "" {
		return "127.0.0.1:8080", nil
	}
	ap, err := netip.ParseAddrPort(addr)
	if err != nil || ap.Port() == 0 || !ap.Addr().IsLoopback() || ap.Addr().Zone() != "" {
		return "", errors.New("HTTP_ADDR must be a loopback IP with a nonzero port")
	}
	return ap.String(), nil
}

func run(ctx context.Context, log *slog.Logger) error {
	addr, err := listenAddress(os.Getenv("HTTP_ADDR"))
	if err != nil {
		return err
	}
	dsn := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	if !strings.HasPrefix(dsn, "postgres://") && !strings.HasPrefix(dsn, "postgresql://") {
		return errors.New("DATABASE_URL must be a PostgreSQL URL")
	}
	cfg, err := pgxpool.ParseConfig(dsn)
	if err != nil || cfg.ConnConfig.User == "postgres" {
		return errors.New("invalid DATABASE_URL: use a catalog reader account")
	}
	cfg.ConnConfig.ConnectTimeout = 5 * time.Second
	cfg.ConnConfig.RuntimeParams["default_transaction_read_only"] = "on"
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return errors.New("cannot initialize database pool")
	}
	defer pool.Close()
	store := catalog.New(pool)
	startup, cancel := context.WithTimeout(ctx, 5*time.Second)
	err = store.Ready(startup)
	cancel()
	if err != nil {
		return errors.New("catalog unavailable: check database connectivity, migrations and reader grants")
	}
	var accounts *api.Accounts
	appDSN, issuer := os.Getenv("APP_DATABASE_URL"), os.Getenv("AUTH_ISSUER")
	if appDSN != "" || issuer != "" {
		verifier, err := authn.New(issuer)
		if err != nil {
			return errors.New("invalid AUTH_ISSUER: use HTTPS or loopback HTTP")
		}
		if !strings.HasPrefix(appDSN, "postgres://") && !strings.HasPrefix(appDSN, "postgresql://") {
			return errors.New("APP_DATABASE_URL must be a PostgreSQL URL")
		}
		appConfig, err := pgxpool.ParseConfig(appDSN)
		if err != nil || appConfig.ConnConfig.User == "postgres" || appConfig.ConnConfig.User == cfg.ConnConfig.User {
			return errors.New("invalid APP_DATABASE_URL: use a dedicated bookmarks account")
		}
		appConfig.ConnConfig.ConnectTimeout = 5 * time.Second
		appPool, err := pgxpool.NewWithConfig(ctx, appConfig)
		if err != nil {
			return errors.New("cannot initialize bookmarks pool")
		}
		defer appPool.Close()
		appStore := bookmarks.New(appPool)
		check, stop := context.WithTimeout(ctx, 5*time.Second)
		err = appStore.Ready(check)
		stop()
		if err != nil {
			return errors.New("bookmarks unavailable: check Auth, migrations and app grants")
		}
		accounts = &api.Accounts{Verifier: verifier, Bookmarks: appStore}
	}
	ln, err := net.Listen("tcp", addr)
	if err != nil {
		return err
	}
	log.Info("API listening", "address", ln.Addr().String(), "accounts", accounts != nil)
	return serve(ctx, ln, api.New(store, log, accounts))
}

func serve(ctx context.Context, ln net.Listener, handler http.Handler) error {
	srv := &http.Server{
		Handler: handler, ReadHeaderTimeout: 3 * time.Second, ReadTimeout: 5 * time.Second,
		WriteTimeout: 10 * time.Second, IdleTimeout: 60 * time.Second, MaxHeaderBytes: 32 << 10,
	}
	done := make(chan error, 1)
	go func() { done <- srv.Serve(ln) }()
	select {
	case err := <-done:
		return err
	case <-ctx.Done():
		// Do not cancel active request contexts until their own deadlines expire.
		drain, cancel := context.WithTimeout(context.Background(), 12*time.Second)
		defer cancel()
		if err := srv.Shutdown(drain); err != nil {
			_ = srv.Close()
			return err
		}
		if err := <-done; !errors.Is(err, http.ErrServerClosed) {
			return err
		}
		return nil
	}
}
