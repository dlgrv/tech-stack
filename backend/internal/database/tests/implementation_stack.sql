-- Run on an isolated v7 database before testing migration 8. Two bot usages
-- share the same source; one has an extra citation that requires manual review.
BEGIN;
SET LOCAL search_path = catalog, public;
DO $$
DECLARE
    company uuid; industry uuid; role_id uuid; doc uuid; other uuid;
    tech uuid; label uuid; usage uuid; item record;
BEGIN
    INSERT INTO industries(name) VALUES ('Streaming') RETURNING id INTO industry;
    INSERT INTO companies(slug,name,domain,industry_id) VALUES ('twitch','Twitch','twitch.tv',industry) RETURNING id INTO company;
    INSERT INTO products VALUES (company,'twitch-chat','Twitch Chat');
    INSERT INTO categories(name) VALUES ('Backend') RETURNING id INTO role_id;
    INSERT INTO sources(canonical_url,title,note) VALUES
        ('https://dev.twitch.tv/docs/chat/send-receive-messages/','Chat','Bot integration') RETURNING id INTO doc;
    INSERT INTO sources(canonical_url,title,note) VALUES ('https://example.org/extra','Extra','Extra evidence') RETURNING id INTO other;
    FOR item IN SELECT * FROM (VALUES
        ('eventsub','EventSub','research-6b79e19dd6faa358f91ba407af65ec9b6ef0d8d42ba5ba55c10385fe9906cb2c',1),
        ('twitch-api','Twitch API','research-24508e205227cf577a6fafc77887653ae34a7da6d8e64288c8e5bd1fedc9c882',2)
    ) AS x(slug,name,purpose,rank) LOOP
        INSERT INTO technologies(slug) VALUES (item.slug) RETURNING id,primary_name_id INTO tech,label;
        INSERT INTO technology_names VALUES (tech,label,item.name);
        INSERT INTO company_highlights VALUES (company,tech,item.rank);
        INSERT INTO technology_usages(company_id,product_key,technology_id,purpose_key,publication_status,primary_source_id,primary_category_id)
            VALUES (company,'twitch-chat',tech,item.purpose,'published',doc,role_id) RETURNING id INTO usage;
        INSERT INTO usage_categories(usage_id,category_id) VALUES (usage,role_id);
        INSERT INTO usage_sources(usage_id,source_id,evidence) VALUES (usage,doc,'Original citation');
        IF item.slug='twitch-api' THEN
            INSERT INTO usage_sources(usage_id,source_id,evidence) VALUES (usage,other,'Independent citation');
        END IF;
    END LOOP;
END $$;
COMMIT;
