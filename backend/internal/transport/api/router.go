package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"github.com/dlgrv/tech-stack/backend/internal/bookmarks"
	"github.com/dlgrv/tech-stack/backend/internal/catalog"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api/gen"
)

type handler struct {
	store    Catalog
	accounts *Accounts
}

// A nil accounts configuration keeps the public catalog available without Auth.
func New(store Catalog, log *slog.Logger, accounts *Accounts) http.Handler {
	r := chi.NewRouter()
	r.Use(requestScope(log))
	r.NotFound(func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusNotFound)
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, req *http.Request) {
		var allowed []string
		for _, method := range []string{"GET", "POST", "PUT", "DELETE"} {
			if r.Match(chi.NewRouteContext(), method, req.URL.EscapedPath()) {
				allowed = append(allowed, method)
			}
		}
		w.Header().Set("Allow", strings.Join(allowed, ", "))
		writeError(w, http.StatusMethodNotAllowed)
	})
	r.Get("/healthz", func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	})
	r.Get("/readyz", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), time.Second)
		defer cancel()
		if store.Ready(ctx) != nil || (accounts != nil && accounts.Bookmarks.Ready(ctx) != nil) {
			writeError(w, http.StatusServiceUnavailable)
			return
		}
		w.WriteHeader(http.StatusOK)
	})
	badRequest := func(w http.ResponseWriter, _ *http.Request, _ error) {
		writeError(w, http.StatusBadRequest)
	}
	strict := gen.NewStrictHandlerWithOptions(handler{store, accounts}, nil, gen.StrictHTTPServerOptions{
		RequestErrorHandlerFunc: badRequest,
		ResponseErrorHandlerFunc: func(w http.ResponseWriter, r *http.Request, err error) {
			if errors.Is(r.Context().Err(), context.Canceled) {
				return // Client disconnected.
			}
			if errors.Is(err, bookmarks.ErrNoUser) {
				writeError(w, http.StatusUnauthorized)
				return
			}
			status := http.StatusInternalServerError
			if catalog.Unavailable(err) {
				status = http.StatusServiceUnavailable
			}
			// Never log SQL, raw errors, parameters or connection strings.
			log.ErrorContext(r.Context(), "request failed", "route", chi.RouteContext(r.Context()).RoutePattern(), "kind", fmt.Sprintf("%T", err), "status", status)
			writeError(w, status)
		},
	})
	return gen.HandlerWithOptions(strict, gen.ChiServerOptions{
		BaseRouter: r, ErrorHandlerFunc: badRequest,
		Middlewares: []gen.MiddlewareFunc{accounts.authorize},
	})
}

func writeError(w http.ResponseWriter, status int) {
	// A generated response can fail to write after headers have been sent.
	if rw, ok := w.(middleware.WrapResponseWriter); ok && rw.Status() != 0 {
		return
	}
	if status == http.StatusUnauthorized {
		w.Header().Set("WWW-Authenticate", "Bearer")
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(gen.ApiError{Message: http.StatusText(status)})
}

func requestScope(log *slog.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
			defer cancel()
			rw := middleware.NewWrapResponseWriter(w, r.ProtoMajor)
			rw.Header().Set("Cache-Control", "no-store")
			rw.Header().Set("X-Content-Type-Options", "nosniff")
			defer func() {
				if p := recover(); p != nil {
					if p == http.ErrAbortHandler || rw.Status() != 0 {
						panic(http.ErrAbortHandler)
					}
					log.ErrorContext(ctx, "handler panic", "route", chi.RouteContext(ctx).RoutePattern())
					writeError(rw, http.StatusInternalServerError)
				}
			}()
			next.ServeHTTP(rw, r.WithContext(ctx))
		})
	}
}
