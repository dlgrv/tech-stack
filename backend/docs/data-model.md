# Catalog data model — PostgreSQL 17

The [Goose migrations](../internal/database/migrations/) define the schema. The [ER diagram and field dictionary](schema/README.md) are generated from a migrated database, not maintained separately. See the [read queries](../internal/database/queries/catalog.sql) and [executable invariants](../internal/database/tests/integrity.sql).

**Unit of information:** an episode of documented use of one technology for one purpose in one scope. A document is evidence, not an episode. A product being developed by a company does not by itself establish use of any particular technology. This catalog describes published examples, not a live inventory.

## Identity and ownership

| Record | Identity and dependencies |
| --- | --- |
| Company | UUID; stable public slug, independent of the display name. Reject the same case-folded name at the same domain. Names and domains alone are not unique. One primary domain and industry for the current contract. |
| Product, component | Company UUID + stable local key. Display names can change. Product URLs must include the company slug, e.g. `/companies/microsoft/products/teams`. A global `/products/{slug}` would require a new routing key. |
| Product ↔ component | One row per `(company_id, product_key, component_key)`. Both composite FKs share the owner. A component may belong to zero or more products. There is no hierarchy, hence no parent cycles. |
| Technology | UUID and stable slug. Canonical name and aliases share one case-insensitive namespace, including punctuation. The selected name belongs to that technology. Rename by selecting a new name and keep the old one for lookup. Use qualified names for homonyms. |
| Source | UUID and unique canonical HTTPS URL. One public title and document-wide note. `published_on` dates the document; `last_checked_at` measures link checking. Neither dates the usage. |
| Usage | UUID for updates, separate uniqueness rules for scope, technology, stable purpose key and episode (below). Version, wording, rationale and verification time describe this episode; they do not identify it. |
| Usage ↔ source | Composite PK. `evidence` and `locator` describe the assertion within the document. Add a second link for independent corroboration; never duplicate the article or usage. Several excerpts per link would need a child table. |
| Usage ↔ category / platform | Independent sets of roles and runtime platforms. No Cartesian product. Categories describe use, not a technology type. Platform of use is not general product availability. Neither link means every cited article proves every tag. |
| Highlights | A company-specific rank, not evidence. Only applied by joining to an existing published stack; a stale preference cannot introduce a technology. Company order is separate. |

These dependencies are the normalization assumptions. Repeated foreign keys represent relationships. Lists of technologies, source counts, company and product stacks, and the name selected for display are **not** separately writable facts. There is no JSON or array relationship column. The scope contains a company because neither local key alone determines its owner.

### What a scope asserts

| Product | Component | Meaning |
| --- | --- | --- |
| — | — | Company-level evidence only; not every product. |
| Set | — | A named product, no specific component. |
| — | Set | A component, without claiming use by any particular product. |
| Set | Set | A specific integration. The product-component link must already exist. |

PostgreSQL `MATCH SIMPLE` skips the triple FK if either key is missing. Two additional pair FKs enforce each supplied key independently. Only explicit product scopes contribute to `product_stack`. A shared component alone must not propagate every technology to every consumer. For more specific evidence about the **same** fact, update its ID, do not retain an inferred company-level copy. Separate implementations can have separate usages. If one component-level fact later needs a list of proven consumers, model that applicability as a link before attempting any automatic propagation.

### Current uses and deduplication

The grouping key is `(company_id, product_key, component_key, technology_id, purpose_key)`. Keep one usage per task, not per article or version. `purpose` is display prose. Schema 6 requires `entry_kind = 'stack'` and rejects historical usages, including drafts. An approved usage may have unknown dates; the review is based on source evidence, not the absence of an end date. Publication status is independent of this review. The legacy API boolean is always false.

## Publication and reads

A technology must have a canonical name. Insert it with `RETURNING id, primary_name_id`, then insert its name using that pair in the same transaction. A published usage must select one of **its own** sources and categories. The link tables hold the complete sets; the primary pointers designate members, not copies of their content. Composite, initially deferred FKs verify membership at commit, including concurrent deletes. To remove a selected link, reassign it, or unpublish and clear the pointer in the same transaction. No race-prone `COUNT(*)` trigger. The DB enforces existence, not whether a document really proves the claim.

`published_companies` requires at least one published usage. Listing and lookup also require a stack entry. `stack_usages` restricts `company_stack`, `product_stack` and `company_groups` to published entries with `entry_kind = 'stack'`. Only reviewed technologies are imported, including in `company_sources` and `company_applications`. `company_sources` and `company_groups` start from published usage IDs, never from the other usages of a shared source. A source note is public wherever the source is public; never put private draft content there. Shared metadata edits take effect immediately. For a coherent multi-query profile, use a read-only `REPEATABLE READ` transaction.

A separate non-owner API reader needs `USAGE` on `catalog` and `SELECT` on `published_companies`, `company_stack`, `company_groups`, `company_sources`, `company_applications` only. Do not grant access to base tables, expose the schema directly to browsers or reuse the migration role. Provision roles outside the schema migration. Editorial permissions, revision history and mandatory approval are future work. Remove a usage only to correct a mistake; normal removal is archival. Cascades are limited to dependent links and technology names; referenced entities, sources and topology are protected. The destructive Down migration explicitly drops catalog objects, never a shared extension or an unrelated schema.

**Indexes.** PKs cover forward joins, reverse indexes cover technology → companies, component → products, lookup deletion checks and both directions of usage links. Scope and component indexes support profile and component reads. For all-of filtering on a nonempty deduplicated list, group matching published usages by company and compare `count(DISTINCT technology_id)` with the requested cardinality. Empty means no filter. Measure query plans at representative scale before adding partial read indexes, search extensions or materialized views.

## Snapshot validation and migration boundary

The [Go importer](../internal/importer/) validates and imports the existing JSON in a serializable transaction. [Integration tests](../internal/importer/integration_test.go) replay it and compare all IDs and primary links. An [independent comparison](../internal/database/tests/catalog.mjs) checks the database against [approved mentions](../../research/current.json), including exact scopes, technologies, source links, highlights and stacks. Never infer additional technologies from source notes.

Company order starts with the base `featured.json`; reviewed highlights come from `research/catalog.json`. The [order migration](../internal/database/migrations/00002_catalog_order.sql) adds two nullable, zero-based positions, independent of identity and primary links:

- `usage_sources.display_order` counts **all** mentions within a company, traversing sources then each source’s technologies. `company_sources` keeps the first published mention per source and technology. The minimum per source determines source order; the position itself orders technologies within the source. `company_stack` takes the first published mention per technology, independent of highlight rank.
- `usage_categories.display_order` is the technology index in the company’s category array in `roles.json`. `company_groups` uses the earliest published position for each membership. One technology may have different positions in different categories.

Views do not imply a row order. Queries must sort explicitly, with stable tie-breakers for equal or missing positions. On upgrade, existing links start with `NULL` positions. Reapply the [writer grants](../internal/database/importer.sql) and replay the snapshot to populate them. Reordering updates only `display_order` on affected links, reported under `usage_sources` and `usage_categories`. Rolling back this migration discards link positions, not links or UUIDs, and restores the local reader’s previous view access.

The [snapshot loader](../internal/importer/snapshot.go) resolves legacy company domains to permanent slugs. For new companies and domain changes provide an explicit stable `slug`; a known domain cannot be rekeyed. Document context is keyed by company slug and URL, not by mutable titles. Technologies use a derived key (explicit exceptions for `C++`, `C#`, `.NET`); an existing key and case-insensitive name must agree on ownership. Resolve renames and aliases explicitly before importing. Use canonical HTTPS URLs up to 2048 bytes with lowercase ASCII hosts, a path and no port or fragment. Normalize international hosts to punycode before import. Preserve meaningful path case, query and trailing slash. Conflicting title/note values for one URL are rejected. SQL uniqueness cannot infer synonyms, redirects or equivalent purposes.

The [research loader](../internal/importer/research.go) appends companies in name order after the base snapshot and orders new technology memberships by first mention. Product and component labels are taken from the reviewed data. A component key is derived from its product key and localized name; the research task key is derived from component and sorted platform set. This assumes one task per technology within that scope. Review renames and platform changes before import: changing a key adds a new record rather than retiring the previous one. Conflicting tasks with the same key are rejected. Each source keeps its exact date or just a year, never an invented January 1. Publication dates do not imply usage periods.

The [merge](../internal/importer/merge.sql) inserts published usages with `unknown` status for unspecified usage dates, and independent primary links. For multiple documents the lexically first URL supplies the initial primary; later additions never replace it. The input does not carry episode IDs: unpublished matches, historical ambiguity, a changed category or conflicting scope require manual review. Separate products can be added when the existing usages are also represented and evidence is not being moved. Omission never archives or deletes; reconcile obsolete links and occupied highlight ranks separately. See [operation and permissions](../README.md#catalog-import).

## Deferred boundaries

No authentication database, copied emails or passwords. Later use typed saved-company/product/technology tables keyed by user and target. Use an `auth.users` FK only for a shared database; for external auth, bind a local principal to a verified issuer/subject. Guest bookmarks remain local. Product availability, classifications, assets and history of technology replacements should follow actual data requirements. A replacement should link the two usage IDs with its own evidence, not repeat the company or technology fields. No speculative EAV store, counters or parent tree.
