SHELL := /bin/bash
.SHELLFLAGS := -eo pipefail -c

TOOLS := $(CURDIR)/backend/.tools
OAPI_VERSION := v2.9.0
SQLC_VERSION := v1.31.1
GOOSE_VERSION := v3.30.1
TBLS_VERSION := v1.96.1
OAPI := $(TOOLS)/oapi-codegen-$(OAPI_VERSION)/oapi-codegen
SQLC := $(TOOLS)/sqlc-$(SQLC_VERSION)/sqlc
GOOSE := $(TOOLS)/goose-$(GOOSE_VERSION)/goose
TBLS := $(TOOLS)/tbls-$(TBLS_VERSION)/tbls
API := backend/internal/transport/api
GENERATE_API := $(OAPI) -config $(API)/spec/codegen.yaml $(API)/spec/api.yaml
export PATH := $(dir $(SQLC)):$(dir $(GOOSE)):$(dir $(TBLS)):$(PATH)

.PHONY: gen tools gen-client gen-api gen-db gen-check test-db schema up down migrate dev-api build-api test-api

gen: gen-api gen-db gen-client

tools: $(OAPI) $(SQLC) $(GOOSE) $(TBLS)

$(OAPI):
	GOBIN=$(@D) go install github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@$(OAPI_VERSION)

$(SQLC):
	GOBIN=$(@D) go install github.com/sqlc-dev/sqlc/cmd/sqlc@$(SQLC_VERSION)

$(GOOSE):
	GOBIN=$(@D) go install -tags='no_clickhouse no_mssql no_mysql no_sqlite3 no_ydb no_libsql no_vertica no_duckdb no_azuresql' github.com/pressly/goose/v3/cmd/goose@$(GOOSE_VERSION)

$(TBLS):
	GOBIN=$(@D) go install github.com/k1LoW/tbls@$(TBLS_VERSION)

gen-api: $(OAPI)
	mkdir -p $(API)/gen
	$(OAPI) -config $(API)/spec/codegen.yaml -o $(API)/gen/api.gen.go $(API)/spec/api.yaml

gen-db: $(SQLC)
	cd backend && sqlc generate

gen-client:
	npm --prefix frontend run gen:api

gen-check: $(OAPI) $(SQLC)
	set -o pipefail; $(GENERATE_API) | diff -u $(API)/gen/api.gen.go -
	cd backend && sqlc vet && sqlc diff
	@# sqlc diff only compares expected files. Also detect obsolete query packages.
	@for f in backend/internal/database/db/*.sql.go; do \
		test -f "backend/internal/database/queries/$$(basename "$$f" .go)" || { echo "Stale generated file: $$f"; exit 1; }; \
	done
	npm --prefix frontend run gen:api -- --outdated

test-db: $(GOOSE) $(SQLC)
	cd backend && bash internal/database/tests/check.sh test

schema: $(GOOSE) $(TBLS)
	cd backend && bash internal/database/tests/check.sh schema

.PHONY: auth-up auth-down test-auth test-auth-ui
up down auth-down:
	bash backend/dev.sh $@

auth-up: up
	bash backend/dev.sh auth-up

test-auth test-auth-ui: $(GOOSE)
	bash backend/dev.sh $@

migrate: $(GOOSE)
	bash backend/dev.sh migrate

.PHONY: build-import import-catalog dry-run-import
build-import:
	cd backend && go build -o bin/import-catalog ./cmd/import-catalog

import-catalog dry-run-import: build-import
	bash backend/dev.sh $@

build-api:
	cd backend && go build -o bin/api ./cmd/api

dev-api: build-api
	bash backend/dev.sh serve

test-api:
	cd backend && go vet ./... && go test -race ./...
