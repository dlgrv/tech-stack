BEGIN;
SET LOCAL search_path = catalog, public;
SET LOCAL plpgsql.check_asserts = on;

-- Check the SQLSTATE too: failing for a different reason is not a pass.
CREATE FUNCTION pg_temp.reject(statement text, expected text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    EXECUTE statement;
    SET CONSTRAINTS ALL IMMEDIATE;
    RAISE EXCEPTION 'Expected % for %', expected, statement;
EXCEPTION WHEN integrity_constraint_violation THEN
    IF SQLSTATE <> expected THEN RAISE; END IF;
END $$;

DO $$
DECLARE
    industry uuid; a uuid; b uuid; t uuid; n uuid; other uuid;
    u uuid; draft uuid; s uuid; second_source uuid; role_id uuid;
BEGIN
    INSERT INTO industries(name) VALUES ('Test') RETURNING id INTO industry;
    INSERT INTO companies(slug,name,domain,industry_id) VALUES ('a','A','a.test',industry) RETURNING id INTO a;
    INSERT INTO companies(slug,name,domain,industry_id) VALUES ('b','B','b.test',industry) RETURNING id INTO b;
    PERFORM pg_temp.reject(format('INSERT INTO companies(slug,name,domain,industry_id) VALUES (''aa'',''a'',''a.test'',%L)',industry),'23505');
    INSERT INTO products VALUES (a,'one','One'),(a,'two','Two'),(b,'three','Three');
    INSERT INTO components VALUES (a,'shared','Shared'),(b,'private','Private');
    INSERT INTO product_components VALUES (a,'one','shared');
    PERFORM pg_temp.reject(format('INSERT INTO product_components VALUES (%L,''one'',''private'')',a),'23503');
    INSERT INTO technologies(slug) VALUES ('go') RETURNING id,primary_name_id INTO t,n;
    INSERT INTO technology_names VALUES (t,n,'Go');
    INSERT INTO technologies(slug) VALUES ('rust') RETURNING id,primary_name_id INTO other,n;
    INSERT INTO technology_names VALUES (other,n,'Rust');
    PERFORM pg_temp.reject('INSERT INTO technologies(slug) VALUES (''nameless'')','23503');
    PERFORM pg_temp.reject(format('INSERT INTO technology_names(technology_id,name) VALUES (%L,''GO'')',other),'23505');
    PERFORM pg_temp.reject(format('UPDATE technologies SET primary_name_id=%L WHERE id=%L',n,t),'23503');
    PERFORM pg_temp.reject('INSERT INTO categories(name) VALUES (chr(9))','23514');
    INSERT INTO categories(name) VALUES ('Backend') RETURNING id INTO role_id;
    INSERT INTO sources(canonical_url,title,note) VALUES ('https://a.test/doc','Doc','Public note') RETURNING id INTO s;
    INSERT INTO sources(canonical_url,title,note) VALUES ('https://a.test/doc2','Doc two','Another note') RETURNING id INTO second_source;
    PERFORM pg_temp.reject('INSERT INTO sources(canonical_url,title,note) SELECT canonical_url,title,note FROM sources','23505');
    PERFORM pg_temp.reject('UPDATE sources SET published_year=999','23514');
    PERFORM pg_temp.reject('UPDATE sources SET published_year=10000','23514');
    PERFORM pg_temp.reject('UPDATE sources SET published_year=2023, published_on=''2023-01-01''','23514');
    INSERT INTO technology_usages(company_id,technology_id,purpose_key,component_key)
        VALUES (a,t,'storage','shared') RETURNING id INTO u;
    PERFORM pg_temp.reject(format('UPDATE technology_usages SET product_key=''two'' WHERE id=%L',u),'23503');
    PERFORM pg_temp.reject(format('UPDATE technology_usages SET product_key=''three'' WHERE id=%L',u),'23503');
    PERFORM pg_temp.reject(format('UPDATE technology_usages SET publication_status=''published'', primary_category_id=%L WHERE id=%L',role_id,u),'23514');
    PERFORM pg_temp.reject(format('UPDATE technology_usages SET publication_status=''published'', primary_source_id=%L WHERE id=%L',s,u),'23514');
    INSERT INTO usage_categories VALUES (u,role_id);
    INSERT INTO usage_sources(usage_id,source_id) VALUES (u,s);
    PERFORM pg_temp.reject(format('UPDATE technology_usages SET primary_source_id=%L WHERE id=%L',second_source,u),'23503');
    INSERT INTO usage_sources(usage_id,source_id) VALUES (u,second_source);
    PERFORM pg_temp.reject(format('INSERT INTO usage_sources(usage_id,source_id) VALUES (%L,%L)',u,s),'23505');
    UPDATE technology_usages SET publication_status='published',primary_source_id=s,primary_category_id=role_id WHERE id=u;
    PERFORM pg_temp.reject(format('DELETE FROM usage_sources WHERE source_id=%L',s),'23503');
    PERFORM pg_temp.reject('DELETE FROM usage_categories','23503');
    PERFORM pg_temp.reject('DELETE FROM sources','23503');
    PERFORM pg_temp.reject('DELETE FROM companies','23503');
    INSERT INTO technology_usages(company_id,technology_id,purpose_key) VALUES (a,other,'draft') RETURNING id INTO draft;
    INSERT INTO usage_sources(usage_id,source_id) VALUES (draft,s);
    INSERT INTO usage_categories VALUES (draft,role_id);
    INSERT INTO company_highlights VALUES (a,other,1);
    INSERT INTO technology_usages(company_id,technology_id,purpose_key) VALUES (b,t,'unpublished');
    ASSERT (SELECT count(*) FROM published_companies) = 1;
    ASSERT (SELECT count(*) FROM company_stack) = 1;
    ASSERT (SELECT count(*) FROM company_sources) = 2;
    ASSERT (SELECT count(*) FROM company_groups) = 1;
    ASSERT NOT EXISTS (SELECT FROM product_stack);
    INSERT INTO product_components VALUES (a,'two','shared');
    UPDATE technology_usages SET product_key='one' WHERE id=u;
    ASSERT (SELECT array_agg(product_key) FROM product_stack) = ARRAY['one'];
    PERFORM pg_temp.reject('DELETE FROM product_components','23503');
    UPDATE technology_usages SET primary_source_id=second_source WHERE id=u;
    DELETE FROM usage_sources WHERE usage_id=u AND source_id=s;
    ASSERT (SELECT count(*) FROM company_sources) = 1;
    UPDATE technology_usages SET publication_status='archived', primary_source_id=NULL WHERE id=u;
    DELETE FROM usage_sources WHERE usage_id=u;
    ASSERT NOT EXISTS (SELECT FROM published_companies);

    INSERT INTO technology_usages(company_id,technology_id,purpose_key,usage_status) VALUES (a,t,'api','active');
    PERFORM pg_temp.reject(format('INSERT INTO technology_usages(company_id,technology_id,purpose_key) VALUES (%L,%L,''api'')',a,t),'23505');
    PERFORM pg_temp.reject('UPDATE technology_usages SET usage_status=''historical''','23514');
    PERFORM pg_temp.reject('UPDATE technologies SET entry_kind=''protocol''','23514');
    PERFORM pg_temp.reject('UPDATE technology_usages SET ended_on=''2025-01-01'' WHERE usage_status=''active''','23514');
    SET CONSTRAINTS ALL IMMEDIATE;
END $$;
ROLLBACK;
