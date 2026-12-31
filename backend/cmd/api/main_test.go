package main

import (
	"context"
	"log/slog"
	"net"
	"net/http"
	"strings"
	"testing"
	"time"
)

func TestListenAddress(t *testing.T) {
	if v, err := listenAddress(""); err != nil || v != "127.0.0.1:8080" {
		t.Fatalf("default: %s %v", v, err)
	}
	for _, addr := range []string{"[::1]:8080", "127.0.0.1:1234"} {
		if v, err := listenAddress(addr); err != nil || v != addr {
			t.Errorf("rejected %s", addr)
		}
	}
	for _, addr := range []string{":8080", "0.0.0.0:8080", "[::]:8080", "localhost:9000", "127.0.0.1:0", "127.0.0.1:65536"} {
		if _, err := listenAddress(addr); err == nil {
			t.Errorf("accepted %s", addr)
		}
	}
}

func TestInvalidConfig(t *testing.T) {
	t.Setenv("HTTP_ADDR", "")
	for _, dsn := range []string{"", "postgres://reader:sensitive@localhost:badport/db", "postgres://postgres:sensitive@127.0.0.1/db"} {
		t.Setenv("DATABASE_URL", dsn)
		err := run(t.Context(), slog.New(slog.DiscardHandler))
		if err == nil || !strings.Contains(err.Error(), "DATABASE_URL") || strings.Contains(err.Error(), "sensitive") {
			t.Error("expected safe config error")
		}
	}
}

func TestShutdownDrainsRequest(t *testing.T) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	done := make(chan error, 1)
	go func() {
		done <- serve(ctx, ln, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			cancel()
			<-ctx.Done()
			if r.Context().Err() == nil {
				w.WriteHeader(http.StatusNoContent)
			}
		}))
	}()
	client := http.Client{Timeout: 3 * time.Second}
	resp, err := client.Get("http://" + ln.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	resp.Body.Close()
	if resp.StatusCode != http.StatusNoContent {
		t.Errorf("got %d", resp.StatusCode)
	}
	select {
	case err := <-done:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("shutdown did not finish")
	}
}
