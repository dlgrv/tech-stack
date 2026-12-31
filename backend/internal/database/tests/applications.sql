-- Run after the importer tests, only in the disposable catalog.
SET LOCAL search_path = catalog, public;
DO $$
DECLARE
    company uuid; category uuid; article uuid; report uuid;
    first_tech uuid; second_tech uuid;
BEGIN
    SELECT id INTO category FROM categories LIMIT 1;
    SELECT technology_id INTO first_tech FROM technology_names WHERE name='Rust';
    SELECT technology_id INTO second_tech FROM technology_names WHERE name='Go';
    INSERT INTO companies(slug,name,domain,industry_id)
        SELECT 'reader-test','Reader Test','reader.test',id FROM industries LIMIT 1 RETURNING id INTO company;
    INSERT INTO products VALUES (company,'editor','Editor');
    INSERT INTO components VALUES (company,'client','Client');
    INSERT INTO product_components VALUES (company,'editor','client');
    INSERT INTO platforms(name) VALUES ('Test Z'), ('Test A');
    INSERT INTO sources(canonical_url,title,note,published_on)
        VALUES ('https://reader.test/doc','Guide','Architecture','2024-02-29') RETURNING id INTO article;
    INSERT INTO sources(canonical_url,title,note,published_year)
        VALUES ('https://reader.test/report','Report','Synchronization',2023) RETURNING id INTO report;

    INSERT INTO technology_usages(company_id,product_key,component_key,technology_id,purpose_key,purpose,
                                  usage_status,publication_status,primary_source_id,primary_category_id) VALUES
        (company,'editor','client',first_tech,'render','Render previews','active','published',article,category),
        (company,'editor','client',second_tech,'render','Render previews','unknown','published',article,category),
        (company,'editor','client',first_tech,'duplicate','Render previews','active','published',article,category),
        (company,NULL,NULL,first_tech,'sync','Sync edits','active','published',article,category),
        (company,NULL,NULL,first_tech,'missing-purpose',NULL,'unknown','published',article,category),
        (company,NULL,NULL,first_tech,'missing-evidence','Private','unknown','published',article,category),
        (company,NULL,NULL,first_tech,'draft','Private','unknown','draft',article,category),
        (company,NULL,NULL,first_tech,'review','Private','unknown','in_review',article,category),
        (company,NULL,NULL,first_tech,'archived','Private','unknown','archived',article,category);
    INSERT INTO usage_categories(usage_id,category_id)
        SELECT id,category FROM technology_usages WHERE company_id=company;
    INSERT INTO usage_platforms(usage_id,platform_id)
        SELECT u.id,p.id FROM technology_usages u CROSS JOIN platforms p
        WHERE u.company_id=company AND u.product_key='editor' AND p.name IN ('Test Z','Test A');
    INSERT INTO usage_sources(usage_id,source_id,evidence,display_order)
        SELECT id,article,CASE WHEN purpose_key <> 'missing-evidence' THEN 'Code' END,
               CASE WHEN purpose_key='duplicate' THEN 9 WHEN purpose_key='sync' THEN 3
                    WHEN technology_id=first_tech THEN 1 ELSE 2 END
        FROM technology_usages WHERE company_id=company;
    INSERT INTO usage_sources(usage_id,source_id,evidence,display_order)
        SELECT id,report,'Report excerpt',4 FROM technology_usages WHERE company_id=company AND purpose_key='sync';
END $$;
