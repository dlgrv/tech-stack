package api

import (
	"bytes"
	"context"
	"encoding/json/v2"
	"errors"
	"io"
	"mime"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"github.com/dlgrv/tech-stack/backend/internal/authn"
	"github.com/dlgrv/tech-stack/backend/internal/bookmarks"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api/gen"
)

type Accounts struct {
	Verifier interface {
		Verify(context.Context, string) (authn.User, error)
	}
	Bookmarks interface {
		Ready(context.Context) error
		List(context.Context, uuid.UUID) ([]string, error)
		Put(context.Context, uuid.UUID, string) error
		Delete(context.Context, uuid.UUID, string) error
		Merge(context.Context, uuid.UUID, []string) ([]string, error)
	}
}

type userKey struct{}

func currentUser(ctx context.Context) authn.User {
	return ctx.Value(userKey{}).(authn.User)
}

// Run after routing but before strict-server binds a request body. Only the
// two public operations are exempt; match route templates, not raw URL paths.
func (a *Accounts) authorize(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch chi.RouteContext(r.Context()).RoutePattern() {
		case "/api/v1/companies", "/api/v1/companies/{slug}":
			next.ServeHTTP(w, r)
			return
		}
		scheme, token, _ := strings.Cut(r.Header.Get("Authorization"), " ")
		if len(r.Header.Values("Authorization")) != 1 || !strings.EqualFold(scheme, "Bearer") || token == "" || strings.ContainsAny(token, " \t,\r\n") {
			writeError(w, http.StatusUnauthorized)
			return
		}
		if a == nil {
			writeError(w, http.StatusServiceUnavailable)
			return
		}
		user, err := a.Verifier.Verify(r.Context(), token)
		if errors.Is(err, authn.ErrUnavailable) {
			writeError(w, http.StatusServiceUnavailable)
			return
		}
		if err != nil || user.ID == uuid.Nil {
			writeError(w, http.StatusUnauthorized)
			return
		}
		if r.Method == http.MethodPost && !validateMergeBody(w, r) {
			return
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userKey{}, user)))
	})
}

// The generated streaming decoder accepts trailing data, duplicate keys and
// unknown fields. Check the entire bounded envelope before handing it over.
func validateMergeBody(w http.ResponseWriter, r *http.Request) bool {
	media, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || media != "application/json" || len(r.Header.Values("Content-Type")) != 1 {
		writeError(w, http.StatusUnsupportedMediaType)
		return false
	}
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 64<<10))
	var limit *http.MaxBytesError
	if errors.As(err, &limit) {
		writeError(w, http.StatusRequestEntityTooLarge)
		return false
	}
	var envelope gen.MergeBookmarksInput
	if err != nil || json.Unmarshal(body, &envelope, json.RejectUnknownMembers(true)) != nil || envelope.Slugs == nil || len(envelope.Slugs) > 500 {
		writeError(w, http.StatusBadRequest)
		return false
	}
	r.Body = io.NopCloser(bytes.NewReader(body))
	return true
}

func (h handler) GetMe(ctx context.Context, _ gen.GetMeRequestObject) (gen.GetMeResponseObject, error) {
	u := currentUser(ctx)
	return gen.GetMe200JSONResponse{Id: u.ID, Email: u.Email, Name: u.Name, AvatarUrl: u.AvatarURL}, nil
}

func (h handler) ListBookmarks(ctx context.Context, _ gen.ListBookmarksRequestObject) (gen.ListBookmarksResponseObject, error) {
	slugs, err := h.accounts.Bookmarks.List(ctx, currentUser(ctx).ID)
	return gen.ListBookmarks200JSONResponse{Slugs: slugs}, err
}

func (h handler) PutBookmark(ctx context.Context, req gen.PutBookmarkRequestObject) (gen.PutBookmarkResponseObject, error) {
	if !validSlug(req.Slug) {
		return gen.PutBookmark400JSONResponse{InvalidSlugJSONResponse: gen.InvalidSlugJSONResponse{Message: "Invalid company slug"}}, nil
	}
	err := h.accounts.Bookmarks.Put(ctx, currentUser(ctx).ID, req.Slug)
	if errors.Is(err, bookmarks.ErrNotFound) {
		return gen.PutBookmark404JSONResponse{Message: "Company not found"}, nil
	}
	return gen.PutBookmark204Response{}, err
}

func (h handler) DeleteBookmark(ctx context.Context, req gen.DeleteBookmarkRequestObject) (gen.DeleteBookmarkResponseObject, error) {
	if !validSlug(req.Slug) {
		return gen.DeleteBookmark400JSONResponse{InvalidSlugJSONResponse: gen.InvalidSlugJSONResponse{Message: "Invalid company slug"}}, nil
	}
	return gen.DeleteBookmark204Response{}, h.accounts.Bookmarks.Delete(ctx, currentUser(ctx).ID, req.Slug)
}

func (h handler) MergeBookmarks(ctx context.Context, req gen.MergeBookmarksRequestObject) (gen.MergeBookmarksResponseObject, error) {
	for _, slug := range req.Body.Slugs {
		if !validSlug(slug) {
			return gen.MergeBookmarks400JSONResponse{Message: "Invalid company slug"}, nil
		}
	}
	slugs, err := h.accounts.Bookmarks.Merge(ctx, currentUser(ctx).ID, req.Body.Slugs)
	return gen.MergeBookmarks200JSONResponse{Slugs: slugs}, err
}
