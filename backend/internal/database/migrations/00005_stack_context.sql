-- +goose Up
-- Source citations and applications retain all published mentions. Only the
-- directory, role filters and product stacks are limited to stack entries.
ALTER TABLE catalog.technologies ADD COLUMN entry_kind text NOT NULL DEFAULT 'stack'
    CHECK (entry_kind IN ('stack', 'protocol', 'format', 'detail'));

CREATE VIEW catalog.stack_usages AS
SELECT u.* FROM catalog.published_usages u
JOIN catalog.technologies t ON t.id = u.technology_id
WHERE t.entry_kind = 'stack';

CREATE OR REPLACE VIEW catalog.company_stack AS
SELECT u.company_id, u.technology_id, u.technology, h.position AS highlight_position,
       min(us.display_order)::integer AS display_order
FROM catalog.stack_usages u
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
LEFT JOIN catalog.company_highlights h ON h.company_id = u.company_id AND h.technology_id = u.technology_id
GROUP BY u.company_id, u.technology_id, u.technology, h.position;

CREATE OR REPLACE VIEW catalog.company_groups AS
SELECT u.company_id, c.name AS category, u.technology, min(uc.display_order)::integer AS display_order
FROM catalog.stack_usages u
JOIN catalog.usage_categories uc ON uc.usage_id = u.usage_id
JOIN catalog.categories c ON c.id = uc.category_id
GROUP BY u.company_id, c.name, u.technology;

CREATE OR REPLACE VIEW catalog.product_stack AS
SELECT DISTINCT company_id, product_key, technology_id, technology
FROM catalog.stack_usages WHERE product_key IS NOT NULL;

-- +goose Down
CREATE OR REPLACE VIEW catalog.company_stack AS
SELECT u.company_id, u.technology_id, u.technology, h.position AS highlight_position,
       min(us.display_order)::integer AS display_order
FROM catalog.published_usages u
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
LEFT JOIN catalog.company_highlights h ON h.company_id = u.company_id AND h.technology_id = u.technology_id
GROUP BY u.company_id, u.technology_id, u.technology, h.position;

CREATE OR REPLACE VIEW catalog.company_groups AS
SELECT u.company_id, c.name AS category, u.technology, min(uc.display_order)::integer AS display_order
FROM catalog.published_usages u
JOIN catalog.usage_categories uc ON uc.usage_id = u.usage_id
JOIN catalog.categories c ON c.id = uc.category_id
GROUP BY u.company_id, c.name, u.technology;

CREATE OR REPLACE VIEW catalog.product_stack AS
SELECT DISTINCT company_id, product_key, technology_id, technology
FROM catalog.published_usages WHERE product_key IS NOT NULL;

DROP VIEW catalog.stack_usages;
ALTER TABLE catalog.technologies DROP COLUMN entry_kind;
