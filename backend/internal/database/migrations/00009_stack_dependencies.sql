-- +goose Up
-- Retire only reviewed dependency tags, not other technologies in the same case.
-- Each research purpose binds the product-scoped component and platform set.
SELECT pg_advisory_xact_lock(hashtextextended('techstack:catalog-import',0));
CREATE TEMP TABLE retired_dependencies ON COMMIT DROP AS
WITH rejected(company, url, product, purpose, technologies) AS (VALUES
    -- Airbnb Homes / Календарь доступности жилья / iOS
    ('airbnb', 'https://airbnb.tech/opensource/horizoncalendar/', 'airbnb-homes',
     'research-be29aff2d59b08e77f9621d7d9fc1a6a07e1fc46eece48b427186325fbefd717', ARRAY['horizoncalendar']),
    -- Airbnb / Статический анализ экранов SwiftUI / iOS
    ('airbnb', 'https://airbnb.tech/mobile/understanding-and-improving-swiftui-performance/', 'airbnb',
     'research-2bd656a7f04106926b06af9bcf311dc1c6ef47f496ce6774f4b3ffe4db24468f', ARRAY['swiftsyntax']),
    -- Canva / Веб-интерфейс редактора / Web
    ('canva', 'https://jobs.smartrecruiters.com/Canva/6000000001100020-staff-frontend-engineer-level-above-senior-editing-performance-design-exp-', 'canva',
     'research-b1b527ace5b4537601a004553568c65fb1f8da477f7f6bf8037639113b23a5fa', ARRAY['mobx']),
    -- Datadog Metrics / Monocle: выполнение задач / Backend
    ('datadog', 'https://www.datadoghq.com/blog/engineering/rust-timeseries-engine/', 'datadog-metrics',
     'research-e98cab99937e03a0cf361a5a2cdb7157375e0a959125a4f5c4f9f41b1cdee966', ARRAY['tokio']),
    -- Datadog APM / Библиотека трассировки dd-trace-rs
    ('datadog', 'https://www.datadoghq.com/blog/engineering/rust-tracing-opentelemetry/', 'datadog-apm',
     'research-c17349402fc61e08ea4a9e4cd897fa1271bec68c336a0e6d73ca2512806a545b', ARRAY['opentelemetry-rust-sdk']),
    -- Datadog RUM / Session Replay — запись в браузере / Web
    ('datadog', 'https://docs.datadoghq.com/session_replay/', 'datadog-rum',
     'research-f8ec980bb35503a2b2f7e61407b34dce1563ca0d2e14ed168da0be82cbe502d6', ARRAY['rrweb']),
    -- Datadog Agent / Встроенная проверка memory — память и подкачка / Linux
    ('datadog', 'https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/memory/memory_nix.go', 'datadog-agent',
     'research-893bf945e8047712dc6a8f7fc0420467865f54233482c4078ecd9bf43219d10b', ARRAY['gopsutil']),
    -- Datadog Agent / Встроенная проверка cpu / Linux
    ('datadog', 'https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/cpu/cpu/cpu.go', 'datadog-agent',
     'research-90e6e970eea9cdeae54ae88e81fe2030078b84f5cb1433f943a69cfefe4236e1', ARRAY['gopsutil']),
    -- Маршрутизатор индексации / Server
    ('discord', 'https://discord.com/blog/how-discord-indexes-trillions-of-messages', NULL,
     'research-e3dee78010a8e9c642fc6c9a0f4ca40d12617fb2c606be4981e7bcd6aa247e1a', ARRAY['tokio']),
    -- Discord Mobile / Декодирование анимированных изображений / iOS
    ('discord', 'https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif', 'discord-mobile',
     'research-168e5832b891d3598a23f1cfb9834e88235247faa85979158e76ee0ed2f13465', ARRAY['libwebp', 'sdwebimagewebpcoder']),
    -- Media Proxy / Server
    ('discord', 'https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif', NULL,
     'research-4a6c3206339210cb4047cfdac97e41a6e7b1d34f83b2e8edeb2bfaae5e030d8b', ARRAY['lilliput']),
    -- Media Proxy: обработка AVIF / Server
    ('discord', 'https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif', NULL,
     'research-1f21c8119767162e41a1fc5b3215ff10c9e9b0d5c0081cf6aeac3a60eff8749c', ARRAY['libyuv', 'libaom', 'libavif']),
    -- Dropbox Dash / Поиск — настройка модели оценки
    ('dropbox', 'https://dropbox.tech/machine-learning/optimizing-dropbox-dash-relevance-judge-with-dspy', 'dropbox-dash',
     'research-5341dafc4ce1aea9fbbb6f7ff0350f65b6dbca145d6ef5448cc5e808171e8f2f', ARRAY['gepa']),
    -- Dropbox Dash / Ранжирование результатов поиска / Backend
    ('dropbox', 'https://dropbox.tech/machine-learning/llm-human-labeling-improving-search-relevance-dropbox-dash', 'dropbox-dash',
     'research-e8ede2fb6bcd2a9d9365ce6c5675ce7436f7daad78c6b21496e58046e6f9d96d', ARRAY['xgboost']),
    -- Нативная сборка рендерера / x64/arm64
    ('figma', 'https://www.figma.com/blog/figma-rendering-powered-by-webgpu/', NULL,
     'research-32ef5dffca6d9d43b338a4d53c60ea48d23b52f3d9c4eb33a9e7cb9f4e92d833', ARRAY['dawn']),
    -- GitHub CLI / Диспетчер команд gh
    ('github', 'https://raw.githubusercontent.com/cli/cli/trunk/docs/project-layout.md', 'github-cli',
     'research-5dad0cb488eed0dbe3030d1a2a10ad89a22e60494e521a21ffd2010184b56522', ARRAY['cobra']),
    -- Android / SystemUI / MobileIconViewModel
    ('google', 'https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/packages/SystemUI/src/com/android/systemui/statusbar/pipeline/mobile/ui/viewmodel/MobileIconViewModel.kt', 'android',
     'research-1d80399fa9b32cd914bfc77b0dfe02c273f63e44f028162ef4c2042013a69ec0', ARRAY['kotlin-coroutines']),
    -- Общий фронтенд / Web
    ('linear', 'https://linear.app/careers/0c7c2e26-0a98-42cf-a47c-9a3999fb513b', NULL,
     'research-3f6a2155aac9a521eaf4df8586d4e731ac611568f83a1c5085a3c90bf524a152', ARRAY['mobx', 'stylex']),
    -- LinkedIn Feed / Инвертированный индекс FishDB / Backend
    ('linkedin', 'https://www.linkedin.com/blog/engineering/infrastructure/fishdb-a-generic-retrieval-engine-for-scaling-linkedins-feed', 'linkedin-feed',
     'research-1aa1b8ffd719f025d8b6ebbb2d419a36855febc538964e4c33967a33b84bdab7', ARRAY['dashmap']),
    -- WhatsApp / Список сообщений / Wear OS
    ('meta', 'https://developer.android.com/static/events/dev-summit/talks/lessons-from-whatsapps-wear-os-journey.txt', 'whatsapp',
     'research-b1d654ebbd36bd97a5c201a38c0183ea029e31b12f99c2cc971b10098a5b00cb', ARRAY['material-3']),
    -- Excel / Python in Excel
    ('microsoft', 'https://support.microsoft.com/en-us/excel/python/python-in-excel-dataframes', 'excel',
     'research-1e4bc40a8f441106cf6458d3c8697a9a6142c6267112830cc8d51ac942a792f8', ARRAY['pandas']),
    -- Teams / Интерфейс чата
    ('microsoft', 'https://github.com/microsoft/fluentui-contrib/blob/main/packages/react-chat/README.md', 'teams',
     'research-fcfda1095b2a58d1eb56706ac14fe11e0002e5cdc5e21b088cdc148d89340550', ARRAY['fluent-ui', 'fluentui-contrib-react-chat']),
    -- Codex / Полноэкранный интерфейс Codex CLI / CLI
    ('openai', 'https://raw.githubusercontent.com/openai/codex/rust-v0.83.0/codex-rs/README.md', 'codex',
     'research-bb8ffc4847f178c9cbcfc9fadfbde88b81fc0e498ba709531cc2c9a240b4a479', ARRAY['ratatui']),
    -- ChatGPT / Анализ данных — интерактивные таблицы
    ('openai', 'https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt', 'chatgpt',
     'research-d57cdf61b927ff1f008788336538178f782d29606a669df2094615f44add6286', ARRAY['pandas']),
    -- Pinterest / Изображения / iOS
    ('pinterest', 'https://opensource.pinterest.com/', 'pinterest',
     'research-ff3a774eb823fba55e4e1e6baa20b0b4caef26f02b3de7fc52137e11d5884eb9', ARRAY['pinremoteimage']),
    -- Admin / Предзагрузка данных / Web
    ('shopify', 'https://shopify.engineering/remixing-admin', 'admin',
     'research-68612eed061784060ff1d713421363bd7ad9d7b3458716ef5e3303337c1d3a70', ARRAY['apollo-client']),
    -- Checkout Blocks / Пять расширений интерфейса Checkout / Web
    ('shopify', 'https://shopify.engineering/upgrading-checkout-blocks-app-to-polaris-web-components', 'checkout-blocks',
     'research-3ef516500b8c411a3af8ea658609bc68cb2712702d341847f3a863a54c0c6aa7', ARRAY['polaris-web-components']),
    -- Checkout Blocks / Передача изменений интерфейса / Web
    ('shopify', 'https://shopify.engineering/upgrading-checkout-blocks-app-to-polaris-web-components', 'checkout-blocks',
     'research-7ed7e9fbf7db3369f6a3359f17c0d0084307a99cb1e1eb048db03486fd63c9fd', ARRAY['remote-dom']),
    -- Общая кодовая база Android / Android
    ('spotify', 'https://portal.spotify.com/blog/agents-broke-our-rules', NULL,
     'research-dc1b81cd39992113319f19ac860a5b71f16ad7ba733561b0e0bd37529a212e4f', ARRAY['kotlin-coroutines']),
    -- Конвейеры обработки данных
    ('spotify', 'https://engineering.atspotify.com/2026/4/background-coding-agents-dataset-migrations-honk-part-4', NULL,
     'research-bc05932c6ff1863da3b691c41f3723f7a3ca346b13c4ec03c5e05bafb6044172', ARRAY['scio']),
    -- Vercel Sandbox / Восстановление снимков
    ('vercel', 'https://vercel.com/blog/optimizing-vercel-sandbox-snapshots', 'vercel-sandbox',
     'research-49a115dffa8f7bed9585a78c7ff03c9916a8509a1032cd48dd91776537bbdbb0', ARRAY['aws-sdk-for-go']),
    -- v0 / Чат / iOS
    ('vercel', 'https://vercel.com/blog/how-we-built-the-v0-ios-app', 'v0',
     'research-40de2d3846682cd6620f1f74b75da13bb2bb2be22882012ae75b06b841723663', ARRAY['react-native-reanimated']),
    -- v0 / Клавиатура чата / iOS
    ('vercel', 'https://vercel.com/blog/how-we-built-the-v0-ios-app', 'v0',
     'research-255e4ee1b56fd0b8343bb878d624f51b37b88c25ba5c33bcb5a778633cc00d56', ARRAY['react-native-keyboard-controller']),
    -- v0 / Контекстные меню / iOS
    ('vercel', 'https://vercel.com/blog/how-we-built-the-v0-ios-app', 'v0',
     'research-5959f4eb5a85836f1074fa254853c5393036dd05f5dad837ba6a30558512a3e5', ARRAY['zeego', 'react-native-ios-context-menu']),
    -- Turborepo / Анализ репозитория перед запуском задач
    ('vercel', 'https://vercel.com/blog/making-turborepo-ninety-six-percent-faster-with-agents-sandboxes-and-humans', 'turborepo',
     'research-7a11c2677037402a5d05ace1d9f63a77721802c6897fd11ab4994c28bd7e07df', ARRAY['gix-index']),
    -- Next.js / Диспетчер команд next
    ('vercel', 'https://raw.githubusercontent.com/vercel/next.js/canary/packages/next/src/bin/next.ts', 'next-js',
     'research-04d8a077abe578214ffa3806168897302a2ec0ecf39bdf06022c1a90aa31d724', ARRAY['commander-js']),
    -- Next.js / Проверка версии Node.js при запуске CLI
    ('vercel', 'https://raw.githubusercontent.com/vercel/next.js/canary/packages/next/src/bin/next.ts', 'next-js',
     'research-7695213c6a8e3a06790b12fe98996b7d5d41618d1917d1fc804154ed7850f446', ARRAY['semver'])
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
WHERE id IN (SELECT id FROM retired_dependencies);

-- Preserve ranks still supported by another published application.
DELETE FROM catalog.company_highlights h
WHERE (h.company_id,h.technology_id) IN (SELECT company_id,technology_id FROM retired_dependencies)
    AND NOT EXISTS (SELECT FROM catalog.technology_usages u WHERE u.company_id=h.company_id
        AND u.technology_id=h.technology_id AND u.publication_status='published');

-- The importer rejects changes to reviewed descriptions. Revise only the exact
-- original wording on surviving rows and keep the direct quotations intact.
WITH revised(company, purpose_key, original, ru, en) AS (VALUES
    ('microsoft', 'research-1e4bc40a8f441106cf6458d3c8697a9a6142c6267112830cc8d51ac942a792f8',
     'Представлять двумерные диапазоны ячеек объектами pandas DataFrame по умолчанию при расчётах на Python.',
     'По умолчанию представлять двумерные диапазоны ячеек в виде таблиц при расчётах на Python.',
     'Represent two-dimensional cell ranges as tables by default in Python calculations.'),
    ('microsoft', 'research-fcfda1095b2a58d1eb56706ac14fe11e0002e5cdc5e21b088cdc148d89340550',
     'Отображать переписку в Teams с помощью компонента чата на базе Fluent UI для React.',
     'Отображать переписку в Teams с помощью компонента чата на React.',
     'Display conversations in Teams using a React chat component.'),
    ('spotify', 'research-dc1b81cd39992113319f19ac860a5b71f16ad7ba733561b0e0bd37529a212e4f',
     'Переносить асинхронную обработку с RxJava на корутины Kotlin по модулям; на дату публикации миграция ещё шла.',
     'Поэтапно переносить асинхронную обработку на Kotlin. На дату публикации переход ещё шёл.',
     'Migrate asynchronous processing to Kotlin one module at a time. The migration was still underway at the time of publication.'),
    ('spotify', 'research-bc05932c6ff1863da3b691c41f3723f7a3ca346b13c4ec03c5e05bafb6044172',
     'Описывать преобразования наборов данных на Scala с помощью Scio или на SQL в BigQuery Runner и dbt.',
     'Описывать преобразования наборов данных на Scala или на SQL в BigQuery Runner и dbt.',
     'Define dataset transformations in Scala or in SQL using BigQuery Runner and dbt.')
)
UPDATE catalog.technology_usages u SET purpose=r.ru,
    purpose_translations=u.purpose_translations || jsonb_build_object('ru',r.ru,'en',r.en)
FROM revised r JOIN catalog.companies c ON c.slug=r.company
WHERE u.company_id=c.id AND u.purpose_key=r.purpose_key AND u.purpose=r.original
    AND u.publication_status='published' AND u.usage_status='unknown';

-- +goose Down
-- Editorial decisions survive schema rollback. Restore a pre-review backup
-- rather than republishing claims or guessing their former ranks.
SELECT 1;
