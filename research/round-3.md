# Третий раунд: уточнения по тем же 25 компаниям

30 декабря 2026 года · [Первый раунд](README.md) · [Второй раунд](round-2.md) · [Дополнительные данные с цитатами](supplement/)

**106 новых источников, 188 записей о применении технологий.** Компаний не добавляли. В 176 записях установлен продукт, в 12 — только общая система или команда. Из всех записей 9 описывают прежние реализации. Новые источники уточняют уже известные технологии и добавляют сведения о других компонентах; это не 188 новых технологий.

В трёх раундах вместе — **387 разных URL и 894 записи**. Число пар «компания + название продукта» выросло со 170 до 179. В дополнении встречаются 68 таких пар, из них 59 уже были в исходных данных. Новые названия включают отдельные клиенты, SDK и сервисы, а не только самостоятельные продукты.

## Что удалось уточнить

Название компании ведёт к дополнительному JSON с короткими цитатами и ограничениями. В правой колонке — ссылки на источники. [Все записи по компонентам](#components) · [Проверка](#checks) · [Вопросы с Reddit](#reddit-links)

| Компания | Источники | Записи | Результат и границы вывода |
|---|---:|---:|---|
| [Airbnb](supplement/airbnb.json) | 4 | 8 | [HorizonCalendar](https://airbnb.tech/opensource/horizoncalendar/) на iOS обслуживает календарь жилья и два сценария Experiences. На экране поиска [макрос Swift](https://airbnb.tech/mobile/understanding-and-improving-swiftui-performance/) помог сократить число рывков при прокрутке на 15%. Не установлено, какой движок рисует карту. |
| [Canva](supplement/canva.json) | 4 | 6 | [Electron](https://www.electronjs.org/docs/latest/why-electron) подтверждён для настольного приложения. В редакторе в изолированном [iframe](https://www.canva.dev/blog/engineering/how-we-built-the-canva-apps-sdk/) запускаются встроенные приложения, а не сам редактор. |
| [Cloudflare](supplement/cloudflare.json) | 4 | 7 | При [сборке Pages](https://blog.cloudflare.com/moderizing-cloudflare-pages-builds-toolbox/) контейнеры Kubernetes выполняют этапы задания, а Durable Objects обслуживают журналы. [Очереди R2](https://blog.cloudflare.com/r2-local-uploads/) относятся к репликации при Local Uploads. |
| [Datadog](supplement/datadog.json) | 3 | 6 | В [Session Replay](https://docs.datadoghq.com/session_replay/) браузерный SDK использует rrweb и сжимает данные в Web Worker. Встроенные проверки [памяти](https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/memory/memory_nix.go) и [CPU](https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/cpu/cpu/cpu.go) для Linux написаны на Go и используют gopsutil. |
| [Discord](supplement/discord.json) | 3 | 7 | [Phoenix на Rust](https://discord.com/blog/discord-patch-notes-december-14-2026) можно включить в раннем доступе Nitro на Desktop, iOS и Android. Это не подтверждает замену всех клиентов. В [Linux](https://discord.com/blog/discord-linux-a-year-of-upgrades) отдельно описаны обновление на Rust и захват экрана через PipeWire. |
| [Dropbox](supplement/dropbox.json) | 4 | 6 | [File Provider](https://help.dropbox.com/installs/dropbox-for-macos-support) относится к файлам по требованию на macOS. В [Dash](https://dropbox.tech/machine-learning/optimizing-dropbox-dash-relevance-judge-with-dspy) gpt-oss-120b оценивает релевантность результатов поиска; источник не называет его моделью генерации ответов. |
| [Figma](supplement/figma.json) | 3 | 7 | [Desktop 2.0](https://www.figma.com/blog/introducing-browserview-for-electron/) использовал Electron и BrowserView. В [Make](https://www.figma.com/blog/how-we-brought-code-to-the-figma-platform/) временный индекс Git хранит правки, а mise готовит среду. JSX и Tailwind относятся к редактируемому проекту. |
| [GitHub](supplement/github.json) | 7 | 12 | [Документация Actions](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners) допускает AWS и Azure для части Linux-заданий. По [отчёту автора Primer](https://cfahlbusch.com/primer-ios.html), GitHub Mobile на iOS использует UIKit; парные компоненты SwiftUI и UIKit описаны для дизайн-системы. |
| [Google](supplement/google.json) | 5 | 8 | Gemini указан для [контекстных ответов Gmail](https://workspaceupdates.googleblog.com/2024/09/contextual-smart-replies.html) и [вопросов по письмам](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/), не для Smart Compose. [Colossus](https://cloud.google.com/blog/products/storage-data-transfer/a-peek-behind-colossus-googles-file-system) связывает Drive, Gmail и YouTube на уровне хранения, без разбивки по типам данных. |
| [Linear](supplement/linear.json) | 5 | 6 | [Linear Mobile](https://linear.app/mobile) прямо называет нативные Swift и Kotlin, но не фреймворк Android. [Описание редизайна 2024 года](https://linear.app/now/how-we-redesigned-the-linear-ui) связывает Electron с macOS и Windows, дополняя сведения о первом выпуске для Mac. |
| [LinkedIn](supplement/linkedin.json) | 4 | 7 | [Индекс вакансий](https://www.linkedin.com/blog/engineering/search/reimagining-linkedins-search-stack) работает на GPU. В Venice лежат векторы фраз для пояснений в поиске людей и векторы профилей для [Hiring Assistant](https://www.linkedin.com/blog/engineering/ai/semantic-search-for-ai-agents-at-scale-retrieval-and-ranking-for-linkedins-hiring-assistant). [FishDB и Rust](https://www.linkedin.com/blog/engineering/infrastructure/fishdb-a-generic-retrieval-engine-for-scaling-linkedins-feed) относятся к индексу ленты. |
| [Meta](supplement/meta.json) | 4 | 11 | [WhatsCode](https://arxiv.org/html/2512.05314v1) разделяет Android (Java/Kotlin), iOS (Swift/Objective-C), веб (JavaScript/Flow) и сервер WhatsApp (Erlang/Hack/C++). [Общее хранилище на Raft и RocksDB](https://arxiv.org/html/2612.21445v1) не идентифицировано как база сообщений. [Wear OS](https://developer.android.com/static/events/dev-summit/talks/lessons-from-whatsapps-wear-os-journey.txt) — отдельный клиент. |
| [Microsoft](supplement/microsoft.json) | 5 | 7 | В [новом Outlook для Windows](https://learn.microsoft.com/en-us/microsoft-365-apps/outlook/overview-new-outlook-windows) WebView2 лежит в основе оболочки, а не только отдельных функций. [Компонент чата Teams](https://github.com/microsoft/fluentui-contrib/blob/main/packages/react-chat/README.md) использует React и Fluent UI. [Сборка Word](https://devblogs.microsoft.com/cppblog/integrating-c-header-units-into-office-using-msvc-3-n/) подтверждает C++ и MSVC, но не язык всех модулей Office. |
| [Netflix](supplement/netflix.json) | 4 | 6 | [TVUI](https://portal.gitnation.org/contents/my-adventure-of-learning-tvui) использует React с виджетами, а не HTML. Это не доказательство React Native. [GenPage](https://arxiv.org/html/2606.31031v2) и [GenRec](https://arxiv.org/html/2608.10257v1) проверяли в отдельных A/B-тестах. |
| [Notion](supplement/notion.json) | 3 | 7 | На [Android](https://www.notion.com/blog/notion-on-android-is-now-more-than-twice-as-fast-to-launch) главная вкладка построена на Jetpack Compose, а веб-часть общается с нативным кодом через Message Ports. Данные блоков для Home и Search хранятся в SQLite. Место хранения очереди правок этим не установлено. |
| [OpenAI](supplement/openai.json) | 4 | 7 | В [Codex 0.171.0](https://raw.githubusercontent.com/openai/codex/rust-v0.171.0/codex-rs/app-server-client/README.md) TUI и exec уже используют встроенный App Server. Ответы сохраняют структуру JSON-RPC, но передаются внутри процесса, не через JSONL. [Python и Jupyter](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) относятся к анализу данных в ChatGPT. |
| [Pinterest](supplement/pinterest.json) | 4 | 7 | [Интервью Android-команды](https://www.infoq.com/news/2018/10/kotlin-pinterest/) уточняет первые задачи на Kotlin и сохранение Java. [Texture](https://texturegroup.org/) подтверждён для прежней переработки iOS. [Описание миграции на GraphQL](https://graphql.org/conf/2025/schedule/e80e32b1285a7c9a8c591a34f5e3ce1d) не называет конкретные разделы сайта. |
| [Reddit](supplement/reddit.json) | 4 | 6 | [Интервью 2025 года](https://newsletter.pragmaticengineer.com/p/building-reddits-ios-and-android) подтверждает начало перехода с SliceKit на SwiftUI, не завершение. [Vertex AI Search](https://www.prnewswire.com/news-releases/google-cloud-powers-part-of-reddit-answers-on-platform-search-experiences-with-generative-ai-302423847.html) обслуживал часть Answers. [Индекс комментариев Solr](https://archive.haystackconf.com/us2024/talk-4) и [испытания Solr LTR](https://archive.haystackconf.com/files/slides/haystackUS24/Turnbull%20Learning%20to%20Rank%20at%20Reddit%20-%20Project%20Retro.pdf) — разные задачи. |
| [Shopify](supplement/shopify.json) | 5 | 9 | [Tap to Pay в POS на Android](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/payment-management/tap-to-pay-android) требует NFC; для обработки платежей указан Stripe. [Checkout Kit](https://raw.githubusercontent.com/Shopify/checkout-kit/main/README.md) поддерживает React Native и SwiftUI. Это не свидетельство завершённой миграции POS. |
| [Slack](supplement/slack.json) | 4 | 6 | [TypeScript](https://slack.engineering/typescript-at-slack/) описан для настольного клиента в 2017 году, [React](https://slack.engineering/how-slack-rebuilt-notifications/) — для настроек уведомлений. [Репозиторий Circuit](https://raw.githubusercontent.com/slackhq/circuit/main/docs/index.md) сообщает об использовании в Slack, не называя конкретное приложение. |
| [Spotify](supplement/spotify.json) | 5 | 10 | [Справка](https://support.spotify.com/us/article/audio-quality/) разделяет AAC в веб-плеере и FLAC в режиме Lossless на мобильных и настольных клиентах. [Annoy](https://engineering.atspotify.com/introducing-voyager-spotifys-new-nearest-neighbor-search-library) связывают с Discover Weekly и Home. [Сборка Swift](https://engineering.atspotify.com/2019/10/when-in-rome-how-spotify-halved-build-times-with-just-one-script) описана для Spotify for Artists на iOS в 2019 году. |
| [Stripe](supplement/stripe.json) | 5 | 9 | [Встроенный Checkout](https://docs.stripe.com/checkout/embedded/quickstart.md) работает в iframe. [Хук Terminal](https://raw.githubusercontent.com/stripe/stripe-terminal-react-native/master/src/hooks/useStripeTerminal.tsx) написан на TypeScript для React Native. [SwiftUI](https://raw.githubusercontent.com/stripe/stripe-ios/master/StripePaymentSheet/StripePaymentSheet/Source/PaymentSheet/PaymentSheet+SwiftUI.swift) подтверждён для выбора способа оплаты в iOS SDK, не для интерфейса Dashboard. |
| [Twitch](supplement/twitch.json) | 3 | 5 | У [встраиваемого плеера](https://dev.twitch.tv/docs/embed/video-and-clips/) есть JavaScript API и метрика задержки эфира. [Доклад 2018 года](https://milehigh.hosting2.acm.org/files/mhv2018/pdf/day2/2_04_Shen.pdf) описывает передачу частей сегмента по HTTP, но не доказывает применение Apple LL-HLS. |
| [Uber](supplement/uber.json) | 5 | 9 | [DeepETT](https://www.uber.com/us/en/blog/scaling-real-time-traffic/) прогнозирует время проезда по участку дороги. Для [рекомендаций Eats](https://www.uber.com/us/en/blog/next-gen-restaurant-recommendation/) описаны обучение на PyTorch и преобразование ONNX в TensorRT. Общий [стек Android](https://dpe.org/files/sessions/2022/Mobile_Developer_Productivity_at_Scale__Ty_Smith.pdf) нельзя целиком приписать каждому клиенту. |
| [Vercel](supplement/vercel.json) | 5 | 9 | [Multi-Zones и Turborepo](https://vercel.com/blog/how-vercel-adopted-microfrontends) описаны для vercel.com. [Rust](https://vercel.com/blog/vercel-functions-are-now-faster-and-powered-by-rust) ускоряет запуск функций Node.js. Упоминания S3 и SQS относятся к [схеме 2023 года](https://vercel.com/blog/behind-the-scenes-of-vercels-infrastructure), а не к подтверждённой текущей архитектуре CDN. |
| **Итого** | **106** | **188** | |

<a id="checks"></a>
## Как проверяли и где остаётся неопределённость

- **Единица учёта** — одна задача компонента по одному источнику с указанием продукта и платформы, если они известны. Например, одна статья о Colossus называет три продукта, поэтому ему соответствуют три записи. Повтор технологии сам по себе не означает повтор задачи. Два URL могут относиться к одному выступлению, как страница и слайды Haystack; число URL не равно числу независимых подтверждений.
- **Сравнение с первыми раундами.** У 106 адресов нет пересечений с 281 исходным URL после нормализации домена, завершающего слеша, параметров запроса и ряда вариантов адресов GitHub и arXiv. Отдельно сравнили цитаты и пересечения по продукту, платформе и технологии. Приоритет у источника с явной привязкой к компоненту. Из 106 материалов 15 — файлы и страницы репозиториев GitHub, на них основана 21 запись. Ветки `main`, `master` и `canary` могут измениться.
- **Цитаты.** При сборе проверяли текст источника, а не фрагмент поисковой выдачи. При сверке цитат учитывали различия в пробелах и разметке. Из трёх PDF текст извлекли через PDFKit.
- **Версии и даты.** `documented` (179 записей) означает применение в описанных условиях, включая тесты и ограниченный доступ. `historical` (9) отмечает прежнюю реализацию. Дата относится к материалу или версии, а не к запуску технологии; у 30 материалов дата не установлена. Упоминание в отчёте автора, анонсе доклада или описании эксперимента не равнозначно подтверждению массового внедрения.
- **Пример проверки миграции.** В [Back to Native](https://shopify.engineering/back-to-native) Shopify сообщает о выпуске нативного Shop, отдельно описывает работу над Shopify app и планы по другим приложениям. Это не отменяет [свидетельство о React Native в POS](products/shopify.json) и не доказывает, что POS уже переведён. Анонс использован для сверки, а не как дополнительная запись в итогах.

<a id="reddit-links"></a>
## Вопросы с Reddit — не доказательства

При открытии ссылок вместо текста обсуждений и комментариев возвращалась оболочка Reddit или проверка «Prove your humanity». Ни один пост не засчитан как источник. Ниже — вопросы для проверки, сформулированные по результатам поиска, а не пересказ ответов пользователей. Там, где удалось найти подтверждение вне Reddit, оно приведено в таблице выше.

<details>
<summary>31 ссылка на обсуждения по 25 компаниям</summary>

- Airbnb · [r/Kotlin](https://www.reddit.com/r/Kotlin/comments/8sbw9v/airbnb_is_migrating_from_react_native_to_kotlin/) — В каких частях мобильного клиента применяются Kotlin и Swift?
- Canva · [r/canva](https://www.reddit.com/r/canva/comments/1sak3w5/a_round_of_applause_for_the_canvas_team/) — Используется ли Electron на десктопе?
- Cloudflare · [r/CloudFlare](https://www.reddit.com/r/CloudFlare/comments/1u7t01v/how_to_change_the_node_version_in_cloudflare_pages/) — Как выбирается версия Node.js при сборке Pages?
- Datadog · [r/datadog](https://www.reddit.com/r/datadog/comments/91hezx/custom_agent_check_help/) — Чем пользовательская проверка Agent отличается от встроенной?
- Discord · [r/discordapp](https://www.reddit.com/r/discordapp/comments/ya1lk5/av1_support_for_nonnvidia_gpus/) — Подтверждён ли AV1 для видеокарт других производителей?
- Dropbox · [r/dropbox](https://www.reddit.com/r/dropbox/comments/1no3cnx/iphone_camera_upload_working_too_well/) — Как работает фоновая загрузка фотографий на iPhone?
- Figma · [r/FigmaDesign](https://www.reddit.com/r/FigmaDesign/comments/t8cx0y/whats_the_difference_with_the_figma_beta_desktop/) — Совпадают ли оболочки бета-версии и стабильного Desktop?
- GitHub · [r/devops](https://www.reddit.com/r/devops/comments/1kjypf8/looking_for_feedback_on_github_actions_runner/) — Где запускаются управляемые задания Ubuntu?
- GitHub · [r/GithubCopilot](https://www.reddit.com/r/GithubCopilot/comments/1ko4atq/has_anyone_had_luck_with_the_copilot_extension/) — Как расширение Xcode связано с приложением Copilot?
- Google · [r/webdev](https://www.reddit.com/r/webdev/comments/cdj4j9/what_is_youtube_made_of/) — Есть ли подтверждение Polymer в современном YouTube?
- Google · [r/Android](https://www.reddit.com/r/Android/comments/1fqebem/gemini_in_the_gmail_app_will_now_provide/) — Использует ли Gmail Gemini для контекстных ответов?
- Linear · [r/Linear](https://www.reddit.com/r/Linear/comments/1266ifu/is_there_ios_app_for_linear/) — Есть ли официальный нативный клиент iOS?
- LinkedIn · [r/AppDevelopers](https://www.reddit.com/r/AppDevelopers/comments/1ug0lhh/ever_wondered_how_giant_apps_like_duolingo_and/) — Что известно об интерфейсе LinkedIn на мобильных устройствах?
- Meta · [r/programming](https://www.reddit.com/r/programming/comments/qfbs22/how_whatsapp_scaled_to_1_billion_users_with_only/) — Использует ли сервер WhatsApp Erlang?
- Microsoft · [r/MicrosoftTeams](https://www.reddit.com/r/MicrosoftTeams/comments/1cx2lse/new_teams_is_the_same_as_the_old_teams/) — Какие компоненты нового Teams отличаются от старого?
- Netflix · [r/netflix](https://www.reddit.com/r/netflix/comments/91bvk0/does_anyone_has_the_new_tvinterface_already/) — Использует ли ТВ-клиент React?
- Notion · [r/nextjs](https://www.reddit.com/r/nextjs/comments/12qjgfl/native_nextjs_mobile_apps_with_webview/) — Есть ли в клиенте нативные экраны помимо WebView?
- OpenAI · [r/appledevelopers](https://www.reddit.com/r/appledevelopers/comments/1rtuivo/wkwebview_for_ai_chat_markdown_rendering_in_swift/) — Использует ли ChatGPT для iOS WKWebView для Markdown?
- Pinterest · [r/Pinterest](https://www.reddit.com/r/Pinterest/comments/1jze0ap/website_or_desktop_app/) — Что представляет собой настольная версия Pinterest?
- Reddit · [r/webdev](https://www.reddit.com/r/webdev/comments/1k61hky/what_framework_does_reddit_use_for_the_frontend/) — На чём построен веб-клиент?
- Reddit · [r/RedditEng](https://www.reddit.com/r/RedditEng/comments/1ton21v/automating_web_component_dependency_management_on/) — Использует ли Reddit.com LitElement?
- Reddit · [r/RedditEng](https://www.reddit.com/r/RedditEng/comments/1btowiw/rewriting_home_feed_on_android_ios/) — Как устроена новая лента на iOS?
- Reddit · [r/RedditEng](https://www.reddit.com/r/RedditEng/comments/1efartq/bringing_learning_to_rank_to_reddit_search/) — Как применялся Solr LTR?
- Shopify · [r/programming](https://www.reddit.com/r/programming/comments/1wcotkh/native_is_now_the_future_of_mobile_at_shopify/) — Завершена ли нативная миграция именно POS?
- Slack · [r/Slack](https://www.reddit.com/r/Slack/comments/1759jvh/why_use_slacks_electron_app/) — Чем настольное приложение отличается от браузерного?
- Spotify · [r/spotify](https://www.reddit.com/r/spotify/comments/qt1iyw/spotify_streaming_audio_format_changed/) — Для каких клиентов подтверждён AAC?
- Stripe · [r/reactnative](https://www.reddit.com/r/reactnative/comments/1nw7ude/how_to_implement_striptap_to_pay_integration_in/) — Как поддерживается Tap to Pay в React Native?
- Twitch · [r/Twitch](https://www.reddit.com/r/Twitch/comments/1b47n89/is_it_normal_to_get_a_delay_between_real_movement/) — Каким способом снижали задержку эфира?
- Uber · [r/uber](https://www.reddit.com/r/uber/comments/s1mt5i/which_map_api_does_uber_user_for_drivers/) — Какой API отрисовывает карту Driver?
- Vercel · [r/nextjs](https://www.reddit.com/r/nextjs/comments/qrri4s/where_is_my_serverside_rendering_ssr_app_hosted/) — Что именно Vercel размещает в AWS?
- Vercel · [r/reactnative](https://www.reddit.com/r/reactnative/comments/1p93ix9/this_week_in_react_260_vercel_v0_worklets_skia/) — Что известно о стеке v0 за пределами iOS?

</details>

<a id="components"></a>
## Все записи по компонентам

Раскройте компанию, чтобы увидеть задачи и источники. Знак «—» означает, что источник не позволяет надёжно указать продукт или платформу. «История» отмечает прежнюю реализацию. Для остальных записей действуют условия и даты источников.

<details>
<summary>Airbnb · 8</summary>

[Цитаты и даты](supplement/airbnb.json) · [Первые раунды](products/airbnb.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Airbnb Homes · iOS | Календарь доступности жилья | HorizonCalendar | Показывать доступные для проживания даты в календаре объявления. | [airbnb.tech · б/д](https://airbnb.tech/opensource/horizoncalendar/) |
| Airbnb Experiences · iOS | Выбор даты при бронировании | HorizonCalendar | Дать гостю выбрать дату впечатления при оформлении бронирования. | [airbnb.tech · б/д](https://airbnb.tech/opensource/horizoncalendar/) |
| Airbnb Experiences · iOS | Расписание организатора | HorizonCalendar | Отображать календарь, в котором организатор управляет расписанием впечатлений. | [airbnb.tech · б/д](https://airbnb.tech/opensource/horizoncalendar/) |
| Airbnb · Android | Передача данных между экранами Trio | Kotlin, Trio Props | Передавать дочерним экранам данные и функции обратного вызова от родительского экрана в типизированном классе данных. | [airbnb.tech · 2024-04-11](https://airbnb.tech/mobile/introducing-trio-part-iii/) |
| Airbnb · iOS | Прокрутка главного экрана поиска | Swift, @Equatable | Генерировать сравнение свойств представлений макросом Swift, чтобы при прокрутке реже перерисовывать неизменившиеся части экрана поиска. | [airbnb.tech · 2025-08-11](https://airbnb.tech/mobile/understanding-and-improving-swiftui-performance/) |
| Airbnb · iOS | Статический анализ экранов SwiftUI | SwiftLint, SwiftSyntax | Разбирать код представления и измерять его сложность, чтобы выявлять компоненты, которые стоит разделить на более мелкие. | [airbnb.tech · 2025-08-11](https://airbnb.tech/mobile/understanding-and-improving-swiftui-performance/) |
| Airbnb · — | Поиск на карте — вид меток | Tiered user attention | В эксперименте выделять наиболее вероятные бронирования метками с ценой, а остальные объявления показывать уменьшенными метками без цены. | [airbnb.tech · 2026-02-25](https://airbnb.tech/ai-ml/improving-search-ranking-for-maps/) |
| Airbnb · — | Поиск на карте — выбор центра | Discounted user attention | В эксперименте выбирать центр карты из нескольких точек так, чтобы объявления с наибольшей вероятностью бронирования оказались ближе к центру экрана. | [airbnb.tech · 2026-02-25](https://airbnb.tech/ai-ml/improving-search-ranking-for-maps/) |

**Что не установлено**

- Документация календаря не датирована и не подтверждает использование HorizonCalendar для Services или сохранение реализации после перезапуска Experiences.
- Эксперименты с метками не устанавливают поставщика карт, движок отрисовки или применение алгоритмов в каждом направлении Airbnb.
- Алгоритмы ранжирования Services и Experiences остаются неподтверждёнными. Радиус выезда для Services — понятие модели данных, а не название технологии.

</details>

<details>
<summary>Canva · 6</summary>

[Цитаты и даты](supplement/canva.json) · [Первые раунды](products/canva.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Canva · Desktop | Настольное приложение | Electron | Использовать Electron как платформу настольного клиента Canva. | [electronjs.org · б/д](https://www.electronjs.org/docs/latest/why-electron) |
| Canva Editor · Web | Встроенные приложения | JavaScript, iframe | Загружать JavaScript-код приложения в отдельный фрейм внутри редактора. | [canva.dev · 2023-07-28](https://www.canva.dev/blog/engineering/how-we-built-the-canva-apps-sdk/) |
| Canva Editor · Web | Вызовы функций редактора из приложений | Canva Apps SDK, Message Bus | Передавать вызовы API по шине сообщений контроллеру, который отделяет интерфейс приложений от внутренней реализации функций редактора. | [canva.dev · 2023-07-28](https://www.canva.dev/blog/engineering/how-we-built-the-canva-apps-sdk/) |
| — · — | Общий канал совместной работы | RSocket, WebSockets | Объединять потоки обновлений разных сервисов в одном соединении WebSocket, сохраняя отдельный канал для каждого потока. | [canva.dev · 2021-05-27](https://www.canva.dev/blog/engineering/enabling-real-time-collaboration-with-rsocket/) |
| — · Client | Клиентская обработка потоков обновлений | JavaScript, RSocket-JS, RxJS | Преобразовывать потоки Flowable из RSocket-JS в Observable для обработки средствами RxJS. | [canva.dev · 2021-05-27](https://www.canva.dev/blog/engineering/enabling-real-time-collaboration-with-rsocket/) |
| Canva · Web | Фильтры изображений | WebGL | Применять визуальные фильтры к изображениям в браузере. | [canva.dev · 2017-12-04](https://www.canva.dev/blog/engineering/alpha-blending-and-webgl/) |

**Что не установлено**

- Документация Electron упоминает Canva, но не разделяет версии клиента для macOS и Windows и не описывает нативные модули.
- Публикация о RSocket не устанавливает, какие каналы конкретных продуктов, в том числе Whiteboards и Docs, используют этот протокол.
- Статья 2017 года подтверждает WebGL для фильтров изображений, а не для отрисовки всего дизайна или предпросмотра видео.

</details>

<details>
<summary>Cloudflare · 7</summary>

[Цитаты и даты](supplement/cloudflare.json) · [Первые раунды](products/cloudflare.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Cloudflare Pages · Backend | Сборка сайта — этапы задания | Kubernetes | Последовательно запускать три контейнера для клонирования репозитория, сборки проекта и выгрузки файлов. Контейнеры обмениваются файлами через общий том. | [blog.cloudflare.com · 2023-05-17](https://blog.cloudflare.com/moderizing-cloudflare-pages-builds-toolbox/) |
| Cloudflare Pages · Backend | Сборка сайта — журналы | Cloudflare Workers, Cloudflare Durable Objects | Направлять записи общего сборщика журналов по метке сборки в соответствующий экземпляр Durable Object для показа в панели управления. | [blog.cloudflare.com · 2023-05-17](https://blog.cloudflare.com/moderizing-cloudflare-pages-builds-toolbox/) |
| Cloudflare Pages · Backend | Сборка сайта — среда выполнения | gVisor | Запускать команды сборки проекта в контейнере на инфраструктуре Pages. | [developers.cloudflare.com · 2026-11-28](https://developers.cloudflare.com/pages/configuration/build-image/) |
| Cloudflare Pages · Backend | Сборка сайта — версия Node.js | Node.js | Закреплять версию Node.js для конкретного проекта через NODE_VERSION, .node-version или .nvmrc вместо версии из образа по умолчанию. | [developers.cloudflare.com · 2026-11-28](https://developers.cloudflare.com/pages/configuration/build-image/) |
| Cloudflare D1 · Backend | Чтение с реплик | D1 Sessions API | При включённой репликации читать с реплик с сохранением последовательной согласованности в сеансе. Без Sessions API все запросы обслуживает основная база. | [developers.cloudflare.com · 2026-12-08](https://developers.cloudflare.com/d1/best-practices/read-replication/) |
| Cloudflare R2 · Backend | Local Uploads — очередь репликации | Cloudflare Queues | Распределять задания фонового копирования объекта между очередями региона назначения и регулировать скорость обработки. | [blog.cloudflare.com · 2026-02-03](https://blog.cloudflare.com/r2-local-uploads/) |
| Cloudflare R2 · Backend | Local Uploads — перенос данных | Cloudflare Workers | После локальной загрузки копировать сами данные в регион бакета по заданию службы опроса очередей, затем обновлять метаданные объекта. | [blog.cloudflare.com · 2026-02-03](https://blog.cloudflare.com/r2-local-uploads/) |

**Что не установлено**

- Схема из трёх контейнеров и маршрутизация журналов описаны при обновлении Pages в 2023 году. Документация образа подтверждает gVisor, но не всю внутреннюю схему версии v3.
- Репликация чтения в D1 включается отдельно для каждой базы. Использование Sessions API само по себе не означает, что реплики включены.
- Перенос объектов между регионами описан для открытой бета-версии Local Uploads, а не для всех загрузок R2. Движок хранения содержимого объектов не назван.

</details>

<details>
<summary>Datadog · 6</summary>

[Цитаты и даты](supplement/datadog.json) · [Первые раунды](products/datadog.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Datadog RUM · Web | Session Replay — запись в браузере | rrweb, DOM, CSS | Сохранять снимок DOM и стилей страницы вместе с событиями и их временными метками для последующего воспроизведения. | [docs.datadoghq.com · б/д](https://docs.datadoghq.com/session_replay/) |
| Datadog RUM · Web | Session Replay — сжатие записей | Web Workers | Сжимать данные перед отправкой в отдельном потоке, снижая нагрузку на поток интерфейса браузера. | [docs.datadoghq.com · б/д](https://docs.datadoghq.com/session_replay/) |
| Datadog RUM · Mobile | Session Replay — запись мобильного интерфейса | RUM Mobile SDK | Представлять экран набором прямоугольников и при изменении интерфейса обычно передавать только обновлённые элементы. | [docs.datadoghq.com · б/д](https://docs.datadoghq.com/session_replay/) |
| Datadog Agent · Linux | Встроенная проверка memory — память и подкачка | Go, gopsutil | Получать объём доступной и занятой памяти, использование подкачки и объём обмена со swap. | [GitHub · 2026-12-30](https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/memory/memory_nix.go) |
| Datadog Agent · Linux | Встроенная проверка memory — нехватка памяти | procfs | При включённой настройке collect_memory_pressure читать из vmstat счётчики остановок выделения памяти и сканирования страниц. | [GitHub · 2026-12-30](https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/memory/memory_nix.go) |
| Datadog Agent · Linux | Встроенная проверка cpu | Go, gopsutil | По разнице показаний процессорного времени между запусками проверки вычислять доли времени для пользовательского и системного кода, ожидания ввода-вывода и простоя. | [GitHub · 2026-12-30](https://raw.githubusercontent.com/DataDog/datadog-agent/f76d09adcdd9193ac702b707a41cf1d00d52609a/pkg/collector/corechecks/system/cpu/cpu/cpu.go) |

**Что не установлено**

- Библиотеки и способы записи Session Replay относятся к клиентским SDK. В частности, rrweb подтверждён для браузера, а не для мобильных приложений или серверного хранения.
- Дата исходников Agent — дата закреплённого коммита, а не выпуска агента. Проверки cpu и memory подтверждают использование Go на Linux, но не определяют язык остальных проверок.

</details>

<details>
<summary>Discord · 7</summary>

[Цитаты и даты](supplement/discord.json) · [Первые раунды](products/discord.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Discord Desktop · Desktop | Phoenix — ранний доступ Nitro | Rust | Повысить производительность настольного клиента в экспериментальной версии Phoenix, которую участники Nitro могут включить в настройках. | [discord.com · 2026-12-14](https://discord.com/blog/discord-patch-notes-december-14-2026) |
| Discord Mobile · iOS | Phoenix — ранний доступ Nitro | Rust | Предоставить участникам Nitro на iOS переписанный клиент Phoenix для раннего тестирования улучшений производительности. | [discord.com · 2026-12-14](https://discord.com/blog/discord-patch-notes-december-14-2026) |
| Discord Mobile · Android | Phoenix — ранний доступ Nitro | Rust | Предоставить участникам Nitro на Android переписанный клиент Phoenix для раннего тестирования улучшений производительности. | [discord.com · 2026-12-14](https://discord.com/blog/discord-patch-notes-december-14-2026) |
| Discord Desktop · Linux | Автоматическое обновление клиента | Rust, bsdiff | Устанавливать клиент в домашний каталог и при обновлении загружать только двоичные различия между версиями файлов. | [discord.com · 2026-11-12](https://discord.com/blog/discord-linux-a-year-of-upgrades) |
| Go Live · Linux | Захват окна или экрана | Wayland, PipeWire, xdg-desktop-portal | Получать через PipeWire кадры экрана или отдельного окна, выбранного пользователем в системном диалоге Wayland. | [discord.com · 2026-11-12](https://discord.com/blog/discord-linux-a-year-of-upgrades) |
| Go Live · Linux | Аппаратное кодирование трансляции | VA-API, NVENC | Кодировать кадры на поддерживаемых графических процессорах Intel и AMD через VA-API, а на NVIDIA — через NVENC. | [discord.com · 2026-11-12](https://discord.com/blog/discord-linux-a-year-of-upgrades) |
| Go Live · Desktop | Трансляции UHD на GeForce RTX 40 | AV1, NVIDIA GeForce RTX 40 Series | Кодировать и декодировать трансляции AV1 на настольных компьютерах с видеокартами GeForce RTX 40, чтобы передавать видео 4K при меньшем битрейте. | [discord.com · 2023-02-21](https://discord.com/blog/discord-update-february-20-2023-changelog) |

**Что не установлено**

- В декабре 2026 года Phoenix можно было включить в рамках раннего доступа Nitro. Это не подтверждает замену Electron или React Native у всех пользователей и не описывает стек отдельных экранов.
- Для AV1 подтверждена серия GeForce RTX 40 без указания ОС. Поддержка VA-API и NVENC в Linux сама по себе не устанавливает доступность AV1 или HEVC на конкретной видеокарте.

</details>

<details>
<summary>Dropbox · 6</summary>

[Цитаты и даты](supplement/dropbox.json) · [Первые раунды](products/dropbox.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Dropbox · iOS | Camera uploads — фоновое обновление | Background App Refresh | Разрешать Dropbox фоновую автозагрузку снимков через системную настройку iOS. Это условие работы функции, а не гарантия немедленной отправки. | [help.dropbox.com · 2025-02-14](https://help.dropbox.com/create-upload/upload-not-working-in-background) |
| Dropbox · macOS | Интеграция файлов по требованию | Apple File Provider API | Открывать в сторонних приложениях файлы, которые хранятся только в облаке, в версии клиента Dropbox на File Provider. | [help.dropbox.com · 2025-11-13](https://help.dropbox.com/installs/dropbox-for-macos-support) |
| Dropbox Dash · — | Поиск — автоматическая оценка релевантности | gpt-oss-120b | Оценивать соответствие документа поисковому запросу по шкале от 1 до 5 при массовой разметке пар запрос–документ. | [dropbox.tech · 2026-03-17](https://dropbox.tech/machine-learning/optimizing-dropbox-dash-relevance-judge-with-dspy) |
| Dropbox Dash · — | Поиск — настройка модели оценки | DSPy, GEPA | Подбирать инструкции для модели по расхождениям между её оценками релевантности и оценками разметчиков. | [dropbox.tech · 2026-03-17](https://dropbox.tech/machine-learning/optimizing-dropbox-dash-relevance-judge-with-dspy) |
| — · Backend | Magic Pocket — уплотнение L2 | Dynamic Programming | Подбирать группу слабо заполненных томов так, чтобы оставшиеся данные почти полностью заполнили один новый том. | [dropbox.tech · 2026-04-02](https://dropbox.tech/infrastructure/improving-storage-efficiency-in-magic-pocket-our-immutable-blob-store) |
| — · Backend | Magic Pocket — уплотнение L3 | Live Coder | Потоком переносить оставшиеся данные с самых пустых томов в новые и освобождать каждый исходный том сразу после опустошения. | [dropbox.tech · 2026-04-02](https://dropbox.tech/infrastructure/improving-storage-efficiency-in-magic-pocket-our-immutable-blob-store) |

**Что не установлено**

- Справка подтверждает фоновую автозагрузку на iOS, но не называет библиотеку планирования заданий и не датирует переход на Swift. Переход на File Provider в macOS описан как необязательный.
- В Dash модель gpt-oss-120b оценивает релевантность документов. Это не доказывает её использование для генерации ответов пользователям.
- Статья 2026 года уточняет механизмы уплотнения Magic Pocket, но не подтверждает прежнее устройство индексов и не перечисляет продукты, которые их используют.

</details>

<details>
<summary>Figma · 7</summary>

[Цитаты и даты](supplement/figma.json) · [Первые раунды](products/figma.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Figma Desktop · Desktop | Настольный клиент Figma | Electron | Запускать веб-приложение Figma в кроссплатформенной настольной оболочке. | [figma.com · 2017-06-29](https://www.figma.com/blog/introducing-browserview-for-electron/) |
| Figma Desktop · Desktop | Встраивание веб-приложения в Figma Desktop 2.0 | BrowserView | **История.** Встраивать содержимое в иерархию окон операционной системы вместо элемента webview в DOM. | [figma.com · 2017-06-29](https://www.figma.com/blog/introducing-browserview-for-electron/) |
| Figma Make · Web | Сборка прототипов первой версии | esbuild | **История.** Собирать исходный код прототипа в браузере до переноса сборок на сервер. | [figma.com · 2026-12-15](https://www.figma.com/blog/how-we-brought-code-to-the-figma-platform/) |
| Figma Make · Backend | Восстановление рабочей копии | Git | Сохранять промежуточные правки во временном индексе для восстановления файлов без публикации коммита в репозитории пользователя. | [figma.com · 2026-12-15](https://www.figma.com/blog/how-we-brought-code-to-the-figma-platform/) |
| Figma Make · Backend | Подготовка среды проекта | mise | Устанавливать версии инструментов, указанные в проекте, перед его запуском. | [figma.com · 2026-12-15](https://www.figma.com/blog/how-we-brought-code-to-the-figma-platform/) |
| Figma Make · — | Визуальное редактирование отступов | React, JSX, Tailwind CSS | Находить в JSX выбранный элемент и менять класс отступа Tailwind без обращения к агенту для поддерживаемых правок. | [figma.com · 2026-12-15](https://www.figma.com/blog/how-we-brought-code-to-the-figma-platform/) |
| Figma Slides · — | Обновление диаграмм | Figma agent, CSV | Обновлять существующую диаграмму на слайде по данным из приложенного CSV-файла. | [figma.com · 2026-11-23](https://www.figma.com/blog/introducing-figma-agent-in-figjam-and-slides/) |

**Что не установлено**

- Публикация о Figma Desktop 2.0 не устанавливает, как реализовано встраивание веб-приложений в нынешних версиях клиента.
- React, JSX и Tailwind относятся к коду редактируемого проекта, а не обязательно к интерфейсу самого Make. Набор инструментов зависит от проекта.
- CSV — входные данные для агента Slides. Источник не раскрывает язык реализации или движок отрисовки слайдов.

</details>

<details>
<summary>GitHub · 12</summary>

[Цитаты и даты](supplement/github.json) · [Первые раунды](products/github.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| GitHub Actions · Linux | Пул управляемых исполнителей Linux | Amazon Web Services, Microsoft Azure | Автоматически распределять подходящие задания для двух- и четырёхъядерных исполнителей между двумя облаками в зависимости от доступных ресурсов. | [docs.github.com · б/д](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners) |
| GitHub Actions · Windows | Управляемые исполнители Windows | Azure Virtual Machines | Запускать задания Windows на виртуальных машинах Azure вне общего пула двух облаков для Linux. | [docs.github.com · б/д](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners) |
| GitHub Mobile · iOS | Тестирование модулей приложения | GitHub Actions, macOS, Apple M1 | Параллельно собирать и тестировать модули клиента iOS в отдельных заданиях на исполнителях macOS с процессорами M1. | [github.blog · 2024-06-03](https://github.blog/engineering/infrastructure/how-github-reduced-testing-time-for-ios-apps-with-new-runner-features/) |
| GitHub Mobile · iOS | Измерение времени сборки и тестов | xcodebuild | Выполнять сборку модулей и запуск тестов раздельно, чтобы выявлять медленные модульные тесты независимо от времени компиляции. | [github.blog · 2024-06-03](https://github.blog/engineering/infrastructure/how-github-reduced-testing-time-for-ios-apps-with-new-runner-features/) |
| GitHub Copilot · macOS | Окно настроек приложения Copilot for Xcode | Swift, SwiftUI | Описать окно настроек приложения для Xcode как сцену SwiftUI с контейнером вкладок. | [GitHub · б/д](https://raw.githubusercontent.com/github/CopilotForXcode/main/Copilot%20for%20Xcode/App.swift) |
| GitHub Copilot · macOS | Фон окна настроек Copilot for Xcode | AppKit, SwiftUI | Встроить системное представление NSVisualEffectView в фон окна SwiftUI через NSViewRepresentable. | [GitHub · б/д](https://raw.githubusercontent.com/github/CopilotForXcode/main/Copilot%20for%20Xcode/App.swift) |
| GitHub Copilot · Xcode | Связь расширения редактора с фоновой службой | XPC | Передавать содержимое редактора службе обработки и обновлять текст в Xcode по полученному ответу. | [GitHub · б/д](https://raw.githubusercontent.com/github/CopilotForXcode/main/DEVELOPMENT.md) |
| GitHub Copilot · Visual Studio Code | Сборка запросов Copilot Chat | TSX | Составлять сообщения из дерева компонентов и при превышении лимита токенов удалять сообщения с меньшим приоритетом. | [GitHub · б/д](https://raw.githubusercontent.com/microsoft/vscode-copilot-chat/main/CONTRIBUTING.md) |
| GitHub Mobile · iOS | Существующий интерфейс | UIKit | Строить часть экранов приложения. Автор отчёта о Primer указывает, что в клиенте остаётся много UIKit. | [cfahlbusch.com · б/д](https://cfahlbusch.com/primer-ios.html) |
| GitHub Mobile · iOS | Дизайн-система Primer iOS | SwiftUI, UIKit | Готовить пары визуальных компонентов для двух фреймворков. Описан пакет, а не переход всех экранов на SwiftUI. | [cfahlbusch.com · б/д](https://cfahlbusch.com/primer-ios.html) |
| GitHub Mobile · iOS | Подготовка релиза | GitHub Actions | Автоматизировать этапы еженедельного выпуска приложения. | [github.blog · 2022-01-12](https://github.blog/engineering/infrastructure/how-we-ship-github-mobile-every-week/) |
| GitHub Mobile · iOS | Сборка и тесты | fastlane | Собирать, тестировать, архивировать и загружать тестовую версию в TestFlight. | [github.blog · 2022-01-12](https://github.blog/engineering/infrastructure/how-we-ship-github-mobile-every-week/) |

**Что не установлено**

- В личном отчёте автора Primer подтверждён UIKit в GitHub Mobile для iOS. SwiftUI описан для пакета компонентов, а не для всех экранов. Окно Copilot for Xcode — другой продукт. Стек интерфейса Android не установлен.
- Мультиоблачный пул GitHub Actions применим лишь к подходящим управляемым исполнителям Linux. Документация не подтверждает использование Actions Runner Controller внутри этого пула.
- TSX относится к сборке запросов в расширении VS Code, а не к интерфейсу Copilot CLI или реализации общей среды агента.

</details>

<details>
<summary>Google · 8</summary>

[Цитаты и даты](supplement/google.json) · [Первые раунды](products/google.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Gmail · — | Контекстные ответы Smart Reply | Gemini | Предлагать несколько развёрнутых вариантов ответа с учётом всей переписки в цепочке писем. | [workspaceupdates.googleblog.com · 2024-09-26](https://workspaceupdates.googleblog.com/2024/09/contextual-smart-replies.html) |
| Gmail · — | AI Overviews — вопросы о почте | Gemini | Формировать краткий ответ на вопрос пользователя по содержимому писем при запуске функции для подписчиков Google AI Pro и Ultra в США. | [blog.google · 2026-01-08](https://blog.google/products-and-platforms/products/gmail/gmail-is-entering-the-gemini-era/) |
| Google Drive · — | Рекомендации файлов Quick Access | Deep Neural Networks | Оценивать релевантность файлов для главного экрана по истории действий в Drive, встречам в календаре и другим сигналам. | [research.google · 2017-03-10](https://research.google/blog/quick-access-in-drive-using-machine-learning-to-save-you-time/) |
| Google Drive · — | Базовая файловая система | Colossus | Обеспечивать распределённое хранение данных Drive на общей инфраструктуре Google. | [cloud.google.com · 2021-04-20](https://cloud.google.com/blog/products/storage-data-transfer/a-peek-behind-colossus-googles-file-system) |
| Gmail · — | Базовая файловая система | Colossus | Обеспечивать распределённое хранение данных Gmail на общей инфраструктуре Google. | [cloud.google.com · 2021-04-20](https://cloud.google.com/blog/products/storage-data-transfer/a-peek-behind-colossus-googles-file-system) |
| YouTube · — | Хранилище для узлов выдачи контента | Colossus | Предоставлять узлам выдачи контента YouTube доступ к общей файловой системе при обработке запросов. | [cloud.google.com · 2021-04-20](https://cloud.google.com/blog/products/storage-data-transfer/a-peek-behind-colossus-googles-file-system) |
| YouTube · Web | Загрузка компонентов страницы | JavaScript | По таблице соответствия компонентов и модулей загружать код для первого экрана одним запросом, а остальные модули откладывать. | [web.dev · 2022-10-20](https://web.dev/case-studies/better-youtube-web-part1) |
| YouTube · Web | Загрузка заставки видеоплеера | HTML, fetchpriority, preload | Заранее сообщать браузеру адрес изображения для заставки видео и задавать высокий приоритет его загрузки. | [web.dev · 2022-10-20](https://web.dev/case-studies/better-youtube-web-part1) |

**Что не установлено**

- Контекстные ответы Smart Reply и ответы на вопросы о почте — отдельные функции Gmail. Использование в них Gemini не устанавливает архитектуру автодополнения Smart Compose.
- Описание Quick Access относится к рекомендациям Drive в 2017 году. Оно не устанавливает модель ранжирования на современном главном экране.
- Colossus подтверждена как общая файловая система, но источник не разграничивает хранение писем, вложений и метаданных и не уточняет роль Spanner для каждого продукта.
- Оптимизации веб-клиента YouTube не подтверждают конкретный фреймворк интерфейса или устройство мобильных приложений.

</details>

<details>
<summary>Linear · 6</summary>

[Цитаты и даты](supplement/linear.json) · [Первые раунды](products/linear.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Linear Mobile · iOS, Android | Нативные мобильные клиенты | Swift, Kotlin | Реализовать нативные приложения для работы с задачами, уведомлениями и проектами на телефоне. | [linear.app · б/д](https://linear.app/mobile) |
| Linear · Web | Доступ с телефона и планшета | Progressive Web App (PWA) | Давать доступ к Linear через мобильный браузер без установки нативного приложения. | [linear.app · б/д](https://linear.app/docs/get-the-app) |
| Linear Desktop · Desktop | Открытие ссылок из браузера | Universal links | Открывать ссылки Linear в установленном настольном приложении, если пользователь включил эту настройку в веб-версии. | [linear.app · б/д](https://linear.app/docs/get-the-app) |
| Linear · — | Diffs: кэш рецензирования изменений | IndexedDB | Кэшировать данные рецензирования изменений кода. Команда исправила повторные ошибки кэша при недоступности IndexedDB. | [linear.app · 2026-08-20](https://linear.app/changelog/2026-08-20-coding-environments) |
| Linear API · — | Проверка описания шаблона | ProseMirror | Сверять поле descriptionData шаблона со схемой ProseMirror и отклонять узлы недопустимых типов. | [linear.app · 2026-03-24](https://linear.app/changelog/2026-03-24-introducing-linear-agent) |
| Linear Desktop · macOS, Windows | Оболочка приложения | Electron | Запускать настольный интерфейс с собственной навигацией. В статье о редизайне названы Windows и macOS. | [linear.app · 2024-03-28](https://linear.app/now/how-we-redesigned-the-linear-ui) |

**Что не установлено**

- Страница Linear Mobile называет Swift и Kotlin вместе, но не уточняет, есть ли общий код, и не называет фреймворк интерфейса Android.
- В 2024 году команда назвала Electron и описала навигацию для macOS и Windows. Это расширяет сведения о выпуске для Mac в 2019 году, но не устанавливает версию оболочки в последней сборке.
- Запись об IndexedDB относится к кэшу рецензирования в Diffs, а не ко всей локальной базе синхронизации. Проверка шаблонов по схеме ProseMirror не раскрывает устройство всех редакторов Linear.

</details>

<details>
<summary>LinkedIn · 7</summary>

[Цитаты и даты](supplement/linkedin.json) · [Первые раунды](products/linkedin.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| LinkedIn · iOS | Аналитика показов интерфейса | UIKit, MeasurableNode | Связывать обычные представления UIKit и виртуальные элементы разметки в одной иерархии, чтобы при учёте показов сохранять контекст карточек и разделов экрана. | [linkedin.com · 2026-11-12](https://www.linkedin.com/blog/engineering/analytics/building-view-agnostic-analytics-for-modern-ios-ui-systems) |
| LinkedIn Jobs · Backend | AI Job Search: индекс вакансий | GPU, k-Nearest Neighbors | Заранее вычислять векторы вакансий и при каждом запросе полным перебором индекса на GPU выбирать ближайшие вакансии по скалярному произведению. | [linkedin.com · 2026-01-21](https://www.linkedin.com/blog/engineering/search/reimagining-linkedins-search-stack) |
| LinkedIn Search · Backend | Поиск людей: пояснения к результатам | Venice | Хранить векторы фраз из разделов профиля, чтобы при поиске людей выбирать и показывать фрагменты, объясняющие совпадение с запросом. | [linkedin.com · 2026-01-21](https://www.linkedin.com/blog/engineering/search/reimagining-linkedins-search-stack) |
| LinkedIn Hiring Assistant · Backend | MUSE: поиск кандидатов | IVFPQ, Galene | Искать кандидатов по 2048-мерным векторам профилей в приближённом векторном индексе, совмещённом с фильтрацией по атрибутам и инвертированным индексом Galene. | [linkedin.com · 2026-06-11](https://www.linkedin.com/blog/engineering/ai/semantic-search-for-ai-agents-at-scale-retrieval-and-ranking-for-linkedins-hiring-assistant) |
| LinkedIn Hiring Assistant · Backend | MUSE: данные для ранжирования | Venice | Хранить полные 4096-мерные векторы профилей для модели, которая ранжирует найденных кандидатов. | [linkedin.com · 2026-06-11](https://www.linkedin.com/blog/engineering/ai/semantic-search-for-ai-agents-at-scale-retrieval-and-ranking-for-linkedins-hiring-assistant) |
| LinkedIn Feed · Backend | Распределение данных ленты | FishDB | Распределять записи ленты между разделами индекса по идентификатору участника, совершившего действие, и собирать лучшие результаты из разделов. | [linkedin.com · 2025-11-17](https://www.linkedin.com/blog/engineering/infrastructure/fishdb-a-generic-retrieval-engine-for-scaling-linkedins-feed) |
| LinkedIn Feed · Backend | Инвертированный индекс FishDB | Rust, DashMap | Хранить в памяти соответствия между терминами и списками идентификаторов документов, позволяя одновременно читать и обновлять индекс. | [linkedin.com · 2025-11-17](https://www.linkedin.com/blog/engineering/infrastructure/fishdb-a-generic-retrieval-engine-for-scaling-linkedins-feed) |

**Что не установлено**

- В статье про iOS раскрыт механизм измерения показов, а не полный стек отрисовки приложения. Упоминание SwiftUI как примера не подтверждает его внедрение.
- Индекс FishDB в описанном сценарии охватывает последние 30 дней активности. Он не определяет основное хранилище публикаций или архитектуру всех источников ленты.
- В поиске людей Venice хранит векторы фраз для пояснений, а в Hiring Assistant — векторы профилей для ранжирования. Эти применения не подтверждают хранение в Venice самих профилей.

</details>

<details>
<summary>Meta · 11</summary>

[Цитаты и даты](supplement/meta.json) · [Первые раунды](products/meta.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| WhatsApp · Wear OS | Библиотека клиентской логики | Kotlin Flow | Предоставлять приложению для часов доступ к общей с Android-телефоном логике WhatsApp через потоки данных, не подключая телефонный интерфейс. | [developer.android.com · 2026-10-30](https://developer.android.com/static/events/dev-summit/talks/lessons-from-whatsapps-wear-os-journey.txt) |
| WhatsApp · Wear OS | Список сообщений | Jetpack Compose, Material 3, TransformingLazyColumn | Сужать карточки сообщений у краёв круглого экрана при прокрутке, не применяя преобразование повторно к текстовому блоку внутри карточки. | [developer.android.com · 2026-10-30](https://developer.android.com/static/events/dev-summit/talks/lessons-from-whatsapps-wear-os-journey.txt) |
| WhatsApp · Wear OS | Уведомления о сообщениях | BridgingManager | Отключать дублирование уведомлений телефона после входа в приложение на часах и включать его снова после выхода. | [developer.android.com · 2026-10-30](https://developer.android.com/static/events/dev-summit/talks/lessons-from-whatsapps-wear-os-journey.txt) |
| Facebook · Android | Прокрутка ленты | Baseline Profiles | Заранее оптимизировать код, используемый при прокрутке ленты новостей Facebook. | [engineering.fb.com · 2025-10-01](https://engineering.fb.com/2025/10/01/android/accelerating-our-android-apps-with-baseline-profiles/) |
| Messenger · Android | Переход к переписке | Baseline Profiles | Ускорять открытие отдельного чата из списка переписок в Messenger. | [engineering.fb.com · 2025-10-01](https://engineering.fb.com/2025/10/01/android/accelerating-our-android-apps-with-baseline-profiles/) |
| Instagram · Android | Входящие сообщения Direct | Baseline Profiles | Снижать задержку при переходе из списка входящих сообщений Direct к конкретному диалогу. | [engineering.fb.com · 2025-10-01](https://engineering.fb.com/2025/10/01/android/accelerating-our-android-apps-with-baseline-profiles/) |
| WhatsApp · Android | Код приложения | Java, Kotlin | Разрабатывать Android-клиент в отдельной части монорепозитория. | [arxiv.org · 2025-12-04](https://arxiv.org/html/2512.05314v1) |
| WhatsApp · iOS | Код приложения | Swift, Objective-C | Разрабатывать iOS-клиент на двух языках. | [arxiv.org · 2025-12-04](https://arxiv.org/html/2512.05314v1) |
| WhatsApp · Web | Код веб-клиента | JavaScript, Flow | Разрабатывать и типизировать код веб-клиента. | [arxiv.org · 2025-12-04](https://arxiv.org/html/2512.05314v1) |
| WhatsApp · Backend | Серверная кодовая база | Erlang, Hack, C++ | Реализовывать серверные компоненты. Разбивка языков по конкретным службам не приведена. | [arxiv.org · 2025-12-04](https://arxiv.org/html/2512.05314v1) |
| WhatsApp · Backend | Общее хранилище «ключ — значение» | Erlang, Raft, RocksDB | Хранить данные во внутренней системе, общей для ряда сервисов. Тип хранимых данных не уточняется. | [arxiv.org · 2026-12-14](https://arxiv.org/html/2612.21445v1) |

**Что не установлено**

- В докладе WhatsApp описан клиент для Wear OS, а не интерфейс приложения на телефоне. Движок локальной базы часов не назван. Dagger использован в примерах вместо собственной системы внедрения зависимостей.
- Оптимизация прокрутки через Baseline Profiles не указывает, какой фреймворк отрисовывает ленту Facebook для Android.
- В статье 2026 года сказано, что большинство сервисов написано на Erlang. Общее хранилище на Raft и RocksDB не идентифицировано как база переписки, а языки не распределены по службам доставки сообщений.

</details>

<details>
<summary>Microsoft · 7</summary>

[Цитаты и даты](supplement/microsoft.json) · [Первые раунды](products/microsoft.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Teams · — | Интерфейс чата | React, Fluent UI, @fluentui-contrib/react-chat | Отображать переписку в Teams с помощью компонента чата на базе Fluent UI для React. | [github.com · б/д](https://github.com/microsoft/fluentui-contrib/blob/main/packages/react-chat/README.md) |
| Teams · — | Асинхронная обработка списков | GraphQL, Apollo Client | Асинхронно получать элементы списка с помощью экспериментальной директивы @stream в интеграции Teams, описанной в анонсе доклада 2021 года. | [developer.microsoft.com · 2021-03-18](https://developer.microsoft.com/en-us/reactor/events/12996/) |
| Office · — | Общая библиотека приложений | C++, Mso C++ Library | Повторно использовать общий кроссплатформенный код в приложениях Office. | [github.com · б/д](https://github.com/microsoft/mso) |
| Word · — | Исходный код и сборка редактора | C++, MSVC | Компилировать код Word и сравнивать скорость сборки примерно 6000 файлов C++ с предкомпилированными заголовками и модулями заголовков. | [devblogs.microsoft.com · 2024-06-05](https://devblogs.microsoft.com/cppblog/integrating-c-header-units-into-office-using-msvc-3-n/) |
| Word · — | Анализ сборки | C++ Build Insights | Измерять вклад отдельных файлов во время компиляции, чтобы выбирать заголовки для включения в word_shared. | [devblogs.microsoft.com · 2024-06-05](https://devblogs.microsoft.com/cppblog/integrating-c-header-units-into-office-using-msvc-3-n/) |
| Outlook · Windows | Новый Outlook — оболочка приложения | Microsoft Edge WebView2 | Встраивать веб-интерфейс Outlook в нативную оболочку нового клиента для Windows. | [learn.microsoft.com · 2026-09-11](https://learn.microsoft.com/en-us/microsoft-365-apps/outlook/overview-new-outlook-windows) |
| Outlook · Windows | Новый Outlook — интеграция с ОС | Native Windows Integration Component | Предоставлять веб-интерфейсу доступ к локальным файлам и расширенным уведомлениям Windows. | [learn.microsoft.com · 2026-09-11](https://learn.microsoft.com/en-us/microsoft-365-apps/outlook/overview-new-outlook-windows) |

**Что не установлено**

- Репозиторий Microsoft подтверждает React и Fluent UI для компонента чата Teams. Анонс доклада 2021 года описывает интеграцию экспериментальной директивы GraphQL @stream, но не подтверждает её применение во всём новом настольном клиенте или замену AngularJS и Electron.
- Для Word подтверждены файлы C++ и работа со сборкой MSVC, а не язык всех модулей редактора. Тестирование модулей заголовков не доказывает полного перехода на них. На PowerPoint эти выводы не распространяются.
- Сведения об оболочке Outlook относятся к новому клиенту Windows, а не к классической версии или мобильным приложениям.

</details>

<details>
<summary>Netflix · 6</summary>

[Цитаты и даты](supplement/netflix.json) · [Первые раунды](products/netflix.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Netflix · TV | Телевизионный интерфейс TVUI | React | Строить экраны телевизионного приложения из компонентов, которые выводятся на экран через виджеты вместо элементов HTML. | [portal.gitnation.org · 2023-11-13](https://portal.gitnation.org/contents/my-adventure-of-learning-tvui) |
| Netflix · TV | Разработка экранов TVUI | TVUI Explorer | Проверять варианты компонентов и собирать новые экраны на тестовых данных без запуска всего приложения. | [portal.gitnation.org · 2023-11-13](https://portal.gitnation.org/contents/my-adventure-of-learning-tvui) |
| Netflix · — | Промежуточные экраны клиентских приложений | Customer Lifecycle Component System (CLCS) | Получать с сервера описание многошаговых форм и передавать введённые данные обратно для выбора следующего экрана. | [infoq.com · 2024-12-26](https://www.infoq.com/presentations/server-ui-mobile/) |
| Netflix · — | Компоненты интерфейса CLCS | Hawkins | Использовать общую дизайн-систему для кнопок, полей ввода, типографики и цветов на экранах, управляемых сервером. | [infoq.com · 2024-12-26](https://www.infoq.com/presentations/server-ui-mobile/) |
| Netflix · — | Рекомендации главной страницы — A/B-тест | GenPage, Transformer | В онлайн-эксперименте генерировать сразу всю главную страницу с несколькими рядами рекомендаций вместо многоэтапного отбора. | [arxiv.org · 2026-08-01](https://arxiv.org/html/2606.31031v2) |
| Netflix · — | Ранжирование рекомендаций — A/B-тест | GenRec | Сравнить ранжирование рекомендаций на основе языковой модели с рабочей моделью на части трафика Netflix в течение четырёх недель. | [arxiv.org · 2026-08-10](https://arxiv.org/html/2608.10257v1) |

**Что не установлено**

- Доклад о TVUI подтверждает React для ТВ, но не React Native и не стек мобильных клиентов. В докладе о CLCS SwiftUI и Jetpack Compose приведены как возможные реализации.
- GenPage и GenRec проверяли в отдельных онлайн-экспериментах. Полный переход Netflix на эти модели не подтверждён.

</details>

<details>
<summary>Notion · 7</summary>

[Цитаты и даты](supplement/notion.json) · [Первые раунды](products/notion.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Notion · Android | Главная вкладка | Jetpack Compose | Строить нативный интерфейс главной вкладки и других частей приложения. | [notion.com · 2024-05-01](https://www.notion.com/blog/notion-on-android-is-now-more-than-twice-as-fast-to-launch) |
| Notion · Android | Обмен данными между веб-приложением и нативным кодом | WebView, Message Ports, JSON | Передавать сообщения в формате JSON между веб-приложением в WebView и нативной частью клиента. | [notion.com · 2024-05-01](https://www.notion.com/blog/notion-on-android-is-now-more-than-twice-as-fast-to-launch) |
| Notion · Android | Ускорение запуска | Baseline Profiles, UIAutomator, JUnit | Воспроизводить запуск приложения в тесте и создавать профиль для предварительной компиляции кода, необходимого при старте. | [notion.com · 2024-05-01](https://www.notion.com/blog/notion-on-android-is-now-more-than-twice-as-fast-to-launch) |
| Notion · Android | Данные главной вкладки и результатов поиска | SQLite | Загружать содержимое главной вкладки и результаты поиска из локально сохранённых данных блоков. | [notion.com · 2024-05-01](https://www.notion.com/blog/notion-on-android-is-now-more-than-twice-as-fast-to-launch) |
| — · iOS, Android | Языки мобильной разработки | Swift, Kotlin | Разрабатывать мобильные клиенты на Swift для iOS и Kotlin для Android. Команда учитывала эти языки при выборе способа генерации типов данных. | [notion.com · 2024-10-09](https://www.notion.com/blog/a-brief-history-of-notions-data-catalog) |
| — · — | Описание моделей в каталоге данных | TypeScript, JSON Schema | Описывать модели данных типами TypeScript и преобразовывать их в JSON Schema для импорта в каталог. | [notion.com · 2024-10-09](https://www.notion.com/blog/a-brief-history-of-notions-data-catalog) |
| Notion · macOS, Windows | Локальное хранилище до перехода на SQLite | IndexedDB | **История.** Хранить данные настольного клиента в браузерной базе до перехода на SQLite из-за квот, ошибок и проблем с производительностью на Windows. | [notion.com · 2021-04-21](https://www.notion.com/blog/faster-page-load-navigation) |

**Что не установлено**

- Нативная главная вкладка на Android не означает, что всё приложение отказалось от WebView. Статья не описывает устройство редактора на iOS.
- История хранилища настольной версии не устанавливает, где сейчас хранится очередь TransactionQueue.
- Обзор языков мобильной разработки не распределяет код между Notion, Notion Calendar и Notion Mail и не подтверждает генерацию типов для каждого клиента.

</details>

<details>
<summary>OpenAI · 7</summary>

[Цитаты и даты](supplement/openai.json) · [Первые раунды](products/openai.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Codex · CLI | Codex CLI — запуск App Server | codex-app-server-client, codex-app-server | Запускать App Server внутри процесса клиента и управлять его жизненным циклом через общую библиотеку для codex-tui и codex-exec. | [GitHub · 2026-11-20](https://raw.githubusercontent.com/openai/codex/rust-v0.171.0/codex-rs/app-server-client/README.md) |
| Codex · CLI | Codex CLI — ответы встроенного App Server | JSON-RPC | Сохранять формат результата JSON-RPC для ответов на типизированные запросы, передавая данные по каналам в памяти без сериализации в JSON. | [GitHub · 2026-11-20](https://raw.githubusercontent.com/openai/codex/rust-v0.171.0/codex-rs/app-server-client/README.md) |
| ChatGPT · — | Виджеты MCP Apps — отображение | MCP Apps, iframe | Показывать рядом с перепиской интерактивные компоненты, которые MCP-сервер возвращает для отдельных инструментов. | [developers.openai.com · б/д](https://developers.openai.com/plugins/build/chatgpt-ui) |
| ChatGPT · — | Виджеты MCP Apps — обмен сообщениями | JSON-RPC, postMessage | Передавать между виджетом и ChatGPT уведомления, вызовы инструментов и контекст для модели. | [developers.openai.com · б/д](https://developers.openai.com/plugins/build/chatgpt-ui) |
| ChatGPT · — | Анализ данных — выполнение кода | Python, Jupyter | Выполнять расчёты и преобразования загруженных данных в блокноте, сохраняющем состояние между операциями. | [help.openai.com · б/д](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) |
| ChatGPT · — | Анализ данных — интерактивные таблицы | pandas | Показывать результаты анализа из объектов DataFrame в виде интерактивных таблиц. | [help.openai.com · б/д](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) |
| ChatGPT · iOS | Голосовые диалоги на экране автомобиля | Apple CarPlay | Начинать голосовой диалог или продолжать недавнюю беседу с экрана автомобиля на поддерживаемых iPhone с iOS 26.4 и новее. | [help.openai.com · б/д](https://help.openai.com/en/articles/20001153-using-chatgpt-in-carplay) |

**Что не установлено**

- В Codex CLI версии 0.171.0 подтверждён встроенный App Server для TUI и exec. Формат ответа JSON-RPC не означает, что эти клиенты передают JSONL через стандартные потоки.
- Компоненты MCP Apps работают в iframe. Из этого не следует, что ChatGPT отображает обычные ответы в iframe или использует какой-либо конкретный фреймворк для всего интерфейса.
- Интеграция с CarPlay не устанавливает язык разработки клиента iOS. Языки мобильных приложений и стек интерфейса настольного ChatGPT не подтверждены.

</details>

<details>
<summary>Pinterest · 7</summary>

[Цитаты и даты](supplement/pinterest.json) · [Первые раунды](products/pinterest.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Pinterest · Android | Поддержка видео | Kotlin | **История.** Опробовать Kotlin при реализации поддержки видео до выбора основного языка для нового кода Android-клиента. | [infoq.com · 2018-10-01](https://www.infoq.com/news/2018/10/kotlin-pinterest/) |
| Pinterest · Android | Существующий код приложения | Java | Сохранять работающие файлы Java без массового переписывания после введения требования писать новый код на Kotlin. | [infoq.com · 2018-10-01](https://www.infoq.com/news/2018/10/kotlin-pinterest/) |
| Pinterest · iOS | Переработка интерфейса приложения | Texture, UIKit | **История.** Перестроить пользовательский интерфейс iOS-приложения на фреймворке Texture поверх UIKit. | [texturegroup.org · б/д](https://texturegroup.org/) |
| Pinterest · Web | Поэтапный переход веб-компонентов на GraphQL | Relay Migration API, React, GraphQL, REST | Передавать компонентам React данные в структуре GraphQL, пока страница продолжает запрашивать их через REST. | [graphql.org · 2025-09-10](https://graphql.org/conf/2025/schedule/e80e32b1285a7c9a8c591a34f5e3ce1d) |
| Pinterest · Web | Подписки Relay Migration API | Redux, Relay Migration API | Пересчитывать данные GraphQL только при изменении полей исходного состояния Redux, на которые подписан компонент. | [graphql.org · 2025-09-10](https://graphql.org/conf/2025/schedule/e80e32b1285a7c9a8c591a34f5e3ce1d) |
| Pinterest · Web | Кэш объектов Relay Migration API | Relay Migration API | Повторно использовать объекты между отрисовками, чтобы ссылки на неизменившиеся данные оставались стабильными. | [graphql.org · 2025-09-10](https://graphql.org/conf/2025/schedule/e80e32b1285a7c9a8c591a34f5e3ce1d) |
| Pinterest · iOS | Генерация проектов для разработчиков | XCHammer, Xcode, Bazel | Генерировать проекты Xcode из конфигурации Bazel на компьютере разработчика, обновляя только нужные части рабочей области. | [GitHub · б/д](https://raw.githubusercontent.com/pinterest/xchammer/master/Docs/FastAndReproducibleBuildsWithXCHammer.md) |

**Что не установлено**

- Интервью 2018 года подтверждает Kotlin для пилотной функции видео и сохранение существующих файлов Java, но не соотношение языков в текущей версии.
- Указание на Texture относится к переработке iOS-клиента и не устанавливает нынешний набор библиотек интерфейса.
- В описании доклада GraphQLConf 2025 упомянуты четыре переведённых раздела, но они не названы. Нельзя привязать эти технологии к Search, Homefeed или Ads по отдельности.

</details>

<details>
<summary>Reddit · 6</summary>

[Цитаты и даты](supplement/reddit.json) · [Первые раунды](products/reddit.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Reddit · iOS | Интерфейс мобильного приложения | SliceKit, SwiftUI | Постепенно переводить интерфейс с собственного фреймворка SliceKit на SwiftUI. На момент интервью команда уже начала переход. | [newsletter.pragmaticengineer.com · 2025-04-23](https://newsletter.pragmaticengineer.com/p/building-reddits-ios-and-android) |
| Reddit Search · Backend | Reddit Answers: подбор обсуждений | Vertex AI Search | Ускорять поиск подходящих обсуждений для ответа на вопрос пользователя в сочетании с собственными технологиями Reddit. | [prnewswire.com · 2025-04-09](https://www.prnewswire.com/news-releases/google-cloud-powers-part-of-reddit-answers-on-platform-search-experiences-with-generative-ai-302423847.html) |
| Reddit Search · Backend | Reddit Answers: подготовка сводки | Gemini, Vertex AI | Составлять сводки по публикациям и обсуждениям Reddit с отсылками к исходным материалам. Gemini обслуживает часть функций Answers. | [prnewswire.com · 2025-04-09](https://www.prnewswire.com/news-releases/google-cloud-powers-part-of-reddit-answers-on-platform-search-experiences-with-generative-ai-302423847.html) |
| Reddit Search · Backend | Индекс комментариев | Apache Solr | Обеспечивать поиск по комментариям в отдельном кластере Solr, крупнейшем в Reddit на момент доклада. | [archive.haystackconf.com · 2024](https://archive.haystackconf.com/us2024/talk-4) |
| Reddit Search · Backend | Обновление поискового индекса | Scala, Apache Flink | Обрабатывать поток изменений для индексации в поиске Reddit после переноса серверной части этого конвейера на Scala и Flink. | [archive.haystackconf.com · 2024](https://archive.haystackconf.com/us2024/talk-4) |
| Reddit Search · Backend | Эксперимент с повторным ранжированием | Solr LTR | Вычислять признаки внутри Solr и повторно ранжировать лучшие документы из каждого раздела индекса при испытаниях модели поиска. | [archive.haystackconf.com · 2024](https://archive.haystackconf.com/files/slides/haystackUS24/Turnbull%20Learning%20to%20Rank%20at%20Reddit%20-%20Project%20Retro.pdf) |

**Что не установлено**

- Интервью подтверждает начало перехода Reddit для iOS на SwiftUI, но не завершение миграции и не реализацию конкретных экранов ленты.
- В 2025 году Gemini и Vertex AI Search обеспечивали часть функций Reddit Answers. Состав моделей после объединения с основным поиском в 2026 году не установлен.
- Доклад 2024 года подтверждает Solr для комментариев и испытания Solr LTR, но не применение Lucidworks Fusion или Solr LTR для всех поисковых запросов в 2026 году.
- Полный текст публикации команды Reddit о веб-компонентах недоступен для проверки. Фреймворк актуального веб-интерфейса остаётся неподтверждённым.

</details>

<details>
<summary>Shopify · 9</summary>

[Цитаты и даты](supplement/shopify.json) · [Первые раунды](products/shopify.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Shopify POS · Android | Tap to Pay on Android | NFC | Принимать бесконтактные карты и цифровые кошельки на совместимом Android-устройстве без отдельного считывателя. | [help.shopify.com · б/д](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/payment-management/tap-to-pay-android) |
| Shopify Payments · Android | Обработка платежей Tap to Pay в Shopify POS | Stripe | Обрабатывать платежи через Stripe в описанном Shopify сценарии приёма оплаты на Android. | [help.shopify.com · б/д](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/payment-management/tap-to-pay-android) |
| Shopify POS · — | Позиции заказа и возврата | GraphQL | Переиспользовать фрагмент orderLineItem в запросах экранов заказа и возврата, чтобы оба получали одинаковые поля товарной позиции. | [shopify.engineering · 2021-01-22](https://shopify.engineering/using-graphql-for-high-performing-mobile-applications) |
| Payment Service · — | Платёжные мутации | GraphQL | Принимать ключ идемпотентности как обязательный параметр мутации, чтобы различать новые запросы и повторные попытки списания. | [shopify.engineering · 2019-08-27](https://shopify.engineering/building-resilient-graphql-apis-using-idempotency) |
| Payment Service · — | Обработчики платёжных мутаций | Ruby | Описывать во внутреннем языке на Ruby последовательность шагов обработки платежа и действия для возобновления прерванной операции. | [shopify.engineering · 2019-08-27](https://shopify.engineering/building-resilient-graphql-apis-using-idempotency) |
| Checkout · Web | Совместное оформление заказа с браузерным агентом | WebMCP | Дать агенту возможность прочитать и изменить заказ в браузере, оставляя окончательное подтверждение покупателю. | [shopify.engineering · 2026-12-01](https://shopify.engineering/webmcp) |
| Storefront · Web | Обновление корзины браузерным агентом | WebMCP, UCP | Передавать целевое состояние всей корзины через create_cart и update_cart вместо повторного добавления товара при дублировании вызова. | [shopify.engineering · 2026-12-01](https://shopify.engineering/webmcp) |
| Checkout Kit · iOS, Android | Мобильная обёртка SDK | React Native | Вызывать SDK оформления заказа для iOS и Android из React Native с включённой новой архитектурой. | [GitHub · б/д](https://raw.githubusercontent.com/Shopify/checkout-kit/main/README.md) |
| Checkout Kit · iOS | Кнопки ускоренной оплаты | SwiftUI, Shop Pay, Apple Pay | Предоставлять приложениям на iOS 16 и новее кнопки быстрого оформления через Shop Pay и Apple Pay. | [GitHub · б/д](https://raw.githubusercontent.com/Shopify/checkout-kit/main/README.md) |

**Что не установлено**

- Описание Tap to Pay и экранов заказов не подтверждает завершение миграции Shopify POS на нативные клиенты.
- Payment Service описан в 2019 году для части способов оплаты. Статья не устанавливает текущий стек всего Shopify Payments.
- WebMCP подтверждён для страницы Checkout, а SwiftUI и React Native — для Checkout Kit. Фреймворк основного веб-интерфейса Checkout не установлен.

</details>

<details>
<summary>Slack · 6</summary>

[Цитаты и даты](supplement/slack.json) · [Первые раунды](products/slack.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Slack · Desktop | Типизация настольного клиента | TypeScript | Писать новый код настольного клиента на TypeScript и явно задавать типы там, где компилятор не может вывести их сам. | [slack.engineering · 2017-04-11](https://slack.engineering/typescript-at-slack/) |
| Slack · Desktop | Сборка настольного клиента | TypeScript, Git | Перед отправкой ветки запускать компилятор TypeScript для проверки кодовой базы и преобразования конструкций вроде async/await в код, совместимый с ES2016. | [slack.engineering · 2017-04-11](https://slack.engineering/typescript-at-slack/) |
| Slack · Web | Клиентская часть Webapp | TypeScript | Реализовать клиентскую часть Slack в общем репозитории Webapp, который также содержит код серверного API и очереди задач. | [slack.engineering · 2022-02-18](https://slack.engineering/balancing-safety-and-velocity-in-ci-cd-at-slack/) |
| Slack · Backend | Очередь асинхронных задач Webapp | Hack | Реализовать очередь асинхронных задач в серверной части Webapp. | [slack.engineering · 2022-02-18](https://slack.engineering/balancing-safety-and-velocity-in-ci-cd-at-slack/) |
| Slack · — | Настройки уведомлений | React | Унифицировать интерфейс настроек уведомлений с помощью повторно используемых компонентов. В обновлённом окне изменения сохраняются автоматически. | [slack.engineering · 2026-03-19](https://slack.engineering/how-slack-rebuilt-notifications/) |
| — · — | Архитектура интерфейса на Kotlin | Circuit, Kotlin, Compose Runtime | Разделять логику экрана и отрисовку: Presenter управляет состоянием через Compose Runtime и передаёт его интерфейсу. Команда подтверждает применение Circuit в рабочей среде Slack. | [GitHub · б/д](https://raw.githubusercontent.com/slackhq/circuit/main/docs/index.md) |

**Что не установлено**

- Документация Circuit не называет конкретный клиент Slack и долю экранов на Compose UI. Пример приложения из репозитория не подтверждает стек клиентов Slack.
- Статья об уведомлениях не уточняет, в каких клиентах работают компоненты React. Она не доказывает использование React Native.
- Данные о типизации и сборке настольного приложения относятся к периоду перехода на TypeScript и не подтверждают нынешнюю конфигурацию сборки.

</details>

<details>
<summary>Spotify · 10</summary>

[Цитаты и даты](supplement/spotify.json) · [Первые раунды](products/spotify.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Spotify · Web | Web Player — качество музыки | AAC | Передавать музыку в браузере со скоростью 128 кбит/с на бесплатном тарифе и 256 кбит/с на Premium. | [support.spotify.com · б/д](https://support.spotify.com/us/article/audio-quality/) |
| Spotify · Desktop | Воспроизведение музыки без потерь | FLAC | Воспроизводить музыку на тарифе Premium в режиме Lossless с разрядностью до 24 бит и частотой 44,1 кГц. | [support.spotify.com · б/д](https://support.spotify.com/us/article/audio-quality/) |
| Spotify · Mobile | Воспроизведение музыки без потерь | FLAC | Обеспечивать на телефонах и планшетах режим Lossless для подписчиков Premium с качеством до 24 бит при 44,1 кГц. | [support.spotify.com · б/д](https://support.spotify.com/us/article/audio-quality/) |
| Spotify · — | Discover Weekly и Home — поиск похожего контента | Annoy | Находить похожие объекты методом приближённого поиска ближайших соседей для персональных рекомендаций. | [engineering.atspotify.com · 2023-10-25](https://engineering.atspotify.com/introducing-voyager-spotifys-new-nearest-neighbor-search-library) |
| Spotify · — | Discover Weekly — обработка данных | Scalding | Обрабатывать данные для формирования персонального еженедельного плейлиста в реализации, описанной в 2017 году. | [engineering.atspotify.com · 2017-10-16](https://engineering.atspotify.com/2017/10/16/big-data-processing-at-spotify-the-road-to-scio-part-1) |
| Spotify · iOS | Нативный интерфейс | Hub Framework | **История.** Собирать нативные экраны приложения из компонентов до начала вывода фреймворка из эксплуатации. | [github.com · б/д](https://github.com/spotify/HubFramework) |
| Spotify for Artists · iOS | Код приложения | Swift | Разрабатывать приложение для артистов. Статья описывает сборку кода в 2019 году. | [engineering.atspotify.com · 2019-10-23](https://engineering.atspotify.com/2019/10/when-in-rome-how-spotify-halved-build-times-with-just-one-script) |
| Spotify for Artists · iOS | Подключение зависимостей | Carthage | Подключать библиотеки в бинарном виде, чтобы сократить время сборки. | [engineering.atspotify.com · 2019-10-23](https://engineering.atspotify.com/2019/10/when-in-rome-how-spotify-halved-build-times-with-just-one-script) |
| Spotify for Artists · iOS | Кэш сборки | Rome, Bash | Вызывать сценарий для передачи и проверки готовых артефактов сборки. | [engineering.atspotify.com · 2019-10-23](https://engineering.atspotify.com/2019/10/when-in-rome-how-spotify-halved-build-times-with-just-one-script) |
| Spotify for Artists · iOS | Хранилище артефактов | Artifactory | Повторно использовать скомпилированные библиотеки в CI и на рабочих машинах разработчиков. | [engineering.atspotify.com · 2019-10-23](https://engineering.atspotify.com/2019/10/when-in-rome-how-spotify-halved-build-times-with-just-one-script) |

**Что не установлено**

- В статье о Voyager прямо названы функции, использовавшие Annoy. Переход именно Discover Weekly и Home на Voyager не подтверждён, как и сохранение Scalding в актуальной версии плейлиста.
- Справка называет кодек веб-плеера и формат Lossless, но не кодеки остальных режимов мобильного клиента.
- Репозиторий Hub Framework архивирован и сообщает об отказе от фреймворка. Замена в iOS-приложении не указана.
- Swift и инструменты сборки Spotify for Artists описаны в 2019 году только для iOS. Они не доказывают стек Android или серверной аналитики артистов.

</details>

<details>
<summary>Stripe · 9</summary>

[Цитаты и даты](supplement/stripe.json) · [Первые раунды](products/stripe.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Stripe Dashboard · iOS, Android | Приём оплаты в мобильном приложении | Tap to Pay | Принимать оплату бесконтактной картой прямо на телефоне продавца без внешнего считывателя. | [docs.stripe.com · б/д](https://docs.stripe.com/dashboard/mobile.md) |
| Stripe Dashboard · iOS | Payment Links | QR Code | Создавать QR-код для платёжной ссылки, чтобы покупатель мог открыть готовую страницу оплаты на своём устройстве. | [docs.stripe.com · б/д](https://docs.stripe.com/dashboard/mobile.md) |
| Stripe Checkout · Web | Встроенная форма оплаты | Stripe.js, iframe | Размещать форму Checkout внутри выбранного контейнера на странице магазина без перехода на отдельную страницу оплаты. | [docs.stripe.com · б/д](https://docs.stripe.com/checkout/embedded/quickstart.md) |
| Stripe Checkout · Web | Автозаполнение встроенной формы | Stripe Link | Подставлять сохранённые платёжные данные и адрес доставки для вернувшихся покупателей через включённый по умолчанию Link. | [docs.stripe.com · б/д](https://docs.stripe.com/checkout/embedded/quickstart.md) |
| Stripe Terminal · Android | Tap to Pay on Android | NFC, Stripe Terminal React Native SDK | Принимать бесконтактные карты и мобильные кошельки через встроенный NFC-модуль совместимого Android-устройства из приложения React Native. | [docs.stripe.com · б/д](https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay.md?platform=android&terminal-sdk-platform=react-native) |
| Stripe Terminal · Android | Подсказка о расположении NFC-антенны | NFC, Stripe Terminal SDK | Сдвигать индикатор на экране к месту, куда нужно приложить карту, если SDK определил расположение зоны считывания. | [docs.stripe.com · б/д](https://docs.stripe.com/terminal/payments/setup-reader/tap-to-pay.md?platform=android&terminal-sdk-platform=react-native) |
| Stripe Terminal · iOS, Android | useStripeTerminal.processPaymentIntent | React Native, TypeScript | Дать кассовому приложению единый вызов для получения способа оплаты и подтверждения PaymentIntent. | [GitHub · б/д](https://raw.githubusercontent.com/stripe/stripe-terminal-react-native/master/src/hooks/useStripeTerminal.tsx) |
| Stripe Terminal · iOS, Android | useStripeTerminal.setReaderDisplay | React Native, TypeScript | Выводить содержимое корзины из кассового приложения на экран подключённого считывателя. | [GitHub · б/д](https://raw.githubusercontent.com/stripe/stripe-terminal-react-native/master/src/hooks/useStripeTerminal.tsx) |
| Stripe iOS SDK · iOS | PaymentSheet.FlowController — paymentOptionsSheet | Swift, SwiftUI | Показывать отдельную панель выбора способа оплаты через модификатор SwiftUI и сообщать приложению, отменил ли покупатель выбор. | [GitHub · б/д](https://raw.githubusercontent.com/stripe/stripe-ios/master/StripePaymentSheet/StripePaymentSheet/Source/PaymentSheet/PaymentSheet+SwiftUI.swift) |

**Что не установлено**

- Поддержка Tap to Pay в Dashboard не раскрывает язык и интерфейсный фреймворк мобильного клиента.
- TypeScript подтверждён для хука Terminal SDK, а не для прошивки считывателей или серверной обработки платежей.
- Встраивание Checkout через Stripe.js не определяет язык и хранилища серверных сервисов Checkout и Payments.

</details>

<details>
<summary>Twitch · 5</summary>

[Цитаты и даты](supplement/twitch.json) · [Первые раунды](products/twitch.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Twitch · Web | Встраиваемый плеер эфиров и записей | JavaScript, Twitch.Player | Переключать канал, видеозапись или коллекцию из кода страницы после создания интерактивного плеера. | [dev.twitch.tv · б/д](https://dev.twitch.tv/docs/embed/video-and-clips/) |
| Twitch · Web | Встраиваемый плеер — статистика эфира | JavaScript, Twitch.Player | Получать через getPlaybackStats размер видеобуфера и текущую задержку относительно стримера в секундах. | [dev.twitch.tv · б/д](https://dev.twitch.tv/docs/embed/video-and-clips/) |
| Twitch · — | Доставка видео с малой задержкой | HTTP Chunked Transfer Encoding | Передавать плееру части ещё не завершённого сегмента через всю цепочку от транскодера до узла выдачи, сокращая задержку эфира. | [milehigh.hosting2.acm.org · 2018](https://milehigh.hosting2.acm.org/files/mhv2018/pdf/day2/2_04_Shen.pdf) |
| Twitch · Backend | Серверное транскодирование эфиров | TwitchTranscoder | Выпускать несколько вариантов трансляции в одном процессе с собственной схемой распределения работы между потоками. | [blog.twitch.tv · 2017-10-23](https://blog.twitch.tv/en/2017/10/23/live-video-transmuxing-transcoding-f-fmpeg-vs-twitch-transcoder-part-ii-4973f475f8a3/) |
| Twitch · Backend | Дополнительные материалы эфира | TwitchTranscoder | Одновременно с обработкой видеовариантов формировать поток только со звуком и миниатюры кадров. | [blog.twitch.tv · 2017-10-23](https://blog.twitch.tv/en/2017/10/23/live-video-transmuxing-transcoding-f-fmpeg-vs-twitch-transcoder-part-ii-4973f475f8a3/) |

**Что не установлено**

- JavaScript API относится к интерактивной вставке эфиров и записей на сторонние страницы, а не к плееру клипов или нативным клиентам.
- Доклад 2018 года подтверждает передачу сегментов частями, но не внедрение спецификации Apple LL-HLS и не современную задержку на всех устройствах.
- Статья 2017 года описывает собственный TwitchTranscoder. Сравнение с FFmpeg не подтверждает использование его библиотек в рабочем транскодере или состав текущей реализации.

</details>

<details>
<summary>Uber · 9</summary>

[Цитаты и даты](supplement/uber.json) · [Первые раунды](products/uber.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Uber Driver · — | Карта в приложении Carbon | RIBs | Реализовать навигацию и индикаторы повышенного спроса через общую библиотеку поверх картографических фреймворков. | [uber.com · 2018-11-09](https://www.uber.com/us/en/blog/driver-app-ribs-architecture/) |
| — · Android | Общая платформа мобильных приложений — архитектура | Kotlin, Jetpack Compose, Kotlin Coroutines | Разрабатывать клиентскую логику на Kotlin, описывать интерфейсы в Compose и выполнять асинхронные операции с помощью корутин. | [dpe.org · 2022](https://dpe.org/files/sessions/2022/Mobile_Developer_Productivity_at_Scale__Ty_Smith.pdf) |
| — · Android | Общая платформа мобильных приложений — внедрение зависимостей | Motif | Генерировать код для внедрения зависимостей между компонентами Android-приложений. | [dpe.org · 2022](https://dpe.org/files/sessions/2022/Mobile_Developer_Productivity_at_Scale__Ty_Smith.pdf) |
| — · Android | Общая платформа мобильных приложений — отрисовка интерфейса | Base SDUI | Отрисовывать на устройстве интерфейс по описанию, полученному от сервера. | [dpe.org · 2022](https://dpe.org/files/sessions/2022/Mobile_Developer_Productivity_at_Scale__Ty_Smith.pdf) |
| — · — | Карты — прогноз времени проезда по сегменту дороги | DeepETT, Transformer | Оценивать время проезда по отдельному сегменту дороги с учётом соседних участков и передавать прогноз маршрутизатору. | [uber.com · 2026-05-19](https://www.uber.com/us/en/blog/scaling-real-time-traffic/) |
| — · — | DeepETT — свежие данные о трафике | Apache Flink | Обновлять дорожные данные каждые несколько минут, чтобы прогнозы учитывали изменения трафика. | [uber.com · 2026-05-19](https://www.uber.com/us/en/blog/scaling-real-time-traffic/) |
| Uber Eats · — | Главная лента — обучение модели рекомендаций | PyTorch | Обучать модели рекомендаций заведений на последовательностях действий пользователя после перехода с Keras и TensorFlow. | [uber.com · б/д](https://www.uber.com/us/en/blog/next-gen-restaurant-recommendation/) |
| Uber Eats · — | Главная лента — подготовка модели к запуску | ONNX, TensorRT | Заранее преобразовывать модель рекомендаций в TensorRT, чтобы не задерживать запуск сервиса и не нагружать видеокарту конвертацией при старте. | [uber.com · б/д](https://www.uber.com/us/en/blog/next-gen-restaurant-recommendation/) |
| Uber Eats · Web | Restaurant Dashboard — первая версия для ресторанов | React, Flux | **История.** Показывать сотрудникам ресторана входящие заказы и этапы передачи курьеру в одностраничном приложении на планшете. | [uber.com · 2017-03-28](https://www.uber.com/us/en/blog/ubereats-react-native/) |

**Что не установлено**

- Доклад об Android описывает общую платформу Uber. Он не даёт перечня библиотек и языков для отдельных приложений Rider, Driver, Eats и Freight.
- Картографическая библиотека Driver в версии Carbon — надстройка. Из описания нельзя определить конкретный движок отрисовки карт или поставщика тайлов.
- DeepETT прогнозирует время проезда по сегменту до расчёта маршрута. Публикация не указывает СУБД дорожного графа.
- Веб-панель ресторана не является приложением заказчика Uber Eats. Дата публикации о новой модели ленты не указана в доступном тексте.

</details>

<details>
<summary>Vercel · 9</summary>

[Цитаты и даты](supplement/vercel.json) · [Первые раунды](products/vercel.json)

| Продукт · платформа | Компонент | Технологии | Для чего | Источник |
|---|---|---|---|---|
| Vercel · Web | Разделы сайта vercel.com | Next.js, Next.js Multi-Zones | Разделить публичный сайт, документацию и панель управления на независимые приложения по группам маршрутов. | [vercel.com · 2024-10-22](https://vercel.com/blog/how-vercel-adopted-microfrontends) |
| Vercel · Web | Навигация между разделами vercel.com | Speculation Rules API | Предварительно загружать ресурсы и отрисовывать целевую страницу при переходах между разными микрофронтендами в Chromium. | [vercel.com · 2024-10-22](https://vercel.com/blog/how-vercel-adopted-microfrontends) |
| Vercel · — | Сборка монорепозитория vercel.com | Turborepo, Vercel Remote Cache | Повторно использовать результаты задач сборки и ограничивать запуск задач затронутыми изменениями пакетами. | [vercel.com · 2024-10-22](https://vercel.com/blog/how-vercel-adopted-microfrontends) |
| Vercel · — | Хранение метаданных развёртывания | Amazon S3 | **История.** В архитектуре 2023 года сохранять метаданные развёртывания в объектном хранилище после подготовки ресурсов приложения. | [vercel.com · 2023-01-27](https://vercel.com/blog/behind-the-scenes-of-vercels-infrastructure) |
| Vercel · — | Очередь сборок | Amazon SQS | **История.** В описанном в 2023 году процессе ставить развёртывание в очередь на сборку после проверки запроса API. | [vercel.com · 2023-01-27](https://vercel.com/blog/behind-the-scenes-of-vercels-infrastructure) |
| Vercel CDN · — | Объединение запросов при регенерации страниц | Distributed locking | Объединять запросы к одной странице сначала на узле CDN, затем в регионе, чтобы запускать регенерацию не более одного раза одновременно на регион. | [vercel.com · 2025-09-25](https://vercel.com/blog/cdn-request-collapsing) |
| Vercel Functions · — | Слой запуска функций Node.js | Rust | Подготавливать переменные окружения, запускать процесс Node.js и обрабатывать waitUntil до завершения вызова функции. | [vercel.com · 2024-05-03](https://vercel.com/blog/vercel-functions-are-now-faster-and-powered-by-rust) |
| Next.js · — | Диспетчер команд next | TypeScript, Node.js, Commander.js | Разбирать аргументы командной строки и вызывать обработчики next dev и next build с выбранными параметрами. | [GitHub · б/д](https://raw.githubusercontent.com/vercel/next.js/canary/packages/next/src/bin/next.ts) |
| Next.js · — | Проверка версии Node.js при запуске CLI | semver | Проверять, входит ли версия запущенного Node.js в допустимый диапазон, до выполнения команды next. | [GitHub · б/д](https://raw.githubusercontent.com/vercel/next.js/canary/packages/next/src/bin/next.ts) |

**Что не установлено**

- Сноски ¹ и ² в статье 2023 года указывают на Amazon S3 и Amazon SQS. Это не подтверждает, что в 2026 году CDN читает фрагменты метаданных маршрутов из S3 или что Hive использует ту же очередь.
- Next.js Multi-Zones и Speculation Rules описаны для vercel.com; их применение в веб-клиенте v0 не подтверждено. Сведений о реализации v0 на Android не найдено.
- Исходный код команды next относится к ветке canary Next.js, а не к отдельной утилите Vercel CLI.

</details>
