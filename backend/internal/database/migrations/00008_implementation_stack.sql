-- +goose Up
-- Only retire the reviewed imports. The research purpose key includes the
-- component (itself scoped to a product) and the sorted platform set.
SELECT pg_advisory_xact_lock(hashtextextended('techstack:catalog-import',0));
CREATE TEMP TABLE retired_implementations ON COMMIT DROP AS
WITH rejected(company, url, product, purpose, technologies) AS (VALUES
    -- Canva Docs / Вставка элементов из встроенных приложений
    ('canva', 'https://www.canva.dev/docs/apps/positioning-elements/', 'canva-docs',
     'research-f5b2d8829b0c8403b0737269ce005e848df10ee3893e8aff9d825a007dddf7ce', ARRAY['canva-apps-sdk']),
    -- Canva Apps SDK / Шаблоны встроенных приложений / Web
    ('canva', 'https://www.canva.dev/docs/apps/canva-app-scripts/', 'canva-apps-sdk',
     'research-dd10dbd5f61f99362c47c227736c12f3774a60a2d5522d2d7658f0b477afe38e', ARRAY['react', 'typescript']),
    -- Cloudflare Pages / Сборка сайта — версия Node.js / Backend
    ('cloudflare', 'https://developers.cloudflare.com/pages/configuration/build-image/', 'cloudflare-pages',
     'research-833a1b9f7b71e98844d79f1a951e0a36d195b7822e45d4e3e930c79f03ef3972', ARRAY['node-js']),
    -- Datadog RUM / Session Replay — запись мобильного интерфейса / Mobile
    ('datadog', 'https://docs.datadoghq.com/session_replay/', 'datadog-rum',
     'research-508d421cb7dfe65a16d12e09122b08ce718b4038fc2aec79fcb318f66271d1ef', ARRAY['datadog-rum-mobile-sdk']),
    -- Figma Slides / Модель документа для плагинов
    ('figma', 'https://developers.figma.com/docs/plugins/working-in-slides/', 'figma-slides',
     'research-82c6cdf90e353be27ca353b196e8df390ce8f995c38b8d55821f18fd0a8e8b92', ARRAY['figma-plugin-api']),
    -- Dev Mode / Инспектор компонентов
    ('figma', 'https://raw.githubusercontent.com/figma/code-connect/main/README.md', 'dev-mode',
     'research-4097caf159145ed1b2d64e12b16a6af2e5faa9bdad01387bf6f5b2fabf04b89b', ARRAY['figma-code-connect']),
    -- GitHub Actions / Дистрибутив Actions Runner Controller / Self-hosted runners
    ('github', 'https://docs.github.com/en/actions/concepts/runners/actions-runner-controller', 'github-actions',
     'research-f27d7ad207fc738a8600ee1adf1918c9c71afa51df7eb82fc0ccdca702302813', ARRAY['helm']),
    -- Codex / App Server — описание протокола
    ('openai', 'https://openai.com/index/unlocking-the-codex-harness/', 'codex',
     'research-f3b6e5e62b7d4c88dd37b8ca80a7f4c10ac3e391bfff8214c05576bccb6a80e9', ARRAY['typescript']),
    -- Сбор журналов
    ('pinterest', 'https://opensource.pinterest.com/', NULL,
     'research-ccd25fcad3952d2e3af185b004d1ce714b3e48c01df5383173c0b6d571adf629', ARRAY['pinterest-singer', 'apache-kafka']),
    -- Reddit Ads / Reddit Pixel / Web
    ('reddit', 'https://business.reddit.com/advertise/reporting', 'reddit-ads',
     'research-cb17beacef1e27b6e51e438543812150fccf9c51c91ddab63d7b68d9fa667c48', ARRAY['javascript']),
    -- Reddit Ads / Передача конверсий
    ('reddit', 'https://business.reddit.com/advertise/reporting', 'reddit-ads',
     'research-2fbe58ca92d0406e258d89ade4e01dce28241e6ebf9ee3742681e24c2fb505c3', ARRAY['reddit-conversions-api']),
    -- Devvit / Devvit Web: обработка запросов
    ('reddit', 'https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview', 'devvit',
     'research-498d9e5c384bdf9c37e83f31527546d5248d66a74d1c2fbd567cbb7db3d7cb9c', ARRAY['node-js']),
    -- Devvit / Devvit Web: серверный SDK
    ('reddit', 'https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview', 'devvit',
     'research-8a4e48747e6e126aeffabe5a21dae424d515f7b51f4a73841e83cebe8bdf41dc', ARRAY['devvit-server', 'reddit-api']),
    -- Devvit / Хранилище приложений
    ('reddit', 'https://developers.reddit.com/docs/capabilities/server/redis', 'devvit',
     'research-bcaf1dd4946d7b5775f31cdf95852728e403776a16c895e2f259cec72dc6db7e', ARRAY['redis']),
    -- Hydrogen / Стартовый шаблон витрины / Web
    ('shopify', 'https://github.com/Shopify/hydrogen/blob/main/README.md', 'hydrogen',
     'research-a5ece43b6c4df4d10afc7c93cfba56fbde3a18baf546c20328bd21f53d206609', ARRAY['react-router', 'shopify-oxygen']),
    -- Hydrogen / Примеры и шаблон витрины / Web
    ('shopify', 'https://github.com/Shopify/hydrogen/blob/main/README.md', 'hydrogen',
     'research-6a773c1474968bfc1c5fbfabae09c1d07bdbca7486818cd190c6ac5083674ab0', ARRAY['node-js']),
    -- Hydrogen / Локальная разработка витрины для Oxygen / Web
    ('shopify', 'https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen', 'hydrogen',
     'research-c307cde9e22e2e423296cb77d778f086fc09d798e0b7e4d3a995973fe94327d1', ARRAY['minioxygen', 'vite']),
    -- Checkout Kit / Кнопки ускоренной оплаты / iOS
    ('shopify', 'https://raw.githubusercontent.com/Shopify/checkout-kit/main/README.md', 'checkout-kit',
     'research-e1d9a0acd9e1fd1dd4ae1ea1570c101b8f8cceb64b1fc59a1b9197ddf4733d7e', ARRAY['shop-pay', 'apple-pay']),
    -- Scio / Интерфейс распределённой обработки данных
    ('spotify', 'https://spotify.github.io/scio/', 'scio',
     'research-2c8bb4715c52b2dedc7340a8275e37615e0161d99626bf71c5170f9ee3d9ea57', ARRAY['google-cloud-dataflow']),
    -- Stripe Checkout / Встроенная форма оплаты / Web
    ('stripe', 'https://docs.stripe.com/checkout/embedded/quickstart.md', 'stripe-checkout',
     'research-f4ce2f20df73c1da059e5639265d6a8c16b836d0b26c57c3f10fce599d4fe88a', ARRAY['stripe-js']),
    -- Stripe Checkout / Автозаполнение встроенной формы / Web
    ('stripe', 'https://docs.stripe.com/checkout/embedded/quickstart.md', 'stripe-checkout',
     'research-b5cf18ddf7f39ed46f7943f995fcfbeca515daf9251740e18d8be4354fcbb7db', ARRAY['stripe-link']),
    -- Stripe Terminal / Tap to Pay on Android / Android
    ('stripe', 'https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay.md?platform=android&terminal-sdk-platform=react-native', 'stripe-terminal',
     'research-364efde4f09e3848199298ca8c4beb7b0d63c452f5e9f9429cb0a13732b0e4df', ARRAY['stripe-terminal-react-native-sdk']),
    -- Stripe Terminal / Подсказка о расположении NFC-антенны / Android
    ('stripe', 'https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay.md?platform=android&terminal-sdk-platform=react-native', 'stripe-terminal',
     'research-b6d216c98156c33655013e87c062442cb9acadc3804a939459ed7120abba16bf', ARRAY['stripe-terminal-sdk']),
    -- Twitch Chat / Channel Chat Message
    ('twitch', 'https://dev.twitch.tv/docs/chat/send-receive-messages/', 'twitch-chat',
     'research-6b79e19dd6faa358f91ba407af65ec9b6ef0d8d42ba5ba55c10385fe9906cb2c', ARRAY['eventsub']),
    -- Twitch Chat / Send Chat Message
    ('twitch', 'https://dev.twitch.tv/docs/chat/send-receive-messages/', 'twitch-chat',
     'research-24508e205227cf577a6fafc77887653ae34a7da6d8e64288c8e5bd1fedc9c882', ARRAY['twitch-api']),
    -- Twitch / Встраиваемый плеер эфиров и записей / Web
    ('twitch', 'https://dev.twitch.tv/docs/embed/video-and-clips/', 'twitch',
     'research-64546e33fa69752a2440a764e5dcd381ae5d73706416efd34d945c88b81c5ae1', ARRAY['javascript', 'twitch-player']),
    -- Twitch / Встраиваемый плеер — статистика эфира / Web
    ('twitch', 'https://dev.twitch.tv/docs/embed/video-and-clips/', 'twitch',
     'research-7282999c71f33bf2222a593ac18cf8c7b21f3e2e4693877767154313f44018b8', ARRAY['javascript', 'twitch-player'])
)
SELECT u.id, u.company_id, u.technology_id
FROM rejected r
JOIN catalog.companies c ON c.slug=r.company
JOIN catalog.sources s ON s.canonical_url=r.url
JOIN catalog.technology_usages u ON u.company_id=c.id AND u.primary_source_id=s.id
    AND u.product_key IS NOT DISTINCT FROM r.product AND u.purpose_key=r.purpose
JOIN catalog.technologies t ON t.id=u.technology_id AND t.slug=ANY(r.technologies)
WHERE u.publication_status='published' AND u.usage_status='unknown'
    AND NOT EXISTS (SELECT FROM catalog.usage_sources l WHERE l.usage_id=u.id AND l.source_id<>s.id);

UPDATE catalog.technology_usages SET publication_status='archived'
WHERE id IN (SELECT id FROM retired_implementations);

-- Preserve ranks still supported by another published application.
DELETE FROM catalog.company_highlights h
WHERE (h.company_id,h.technology_id) IN (SELECT company_id,technology_id FROM retired_implementations)
    AND NOT EXISTS (SELECT FROM catalog.technology_usages u WHERE u.company_id=h.company_id
        AND u.technology_id=h.technology_id AND u.publication_status='published');

-- +goose Down
-- Editorial decisions survive schema rollback. Restore a pre-review backup
-- rather than republishing claims or guessing their former ranks.
SELECT 1;
