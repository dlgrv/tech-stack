package importer

import (
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

//go:embed merge.sql
var mergeSQL string

type Counts struct {
	Created   int64 `json:"created"`
	Updated   int64 `json:"updated"`
	Unchanged int64 `json:"unchanged"`
}

type Report struct {
	DryRun   bool              `json:"dry_run"`
	Mentions int               `json:"mentions"`
	Changes  map[string]Counts `json:"changes"`
}

const stageSQL = `CREATE TEMP TABLE stage ON COMMIT DROP AS
SELECT company,name,domain,industry,position,title,url,note,technology,tech_key,nullif(entry_kind,'') AS entry_kind,
       category,product,nullif(product_key,'') AS product_key,purpose,highlight,mention_order,category_order,
       nullif(component_key,'') AS component_key,component,nullif(description,'') AS description,
       nullif(evidence,'') AS evidence,nullif(platform,'') AS platform,
       CASE WHEN historical THEN 'historical' ELSE 'unknown' END AS status,
       CASE WHEN length(date)=10 THEN date::date END AS published_on,
       CASE WHEN length(date)=4 THEN date::smallint END AS published_year,
       coalesce(purpose_translations, '{}'::jsonb) AS purpose_translations,
       coalesce(component_translations, '{}'::jsonb) AS component_translations,
       coalesce(note_translations, '{}'::jsonb) AS note_translations
FROM jsonb_to_recordset($1::jsonb) AS f(
    company text, name text, domain text, industry text, position int, title text,
    url text, note text, technology text, tech_key text, entry_kind text, category text, product text,
    product_key text, purpose text, highlight int, mention_order int, category_order int,
    component_key text, component text, description text, evidence text, platform text, historical bool, date text,
    purpose_translations jsonb, component_translations jsonb, note_translations jsonb
)`

// Import accepts rows validated by LoadResearch. Preview executes the exact same writes
// and deferred checks as apply, but rolls back before returning the report.
func Import(ctx context.Context, conn *pgx.Conn, input []Row, preview bool) (Report, error) {
	if len(input) == 0 {
		return Report{}, errors.New("empty snapshot")
	}
	for _, r := range input {
		if r.Historical || r.EntryKind != "stack" {
			return Report{}, errors.New("unreviewed or historical catalog entry")
		}
		if !slices.Equal(r.locales, input[0].locales) {
			return Report{}, errors.New("inconsistent translation locales")
		}
		if err := checkTranslations(r.NoteTranslations, r.locales); err != nil {
			return Report{}, fmt.Errorf("source note: %w", err)
		}
		if r.ComponentKey != "" {
			if err := checkTranslations(r.ComponentTranslations, r.locales); err != nil {
				return Report{}, fmt.Errorf("component: %w", err)
			}
			if err := checkTranslations(r.PurposeTranslations, r.locales); err != nil {
				return Report{}, fmt.Errorf("purpose: %w", err)
			}
		}
	}
	data, err := json.Marshal(input)
	if err != nil {
		return Report{}, err
	}
	tx, err := conn.BeginTx(ctx, pgx.TxOptions{IsoLevel: pgx.Serializable})
	if err != nil {
		return Report{}, err
	}
	defer func() {
		cleanup, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		defer cancel()
		_ = tx.Rollback(cleanup)
	}()
	if _, err = tx.Exec(ctx, `SET LOCAL search_path = pg_catalog, pg_temp;
		SET LOCAL lock_timeout = '5s'; SET LOCAL statement_timeout = '60s'; SET CONSTRAINTS ALL DEFERRED`); err != nil {
		return Report{}, err
	}
	var safe, locked bool
	err = tx.QueryRow(ctx, `SELECT current_user=session_user AND current_user='techstack_importer'
		AND NOT (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls)
		AND NOT has_schema_privilege(current_user,'catalog','CREATE')
		AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member=current_user::regrole)
		AND NOT EXISTS (SELECT FROM pg_class WHERE relnamespace='catalog'::regnamespace
		  AND relkind IN ('r','p','v','m','f') AND has_table_privilege(current_user,oid,'DELETE,TRUNCATE,TRIGGER,MAINTAIN'))
		AND NOT EXISTS (SELECT FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid
		  WHERE c.relnamespace='catalog'::regnamespace AND c.relkind IN ('r','p','v','m','f')
		    AND a.attnum>0 AND NOT a.attisdropped AND has_column_privilege(current_user,c.oid,a.attnum,'UPDATE')
		    AND NOT ((c.relname='companies' AND a.attname IN ('name','industry_id','domain','display_order'))
		          OR (c.relname='technologies' AND a.attname='entry_kind')
		          OR (c.relname='components' AND a.attname='component_translations')
		          OR (c.relname='technology_usages' AND a.attname='purpose_translations')
		          OR (c.relname='sources' AND a.attname IN ('title','note','note_translations','published_on','published_year'))
		          OR (c.relname IN ('usage_sources','usage_categories') AND a.attname='display_order')
		          OR (c.relname='company_highlights' AND a.attname='position'))),
		pg_try_advisory_xact_lock(hashtextextended('techstack:catalog-import',0))
		FROM pg_roles WHERE rolname=current_user`).Scan(&safe, &locked)
	if err != nil {
		return Report{}, err
	}
	if !safe {
		return Report{}, errors.New("expected restricted techstack_importer login")
	}
	if !locked {
		return Report{}, errors.New("another catalog import is running; retry later")
	}
	if _, err = tx.Exec(ctx, stageSQL, data); err != nil {
		return Report{}, err
	}
	if _, err = tx.Exec(ctx, mergeSQL); err != nil {
		return Report{}, err
	}
	rows, err := tx.Query(ctx, `SELECT entity,created,updated,unchanged FROM pg_temp.report`)
	if err != nil {
		return Report{}, err
	}
	report := Report{DryRun: preview, Mentions: len(input), Changes: make(map[string]Counts)}
	for rows.Next() {
		var entity string
		var counts Counts
		if err := rows.Scan(&entity, &counts.Created, &counts.Updated, &counts.Unchanged); err != nil {
			rows.Close()
			return Report{}, err
		}
		report.Changes[entity] = counts
	}
	if err := rows.Err(); err != nil {
		return Report{}, err
	}
	if preview {
		err = tx.Rollback(ctx)
	} else {
		err = tx.Commit(ctx)
	}
	if err != nil {
		return Report{}, err
	}
	return report, nil
}

// Diagnostic deliberately omits connection strings, SQL text and row contents.
func Diagnostic(err error) string {
	var pg *pgconn.PgError
	if errors.As(err, &pg) {
		if pg.Code == "P0001" {
			return pg.Message
		}
		return fmt.Sprintf("PostgreSQL %s: %s (constraint: %s)", pg.Code, pg.Message, pg.ConstraintName)
	}
	var conn *pgconn.ConnectError
	if errors.As(err, &conn) {
		return "database connection failed"
	}
	return err.Error()
}
