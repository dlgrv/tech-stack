# Продукты, компоненты и технологии: второй раунд

[Охват, методика и ограничения](round-2.md) · Ссылки с номерами ведут к источникам в конце раздела каждой компании. **История** — только предыдущая реализация указанной задачи. Остальные строки описывают состояние на дату источника, включая бета-версии. Пустая платформа не подразумевает сервер.

[Canva](#canva) · [Cloudflare](#cloudflare) · [Datadog](#datadog) · [Dropbox](#dropbox) · [Linear](#linear) · [LinkedIn](#linkedin) · [Notion](#notion) · [Pinterest](#pinterest) · [Reddit](#reddit) · [Slack](#slack) · [Twitch](#twitch) · [Uber](#uber)

## Canva

[Цитаты и ограничения](products/canva.json) · Позиции: 9 · Записи: 22

### Canva

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Мобильные приложения | Mobile | Kotlin, Swift | Разрабатывать мобильные клиенты Canva на двух дополнительных языках наряду с технологиями веб-интерфейса. | [1](#canva-s1) |

### Canva Craft

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Image generation API (preview) | — | CRAFT-1 2K | Генерировать изображение по текстовому запросу приложения в два этапа: сначала спланировать композицию, затем отрисовать её. | [8](#canva-s8) |

### Canva Docs

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Вставка элементов из встроенных приложений | — | Canva Developers SDK, addElementAtCursor | Вставлять элемент из приложения в текстовый поток документа в позиции курсора, а не задавать абсолютные координаты на странице. | [6](#canva-s6) |

### Canva Draw

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Слой ввода | Web | React, Pointer Events | Принимать события указателя поверх дизайна и сохранять захват указателя во время рисования. | [3](#canva-s3) |
| Построение векторного штриха | — | perfect-freehand, SVG | Преобразовывать последовательность точек в контур штриха и сохранять его как векторный путь с округлёнными координатами. | [3](#canva-s3) |
| Буфер ввода в мобильном клиенте | Mobile | Apache Cordova | В приложениях на Cordova собирать точки штриха в нативном слое, даже когда JavaScript занят обработкой предыдущих точек. | [3](#canva-s3) |

### Canva Editor

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| **История** · Первая версия редактора | Web | JavaScript | Быстро собрать ядро первого редактора небольшой командой до перехода на React и TypeScript в Canva 2.0. | [1](#canva-s1) |
| Интерфейс редактора Canva 2.0 | Web | React, TypeScript | Разрабатывать интерфейс новой версии редактора, чтобы больше инженеров могли одновременно добавлять функции и исправлять ошибки. | [1](#canva-s1) |
| Отрисовка дизайна | Web | CSS, HTML, SVG | Отрисовывать большую часть дизайна средствами браузера, в том числе использовать встроенную поддержку текста и видео. | [2](#canva-s2) |
| Пипетка | Web | EyeDropper API | Позволять пользователю выбрать цвет пикселя на экране в браузерах с поддержкой пипетки. | [2](#canva-s2) |
| Совместное редактирование дизайна | — | WebSockets, Redis | Сохранять изменения дизайна и в реальном времени передавать их другим участникам редактирования. | [4](#canva-s4) |

### Canva Magic Layouts

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Распознавание неявных групп | — | Vision Transformer | Находить таблицы и диаграммы, собранные из отдельных фигур и линий, чтобы при смене макета их части оставались вместе. | [7](#canva-s7) |

### Canva Magic Switch

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Распознавание неявных групп при преобразовании дизайна | — | Vision Transformer | Распознавать составные объекты на странице, чтобы переносить их целиком при преобразовании дизайна в документ. | [7](#canva-s7) |

### Canva Video

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Цветопередача при экспорте слайдов в видео | — | FFmpeg, Rec. 709 | Преобразовывать кадры PNG из sRGB в стандартное для видео Canva цветовое пространство Rec. 709, чтобы при экспорте не терялась насыщенность. | [5](#canva-s5) |

### Canva Whiteboards

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Курсоры участников | Web | WebRTC | Передавать координаты курсоров напрямую между клиентами, чтобы сократить задержку при совместной работе на доске. | [4](#canva-s4) |
| Резервный канал передачи координат | Web | WebSockets | Передавать обновления положения курсора через сервер участникам, с которыми не удалось установить прямое соединение. | [4](#canva-s4) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Подготовка запроса к модели распознавания групп | Client | JPEG | Сжимать растровое представление страницы перед отправкой модели, уменьшая размер запроса по сравнению с PNG. | [7](#canva-s7) |
| Общая клиентская библиотека продуктовой аналитики | Client | TypeScript, WebView | Собирать события на разных платформах общей библиотекой, обращаясь к нативному приложению только за сведениями об устройстве. | [9](#canva-s9) |
| Приём событий продуктовой аналитики | Backend | Amazon Kinesis Data Streams | Асинхронно передавать события от сервера приёма обработчику после проверки соответствия схеме. | [9](#canva-s9) |
| Хранилище продуктовой аналитики | Backend | Snowflake, Snowpipe Streaming | Загружать все типы событий в хранилище для аналитических моделей, отчётов и панелей показателей. | [9](#canva-s9) |
| **История** · Хранилище метаданных медиасервиса | Backend | MySQL | Хранить сведения о медиаресурсах до миграции и служить источником данных для сверки записей при переносе. | [10](#canva-s10) |
| Хранилище метаданных медиасервиса | Backend | Amazon DynamoDB | Хранить метаданные загруженных медиаресурсов и автоматически масштабировать базу по мере роста числа пользователей. | [10](#canva-s10) |

### Источники: Canva

1. <a id="canva-s1"></a>[Why we'll always be exploring new programming languages at Canva](https://www.canva.dev/blog/engineering/why-well-always-be-exploring-new-programming-languages-at-canva/) · canva.dev · 2018-10-05
2. <a id="canva-s2"></a>[Picking Color via Eyedropper on Web App](https://www.canva.dev/blog/engineering/picking-color-via-eyedropper-on-web-app/) · canva.dev · 2022-01-27
3. <a id="canva-s3"></a>[Behind the draw - How Canva's drawing tool works](https://www.canva.dev/blog/engineering/behind-the-draw/) · canva.dev · 2024-03-14
4. <a id="canva-s4"></a>[Real-time mouse pointers](https://www.canva.dev/blog/engineering/realtime-mouse-pointers/) · canva.dev · 2024-08-15
5. <a id="canva-s5"></a>[A journey through color space with FFmpeg](https://www.canva.dev/blog/engineering/a-journey-through-colour-space-with-ffmpeg/) · canva.dev · 2023-04-17
6. <a id="canva-s6"></a>[Positioning elements](https://www.canva.dev/docs/apps/positioning-elements/) · canva.dev · без даты
7. <a id="canva-s7"></a>[How we see groups in design](https://www.canva.dev/blog/engineering/how-we-see-groups-in-design/) · canva.dev · 2024-06-21
8. <a id="canva-s8"></a>[Build AI image generation into your app with Canva Craft](https://www.canva.dev/blog/developers/image-gen-with-craft/) · canva.dev · 2026-10-28
9. <a id="canva-s9"></a>[How Canva collects 25 billion events per day](https://www.canva.dev/blog/engineering/product-analytics-event-collection/) · canva.dev · 2024-07-10
10. <a id="canva-s10"></a>[From Zero to 50 Million Uploads per Day: Scaling Media at Canva](https://www.canva.dev/blog/engineering/from-zero-to-50-million-uploads-per-day-scaling-media-at-canva/) · canva.dev · 2022-11-29

## Cloudflare

[Цитаты и ограничения](products/cloudflare.json) · Позиции: 6 · Записи: 17

### Cloudflare CDN

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| CacheDB | — | Rust, RocksDB | Поддерживать локальные индексы файлов на каждом сервере кеша и по запросу на очистку находить и удалять подходящие файлы. | [7](#cloudflare-s7) |

### Cloudflare D1

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Маршрутизация запросов | — | Cloudflare Workers | Направлять запрос по идентификатору базы в нужный Durable Object через промежуточный сервис без собственного состояния. | [3](#cloudflare-s3) |
| Выполнение SQL-запросов | — | Cloudflare Durable Objects, SQLite | Выполнять SQL-запросы в объекте, на сервере которого хранится локальный файл базы SQLite. | [3](#cloudflare-s3) |
| Реплики для чтения | — | SQLite WAL, Storage Relay Service | Передавать новые записи журнала основной базы на реплики, чтобы обновлять их без повторной загрузки снимка. | [3](#cloudflare-s3) |

### Cloudflare Durable Objects

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Локальное SQL-хранилище | — | SQLite | Выполнять запросы в том же потоке, что и код объекта, без сетевого обращения к отдельному серверу базы данных. | [4](#cloudflare-s4) |
| Подтверждение записи | — | Storage Relay Service | Отправлять журнал изменений на пять машин в разных дата-центрах и подтверждать запись после ответа как минимум трёх из них. | [4](#cloudflare-s4) |

### Cloudflare Pages

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Маршрутизация по имени хоста | — | Cloudflare Workers for Platforms | Выбирать развёрнутую версию сайта по имени хоста без перебора таблицы маршрутов всех версий проекта. | [6](#cloudflare-s6) |
| Asset Server Worker | — | Cloudflare Workers | Отдавать статические файлы сайта через служебный Worker, к которому Pages привязывает файлы конкретной версии. | [6](#cloudflare-s6) |

### Cloudflare R2

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| R2 Gateway | — | Cloudflare Workers | Принимать запросы к API объектного хранилища в глобальной сети Cloudflare и направлять их к внутренним службам R2. | [5](#cloudflare-s5) |
| Metadata Service | — | Cloudflare Durable Objects | Хранить метаданные объектов и фиксировать их изменения до подтверждения записи, чтобы последующие чтения видели новую версию. | [5](#cloudflare-s5) |

### Cloudflare Workers

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Ядро среды выполнения | — | workerd | Исполнять JavaScript и WebAssembly в облачной среде Workers на общей кодовой базе с открытой версией workerd. | [1](#cloudflare-s1) |
| Исполнение JavaScript | — | V8 | Запускать множество скриптов в отдельных контекстах одного движка без создания виртуальной машины для каждой функции. | [2](#cloudflare-s2) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Pingora | — | Rust | Проксировать HTTP-запросы к исходным серверам сайтов и повторно использовать уже открытые соединения. | [8](#cloudflare-s8) |
| **История** · Предшественник Pingora | — | NGINX | Проксировать запросы к исходным серверам до перехода на Pingora, используя отдельный пул соединений для каждого рабочего процесса. | [8](#cloudflare-s8) |
| Локальный сбор журналов | — | systemd-journald | Собирать стандартный вывод и сообщения об ошибках сервисов на каждой машине и ограничивать частоту записи. | [9](#cloudflare-s9) |
| Пересылка журналов | — | syslog-ng | Добавлять к локальным записям имена машины и дата-центра и отправлять их в центральные дата-центры в формате JSON. | [9](#cloudflare-s9) |
| Центральная очередь журналов | — | Apache Kafka | Буферизовать журналы в центральных дата-центрах, чтобы переживать кратковременные сбои обработчиков без потери данных. | [9](#cloudflare-s9) |

### Источники: Cloudflare

1. <a id="cloudflare-s1"></a>[Introducing workerd: the Open Source Workers runtime](https://blog.cloudflare.com/workerd-open-source-workers-runtime/) · blog.cloudflare.com · 2022-09-27
2. <a id="cloudflare-s2"></a>[How Workers works](https://developers.cloudflare.com/workers/reference/how-workers-works/) · developers.cloudflare.com · 2026-09-18
3. <a id="cloudflare-s3"></a>[Sequential consistency without borders: How D1 implements global read replication](https://blog.cloudflare.com/d1-read-replication-beta/) · blog.cloudflare.com · 2025-04-10
4. <a id="cloudflare-s4"></a>[Zero-latency SQLite storage in every Durable Object](https://blog.cloudflare.com/sqlite-in-durable-objects/) · blog.cloudflare.com · 2024-09-26
5. <a id="cloudflare-s5"></a>[How R2 works](https://developers.cloudflare.com/r2/how-r2-works/) · developers.cloudflare.com · 2026-12-08
6. <a id="cloudflare-s6"></a>[Making Cloudflare Pages the fastest way to serve your sites](https://blog.cloudflare.com/how-we-decreased-pages-latency/) · blog.cloudflare.com · 2023-06-23
7. <a id="cloudflare-s7"></a>[Instant Purge: invalidating cached content in under 150ms](https://blog.cloudflare.com/instant-purge/) · blog.cloudflare.com · 2024-09-24
8. <a id="cloudflare-s8"></a>[How we built Pingora, the proxy that connects Cloudflare to the Internet](https://blog.cloudflare.com/how-we-built-pingora-the-proxy-that-connects-cloudflare-to-the-internet/) · blog.cloudflare.com · 2022-09-14
9. <a id="cloudflare-s9"></a>[An overview of Cloudflare's logging pipeline](https://blog.cloudflare.com/an-overview-of-cloudflares-logging-pipeline/) · blog.cloudflare.com · 2024-01-08

## Datadog

[Цитаты и ограничения](products/datadog.json) · Позиции: 6 · Записи: 22

### Datadog APM

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Библиотека трассировки dd-trace-rs | — | Rust, OpenTelemetry Rust SDK | Настраивать распределённую трассировку Rust-приложений и распространение контекста между сервисами. | [7](#datadog-s7) |

### Datadog Agent

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Исполняемый файл агента | — | Go, CPython | Запускать проверки Python из агента на Go через встроенный интерпретатор. | [10](#datadog-s10) |
| Проверки сбора метрик | — | Python | Собирать метрики проверками на Python в описанной версии агента. | [10](#datadog-s10) |

### Datadog Continuous Profiler

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Профилировщик приложений .NET | .NET | C++, Rust | Выполнять нативный код профилировщика внутри процесса наблюдаемого приложения. | [8](#datadog-s8) |
| Сбор исключений | .NET | ICorProfilerCallback | Получать от среды CLR уведомления об исключениях приложения. | [8](#datadog-s8) |

### Datadog Dashboards

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Планирование отрисовки виджетов | Web | Browser Scheduling API | Отдавать приоритет видимым виджетам и откладывать отрисовку остальных до освобождения браузера. | [5](#datadog-s5) |

### Datadog Log Management

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Flex Logs | Backend | Husky | Разделять стоимость приёма событий и вычислений при запросах к журналам. | [2](#datadog-s2) |

### Datadog Metrics

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| RTDB: движок Monocle | Backend | Rust | Хранить временные ряды в реальном времени. В публикации подтверждено внедрение RTDB для метрик распределений. | [1](#datadog-s1) |
| Monocle: выполнение задач | Backend | Tokio | Выделять однопоточный планировщик каждому обработчику своего сегмента данных. | [1](#datadog-s1) |
| Monocle: структура хранения | Backend | LSM-tree | Вести отдельное дерево для каждого сегмента и объединять файлы в фоне. | [1](#datadog-s1) |
| **История** · Хранилище третьего поколения | Backend | MDBM | Хранить значения по ключу с отображением файлов в память до перехода на собственный движок с B+ деревом. | [1](#datadog-s1) |
| **История** · Прежнее хранение распределений | Backend | RocksDB | Хранить данные DDSketch в отдельном движке до внедрения RTDB для распределений. | [1](#datadog-s1) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Husky: файлы событий | Backend | Amazon S3 | Хранить файлы событий в объектном хранилище, отдельно от метаданных. S3 приведён как пример, а не единственный поставщик. | [2](#datadog-s2) |
| Husky: Writers | Backend | Apache Kafka | Читать потоки событий перед записью в собственный колоночный формат. | [3](#datadog-s3) |
| Husky: Metadata Service | Backend | FoundationDB | Согласованно фиксировать идентификаторы и данные событий, выявлять конфликты при устранении дубликатов. | [3](#datadog-s3) |
| Sharding Allocator | Backend | FoundationDB | Атомарно проверять и при необходимости создавать назначение сегмента для клиента и отметки времени. | [3](#datadog-s3) |
| Data Platform: буфер событий | Backend | Apache Kafka | Сохранять поступающие события до обработки в распределённой платформе данных. | [4](#datadog-s4) |
| Streaming Platform: потоки | Backend | Kubernetes | Распределять потоки по нескольким кластерам и зонам доступности. | [4](#datadog-s4) |
| **История** · libstreaming: клиент Kafka | Backend | rdkafka | Подключаться к Kafka до замены исходного клиента собственной реализацией на Rust. | [4](#datadog-s4) |
| libstreaming: клиент Kafka | Backend | Rust | Реализовать собственный клиент чтения и распаковки сообщений с поддержкой нужного подмножества возможностей Kafka. | [4](#datadog-s4) |
| Дизайн-система DRUIDS | Web | React, TypeScript, CSS | Задавать внешний вид и поведение компонентов в коде, который служит эталоном для документации. | [6](#datadog-s6) |
| Внутреннее наблюдение за интерфейсом | Web | Datadog RUM | Оценивать пользовательский опыт в собственном интерфейсе Datadog вместе с анализом логов и записных книжек. | [9](#datadog-s9) |

### Источники: Datadog

1. <a id="datadog-s1"></a>[Evolving our real-time timeseries storage again: Built in Rust for performance at scale](https://www.datadoghq.com/blog/engineering/rust-timeseries-engine/) · datadoghq.com · 2025-08-04
2. <a id="datadog-s2"></a>[Introducing Husky, Datadog’s third-generation event store](https://www.datadoghq.com/blog/engineering/introducing-husky/) · datadoghq.com · 2022-05-17
3. <a id="datadog-s3"></a>[Husky: Exactly-once ingestion and multi-tenancy at scale](https://www.datadoghq.com/blog/engineering/husky-deep-dive/) · datadoghq.com · 2023-02-22
4. <a id="datadog-s4"></a>[Achieving relentless Kafka reliability at scale with the Streaming Platform](https://www.datadoghq.com/blog/engineering/streaming-platform-kafka-custom-abstractions/) · datadoghq.com · 2025-02-19
5. <a id="datadog-s5"></a>[Making fetch happen: Building a general-purpose query and render scheduler](https://www.datadoghq.com/blog/engineering/making-fetch-happen-building-a-general-purpose-query-and-render-scheduler/) · datadoghq.com · 2023-04-17
6. <a id="datadog-s6"></a>[DRUIDS, the design system that powers Datadog](https://www.datadoghq.com/blog/engineering/druids-the-design-system-that-powers-datadog/) · datadoghq.com · 2022-09-29
7. <a id="datadog-s7"></a>[Making Rust observability reliable at scale with OpenTelemetry](https://www.datadoghq.com/blog/engineering/rust-tracing-opentelemetry/) · datadoghq.com · 2026-09-01
8. <a id="datadog-s8"></a>[.NET Continuous Profiler: Under the hood](https://www.datadoghq.com/blog/engineering/dotnet-continuous-profiler/) · datadoghq.com · 2024-01-09
9. <a id="datadog-s9"></a>[How Datadog uses Datadog to gain visibility into the Datadog user experience](https://www.datadoghq.com/blog/engineering/how-datadog-uses-datadog-to-gain-visibility-into-the-datadog-user-experience/) · datadoghq.com · 2022-02-22
10. <a id="datadog-s10"></a>[Cgo and Python](https://www.datadoghq.com/blog/engineering/cgo-and-python/) · datadoghq.com · 2018-04-16

## Dropbox

[Цитаты и ограничения](products/dropbox.json) · Позиции: 4 · Записи: 27

Все 27 выдержек сверены при сборе. При повторной проверке источники Dropbox вернули пустые ответы.

### Dropbox

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Nucleus | Desktop | Rust | Синхронизировать изменения файлов и папок между компьютером и Dropbox, в том числе при одновременном перемещении каталогов. | [1](#dropbox-s1) |
| Nucleus — управляющий поток | Desktop | Rust futures | Планировать множество параллельно выполняемых действий движка синхронизации в одном управляющем потоке. | [1](#dropbox-s1) |
| Camera uploads | Android | Kotlin, Kotlin Coroutines | Загружать несколько фото и видео одновременно вместо последовательной отправки по одному файлу. | [2](#dropbox-s2) |
| Camera uploads — фоновые задания | Android | WorkManager | Планировать фоновую отправку снимков с учётом доступности сети и ограничений Android. | [2](#dropbox-s2) |
| Camera uploads | iOS | Swift | Для отдельной реализации автозагрузки на iOS команда выбрала Swift. Статья об Android не подтверждает выпуск версии для iOS. | [2](#dropbox-s2) |
| **История** · Camera uploads | Android | C++ | Автоматически копировать снимки через общую с iOS библиотеку до выпуска отдельной реализации для Android. | [2](#dropbox-s2) |
| Edison Server | Web | Go, Envoy | Принимать запросы к веб-интерфейсу через прокси и координировать подготовку страницы. | [3](#dropbox-s3) |
| Edison Server — загрузка данных | Web | Courier, gRPC | Запрашивать данные у внутренних сервисов, пока продолжается серверная отрисовка страницы. | [3](#dropbox-s3) |
| Edison Client | Web | React | Отрисовывать страницу файлового менеджера как одно приложение вместо набора независимых виджетов. | [3](#dropbox-s3) |

### Dropbox Dash

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Ответы на вопросы и резюме документов | — | RAG | Подбирать фрагменты рабочих документов и на их основе формировать ответ на вопрос или краткое изложение. | [6](#dropbox-s6) |
| Поиск для генерации ответов | — | Lexical Search, Embeddings | Находить документы по словам, затем ранжировать их фрагменты по смысловой близости к запросу. | [6](#dropbox-s6) |
| ИИ-агенты | — | Domain-Specific Language (DSL) | Описывать последовательность действий агента на специализированном языке с синтаксисом, похожим на Python. | [6](#dropbox-s6) |
| Хранилище признаков — оркестрация | — | Feast | Управлять обработкой признаков и предоставлять единый интерфейс для их получения моделями. | [7](#dropbox-s7) |
| Хранилище признаков — пакетная обработка | — | Apache Spark | Загружать исходные данные и вычислять признаки для поиска и агентов Dash в облаке. | [7](#dropbox-s7) |
| Хранилище признаков — поиск по ключу | — | Dynovault | Быстро извлекать значения признаков для каждого поискового запроса из внутреннего хранилища Dropbox. | [7](#dropbox-s7) |
| **История** · Сервис выдачи признаков | — | Python, Feast SDK | Обслуживать запросы к признакам через SDK Feast до переноса сервиса на Go. | [7](#dropbox-s7) |
| Сервис выдачи признаков | — | Go | Обрабатывать больше одновременных запросов к признакам и сократить задержки разбора JSON. | [7](#dropbox-s7) |

### Dropbox Paper

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Хранение документов | — | MySQL | Хранить текст документов Paper с учётом требований к кодировке символов эмодзи. | [4](#dropbox-s4) |
| Редактор — пользовательские эмодзи | Web | React | Выводить пользовательский эмодзи на месте специального символа с атрибутами в тексте документа. | [4](#dropbox-s4) |

### Dropbox Sign

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| **История** · HelloSign Editor | Web | jQuery | Размещать поля формы на документе в первоначальном редакторе до перехода на React. | [5](#dropbox-s5) |
| HelloSign Editor | Web | React, React Context | Хранить состояние редактора полей формы в верхнем компоненте и передавать его дочерним компонентам. | [5](#dropbox-s5) |
| HelloSPA | Web | React Router | Переключать страницы в браузере и загружать код интерфейса по частям. | [5](#dropbox-s5) |
| HelloSign Overlay | — | PHP, Cairo | Собирать итоговый PDF с заполненными полями документа. | [5](#dropbox-s5) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Magic Pocket — Block Index | — | MySQL | Определять по идентификатору блока файловых данных, в какой логической группе он хранится. | [8](#dropbox-s8) |
| Magic Pocket — Replication Table | — | MySQL | Сопоставлять логические группы блоков с томами и устройствами, на которых лежат их копии. | [8](#dropbox-s8) |
| Chrono — базовое хранилище метаданных | — | Panda, MVCC | Использовать версии записей и временные метки операций для согласованного чтения метаданных. | [9](#dropbox-s9) |
| Chrono — кэш метаданных | — | Memcache, Chrono | Сверять временные метки кэшированных значений с данными Chrono, чтобы не возвращать устаревшие записи. | [9](#dropbox-s9) |

### Источники: Dropbox

1. <a id="dropbox-s1"></a>[Rewriting the heart of our sync engine](https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine) · dropbox.tech · 2020-03-09
2. <a id="dropbox-s2"></a>[Making camera uploads for Android faster and more reliable](https://dropbox.tech/mobile/making-camera-uploads-for-android-faster-and-more-reliable) · dropbox.tech · 2022-03-16
3. <a id="dropbox-s3"></a>[How Edison is helping us build a faster, more powerful Dropbox on the web](https://dropbox.tech/frontend/edison-webserver-a-faster-more-powerful-dropbox-on-the-web) · dropbox.tech · 2023-04-11
4. <a id="dropbox-s4"></a>[Dropbox Paper: Emojis and Exformation](https://dropbox.tech/application/dropbox-paper-emojis-and-exformation) · dropbox.tech · 2017-11-15
5. <a id="dropbox-s5"></a>[JQuery to React: How we rewrote the HelloSign Editor](https://dropbox.tech/application/jquery-to-react--how-we-rewrote-the-hellosign-editor) · dropbox.tech · 2020-09-30
6. <a id="dropbox-s6"></a>[Building Dash: How RAG and AI agents help us meet the needs of businesses](https://dropbox.tech/machine-learning/building-dash-rag-multi-step-ai-agents-business-users) · dropbox.tech · 2025-04-24
7. <a id="dropbox-s7"></a>[Inside the feature store powering real-time AI in Dropbox Dash](https://dropbox.tech/machine-learning/feature-store-powering-realtime-ai-in-dropbox-dash) · dropbox.tech · 2025-12-18
8. <a id="dropbox-s8"></a>[Inside the Magic Pocket](https://dropbox.tech/infrastructure/inside-the-magic-pocket) · dropbox.tech · 2016-05-06
9. <a id="dropbox-s9"></a>[Meet Chrono, our scalable, consistent, metadata caching solution](https://dropbox.tech/infrastructure/meet-chrono-our-scalable-consistent-metadata-caching-solution) · dropbox.tech · 2024-07-25

## Linear

[Цитаты и ограничения](products/linear.json) · Позиции: 7 · Записи: 23

### Linear

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Дельта-синхронизация: журнал изменений | Backend | PostgreSQL | Хранить исходные изменения и отдавать полное содержимое отобранных записей клиенту после фильтрации. | [1](#linear-s1) |
| Дельта-синхронизация: вторичный индекс | Backend | turbopuffer | Отбирать старые изменения по метаданным, скопированным из PostgreSQL. При неполном покрытии индекса запрос обслуживает PostgreSQL. | [1](#linear-s1) |
| Синхронизация в реальном времени | Backend | WebSockets | Передавать изменения по постоянному соединению с клиентом. | [2](#linear-s2) |
| Similar Issues | Backend | PostgreSQL, pgvector, Google Cloud | Сопоставлять векторные представления задач по косинусному сходству и находить возможные дубликаты. | [4](#linear-s4) |
| Основной поиск | Backend | Elasticsearch | Обслуживать основной поиск в Linear на момент запуска отдельного поиска похожих задач. | [4](#linear-s4) |
| **История** · Triage Intelligence: первая версия | Backend | GPT-4o mini, Gemini 2.0 Flash | Выявлять дубликаты входящих задач по заранее заданному сценарию до смены моделей. | [5](#linear-s5) |
| Triage Intelligence: предварительная версия | Backend | GPT-5, Gemini 2.5 Pro | Подбирать дополнительный контекст и предлагать варианты обработки входящих задач в версии для Business и Enterprise. | [5](#linear-s5) |
| Веб-клиент при выпуске приложения для Mac | Web | JavaScript, React | Отображать интерфейс, общий для веб-версии и первого клиента macOS. | [9](#linear-s9) |

### Linear API

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Доступ к данным | — | GraphQL | Предоставлять внешним разработчикам тот же API, который используется в собственных приложениях Linear. | [7](#linear-s7) |

### Linear Agent

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Управление выполнением агента | Backend | Durable workflow engine | Приостанавливать основной цикл на время работы вспомогательного агента и возобновлять выполнение после получения результата. Конкретный движок не назван. | [6](#linear-s6) |

### Linear Desktop

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Оболочка первого выпуска | macOS | Electron | Разместить веб-приложение в настольной оболочке с уведомлениями и счётчиком на значке в Dock. | [9](#linear-s9) |

### Linear MCP Server

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Основной транспорт | Backend | Streamable HTTP | Обмениваться сообщениями с удалёнными MCP-клиентами по основному каналу сервера. | [8](#linear-s8) |
| **История** · Прежняя точка подключения /sse | Backend | Server-Sent Events | Поддерживать старый выделенный канал /sse до его отключения. | [8](#linear-s8) |

### Linear Mobile

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Панель вкладок: эффект стекла | iOS | SwiftUI | Рассчитать блик в шейдере для собственной версии эффекта Liquid Glass. | [3](#linear-s3) |
| Панель вкладок: размытие фона | iOS | UIVisualEffectView | Размывать фон под элементами навигации. | [3](#linear-s3) |

### Linear SDK

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Типизированный клиент | — | TypeScript, GraphQL | Предоставлять типизированные операции чтения и изменения данных через схему Linear. | [7](#linear-s7) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Региональный прокси | Backend | Cloudflare Workers | Направлять запросы в регион, где размещены данные рабочего пространства. | [2](#linear-s2) |
| Связь сервисов API и аутентификации | Backend | GraphQL, Zeus | Генерировать типизированный клиент для запросов между двумя сервисами. | [2](#linear-s2) |
| Развёртывание второго региона | — | Terraform, Google Cloud | Описать существующие ресурсы в виде кода для развёртывания второго региона. | [2](#linear-s2) |
| Общий стек разработки | — | TypeScript | Разрабатывать клиентскую и серверную части систем продуктовой команды на одном языке. | [10](#linear-s10) |
| Общий фронтенд | Web | React, MobX, StyleX | Строить интерфейс, управлять состоянием и стилями. Стек указан командой в описании вакансии. | [10](#linear-s10) |
| Общий бэкенд | Backend | Node.js, PostgreSQL, Temporal, Redis | Обеспечивать серверную часть систем Linear; конкретные сервисы в перечне стека не указаны. | [10](#linear-s10) |
| Размещение сервисов | — | Google Cloud, Kubernetes | Размещать сервисы в облаке с оркестрацией контейнеров. | [10](#linear-s10) |

### Источники: Linear

1. <a id="linear-s1"></a>[Rebuilding Linear’s delta sync read path](https://linear.app/now/rebuilding-delta-sync-read-path) · linear.app · 2026-08-18
2. <a id="linear-s2"></a>[How we built multi-region support for Linear](https://linear.app/now/how-we-built-multi-region-support-for-linear) · linear.app · 2024-05-23
3. <a id="linear-s3"></a>[A Linear spin on Liquid Glass](https://linear.app/now/linear-liquid-glass) · linear.app · 2025-10-21
4. <a id="linear-s4"></a>[Using AI to detect similar issues](https://linear.app/now/using-ai-to-detect-similar-issues) · linear.app · 2023-11-29
5. <a id="linear-s5"></a>[How we built Triage Intelligence](https://linear.app/now/how-we-built-triage-intelligence) · linear.app · 2025-09-03
6. <a id="linear-s6"></a>[How we built Linear Agent](https://linear.app/now/how-we-built-linear-agent) · linear.app · 2026-08-10
7. <a id="linear-s7"></a>[Getting started — GraphQL API](https://linear.app/developers/graphql) · linear.app · без даты
8. <a id="linear-s8"></a>[MCP server — Linear Docs](https://linear.app/docs/mcp) · linear.app · без даты
9. <a id="linear-s9"></a>[Linear desktop app](https://linear.app/changelog/2019-04-25-linear-desktop-app) · linear.app · 2019-04-26
10. <a id="linear-s10"></a>[Product Engineer — Linear Careers](https://linear.app/careers/0c7c2e26-0a98-42cf-a47c-9a3999fb513b) · вакансия · без даты

## LinkedIn

[Цитаты и ограничения](products/linkedin.json) · Позиции: 7 · Записи: 22

### LinkedIn Ads

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Прогноз CTR: глубокая ветвь модели | — | Multilayer Perceptron | Учитывать взаимодействия признаков участника, рекламодателя и контекста показа при оценке вероятности клика для рекламного аукциона. | [4](#linkedin-s4) |
| Прогноз CTR: холодный старт | — | Apache Kafka, HDFS | Собирать свежие события через Kafka и сохранять в HDFS рассчитанную по ним начальную поправку к прогнозу кликабельности. | [4](#linkedin-s4) |
| Калибровка CTR | — | Isotonic Regression | После обучения корректировать прогнозы вероятности клика как у базовой модели GLMix, так и у глубокой нейросети. | [4](#linkedin-s4) |

### LinkedIn Feed

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Подготовка векторных представлений | — | Large Language Models, GPU | Преобразовывать обновлённые описания участников и публикаций в векторы для подбора материалов в ленту. | [1](#linkedin-s1) |
| Первичный отбор публикаций | — | k-Nearest Neighbors | При открытии ленты находить в индексе публикации, наиболее близкие к вектору интересов участника. | [1](#linkedin-s1) |
| Последовательное ранжирование | — | Transformer | Учитывать порядок просмотренных публикаций и реакций участника, чтобы подстраивать выдачу под изменения интересов. | [1](#linkedin-s1) |

### LinkedIn Jobs

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| AI Job Search: интерпретация запроса | — | Embedding-Based Retrieval | Передавать в поиск пожелания соискателя в виде вектора, отделяя их от обязательных условий, заданных фильтрами. | [2](#linkedin-s2) |
| AI Job Search: обучение модели ранжирования | — | Knowledge Distillation | Обучать компактную модель сравнения запроса и вакансии на оценках большой модели, передавая не только готовые метки, но и значения до нормализации. | [2](#linkedin-s2) |

### LinkedIn Learning

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Рекомендации курсов: нейронная коллаборативная фильтрация | — | TensorFlow | Обучать нейросеть подбирать курсы по истории просмотров слушателей с учётом давности и длительности просмотра. | [5](#linkedin-s5) |
| Рекомендации курсов: Response Prediction | — | GLMix | Оценивать интерес к курсу, объединяя общий прогноз с поправками для конкретного слушателя и конкретного курса. | [5](#linkedin-s5) |

### LinkedIn Messaging

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Messenger SDK: messenger-api | — | GraphQL | Предоставлять клиентским библиотекам схему и запросы для получения нужных данных переписки по требованию. | [7](#linkedin-s7) |
| Messenger SDK: локальное хранилище переписки | iOS, Android | SQLite | Сохранять локальную копию почтового ящика на мобильном устройстве между сеансами приложения. | [7](#linkedin-s7) |
| Messenger SDK: состояние переписки | Web | Redux | Хранить состояние почтового ящика в памяти браузера и обновлять его с помощью действий Redux. | [7](#linkedin-s7) |

### LinkedIn Recruiter

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Recruiter Search: индекс кандидатов | — | Apache Lucene | Индексировать профили в поисковой системе Galene, чтобы по терминам запроса находить кандидатов и получать признаки для ранжирования. | [3](#linkedin-s3) |
| Recruiter Search: распределённый поиск | — | Galene | Направлять запрос рекрутера в несколько разделов индекса и собирать ранжированные списки кандидатов для повторной оценки. | [3](#linkedin-s3) |
| Recruiter Search: ранжирование кандидатов | — | Gradient Boosted Decision Trees | Попарно сравнивать кандидатов в рамках одного поискового запроса с учётом сочетаний признаков. | [3](#linkedin-s3) |

### LinkedIn Search

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Ранжирование результатов поиска людей и вакансий | — | SGLang | Оценивать сразу много профилей или вакансий для одного запроса с помощью языковой модели без генерации текста. | [6](#linkedin-s6) |
| Сервер запросов к модели ранжирования | — | Python, gRPC | Принимать и предварительно обрабатывать запросы в нескольких процессах отдельно от процессов SGLang, выполняющих вычисления модели. | [6](#linkedin-s6) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| **История** · Espresso: репликация данных | — | MySQL | Реплицировать данные Espresso до перехода на механизм репликации через Kafka. | [8](#linkedin-s8) |
| Espresso: репликация данных | — | Apache Kafka | Передавать изменения между репликами Espresso вместо встроенного механизма репликации MySQL. | [8](#linkedin-s8) |
| Kafka push job | — | Apache Hadoop, Apache Kafka | Выгружать обогащённые данные из Hadoop в Kafka, откуда их получают онлайн-сервисы. | [8](#linkedin-s8) |
| LiKafka producer | — | Apache Avro | Кодировать события перед отправкой в Kafka с регистрацией схемы в клиентской библиотеке LinkedIn. | [8](#linkedin-s8) |

### Источники: LinkedIn

1. <a id="linkedin-s1"></a>[Engineering the next generation of LinkedIn’s Feed](https://www.linkedin.com/blog/engineering/feed/engineering-the-next-generation-of-linkedins-feed) · linkedin.com · 2026-03-12
2. <a id="linkedin-s2"></a>[Building the next generation of job search at LinkedIn](https://www.linkedin.com/blog/engineering/ai/building-the-next-generation-of-job-search-at-linkedin) · linkedin.com · 2025-05-29
3. <a id="linkedin-s3"></a>[The AI Behind LinkedIn Recruiter search and recommendation systems](https://www.linkedin.com/blog/engineering/recommendations/ai-behind-linkedin-recruiter-search-and-recommendation-systems) · linkedin.com · 2019-04-22
4. <a id="linkedin-s4"></a>[Challenges and practical lessons from building a deep-learning-based ads CTR prediction model](https://www.linkedin.com/blog/engineering/machine-learning/challenges-and-practical-lessons-from-building-a-deep-learning-b) · linkedin.com · 2022-08-29
5. <a id="linkedin-s5"></a>[A closer look at the AI behind course recommendations on LinkedIn Learning, Part 2](https://www.linkedin.com/blog/engineering/learning/course-recommendations-ai-part-two) · linkedin.com · 2020-07-01
6. <a id="linkedin-s6"></a>[Scaling LLM-Based ranking systems with SGLang at LinkedIn](https://www.linkedin.com/blog/engineering/ai/scaling-llm-based-ranking-systems-with-sglang-at-linkedin) · linkedin.com · 2026-02-20
7. <a id="linkedin-s7"></a>[Unifying Messaging Experiences across LinkedIn](https://www.linkedin.com/blog/engineering/messaging-notifications/unifying-messaging-experiences-across-linkedin) · linkedin.com · 2023-01-26
8. <a id="linkedin-s8"></a>[Kafka Ecosystem at LinkedIn](https://www.linkedin.com/blog/engineering/open-source/kafka-ecosystem-at-linkedin) · linkedin.com · 2016-04-19

## Notion

[Цитаты и ограничения](products/notion.json) · Позиции: 4 · Записи: 28

### Notion

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Отображение страниц | — | React | Формировать разметку и отрисовывать страницу после загрузки данных её блоков в память. | [1](#notion-s1) |
| TransactionQueue | — | IndexedDB, SQLite | Сохранять локальную очередь правок до ответа сервера, выбирая хранилище в зависимости от платформы. | [1](#notion-s1) |
| Совместное редактирование текста | — | CRDT, Replicated Growable Array | Объединять одновременные правки текста нескольких авторов с помощью структуры данных на основе Replicated Growable Array. | [2](#notion-s2) |
| Форматирование текста | — | Peritext | Объединять изменения форматирования, например одновременное применение полужирного начертания и курсива, с помощью операций на основе Peritext. | [2](#notion-s2) |
| Offline Mode | — | SQLite | Хранить список доступных без сети страниц и данные для их отображения, не полагаясь на временный кэш. | [3](#notion-s3) |
| Синхронизация офлайн-правок | — | CRDT | Переводить выбранные для автономной работы страницы на модель данных, которая позволяет объединять конфликтующие правки после подключения к сети. | [3](#notion-s3) |
| Кэш страниц | macOS, Windows | SQLite | Ускорять загрузку страниц в настольных приложениях за счёт локального кэширования данных. | [4](#notion-s4) |
| Кэш страниц | Mobile | SQLite | Кэшировать данные страниц в нативном мобильном приложении. | [4](#notion-s4) |
| Кэш страниц | Web | WebAssembly, SQLite | Выполнять SQLite в браузере, чтобы ускорить переходы между страницами. | [4](#notion-s4) |
| Хранение файла SQLite | Web | Web Workers, Origin Private File System (OPFS) | Создавать или открывать файл локальной базы данных в фоновом потоке и сохранять его между сеансами. | [4](#notion-s4) |
| Доступ к SQLite из нескольких вкладок | Web | SharedWorker | Направлять запросы всех вкладок в рабочий поток одной активной вкладки и выбирать другую после её закрытия. | [4](#notion-s4) |
| Лексический поиск | — | Elasticsearch | Обновлять поисковый индекс по мере редактирования блоков, чтобы изменения можно было найти по тексту. | [7](#notion-s7) |
| Полная перестройка лексического индекса | — | Apache Spark, Elasticsearch, JVM | Распределять документы по шардам и собирать снимок индекса вне рабочего кластера, запуская узел Elasticsearch внутри каждой задачи Spark. | [7](#notion-s7) |
| Хранилище блоков | — | PostgreSQL | Хранить страницы, строки баз данных, заголовки и другие элементы редактора в общей структуре блоков. | [9](#notion-s9) |

### Notion AI

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Векторный поиск | — | turbopuffer | Хранить векторные индексы для поиска по смыслу и обслуживать каждое пространство имён как независимый индекс. | [8](#notion-s8) |
| Page State | — | Amazon DynamoDB | Сравнивать новое состояние фрагментов страницы с предыдущим, чтобы не пересчитывать векторные представления неизменившегося текста. | [8](#notion-s8) |
| Индексация векторных представлений | — | Ray, Anyscale | В ходе поэтапной миграции объединять подготовку текста на CPU и вычисление векторных представлений на GPU в одном конвейере. | [8](#notion-s8) |
| Обработка поисковых запросов | — | Ray Serve | Обслуживать модели, которые преобразуют запросы пользователей и агентов в векторы перед обращением к поисковому индексу. | [8](#notion-s8) |

### Notion Calendar

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Интерфейс приложения | iOS | SwiftUI | Строить интерфейс обновлённого календаря вокруг встроенной сетки на UIKit. | [5](#notion-s5) |
| Сетка календаря | iOS | UIKit | Управлять прокруткой сетки и синхронизировать горизонтальное перемещение дней с заголовками дат и событиями на весь день. | [5](#notion-s5) |
| **История** · Предыдущая версия приложения | iOS | React Native | Реализовывать предыдущую версию клиента для iPhone до перехода на SwiftUI и UIKit. | [5](#notion-s5) |
| **История** · Сетка календаря в предыдущей версии | iOS | Skia | Рисовать сетку календаря в клиенте на React Native до замены сетки на реализацию с UIKit. | [5](#notion-s5) |
| **История** · Жесты и анимация в предыдущей версии | iOS | Reanimated | Настраивать жесты и анимацию прокрутки в прежней версии календаря на React Native. | [5](#notion-s5) |

### Notion Mail

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Подключение почтового ящика | — | Gmail | Подключать существующий ящик Gmail как источник писем в версии Notion Mail на момент запуска. | [6](#notion-s6) |
| Автоматическая разметка входящих | — | Notion AI | Присваивать входящим письмам ярлыки по описанию интересующих пользователя тем и отбирать их для отдельных представлений. | [6](#notion-s6) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Озеро данных: поток изменений | — | PostgreSQL, Debezium, Apache Kafka | Передавать изменения записей из PostgreSQL в Kafka без регулярной полной выгрузки базы. | [9](#notion-s9) |
| Озеро данных: запись обновлений | — | Apache Hudi, Apache Kafka, Amazon S3 | Применять изменения из Kafka к данным в S3 с помощью Apache Hudi. | [9](#notion-s9) |
| Озеро данных: преобразование записей | — | Apache Spark | Обходить дерево блоков и преобразовывать связанные записи в денормализованные данные для последующей обработки. | [9](#notion-s9) |

### Источники: Notion

1. <a id="notion-s1"></a>[The data model behind Notion's flexibility](https://www.notion.com/blog/data-model-behind-notion) · notion.com · 2021-05-18
2. <a id="notion-s2"></a>[How Notion handles concurrent editing with CRDTs](https://www.notion.com/blog/how-notion-handles-concurrent-editing-with-crdts) · notion.com · 2026-09-18
3. <a id="notion-s3"></a>[How we made Notion available offline](https://www.notion.com/blog/how-we-made-notion-available-offline) · notion.com · 2025-12-11
4. <a id="notion-s4"></a>[How we sped up Notion in the browser with WASM SQLite](https://www.notion.com/blog/how-we-sped-up-notion-in-the-browser-with-wasm-sqlite) · notion.com · 2024-07-10
5. <a id="notion-s5"></a>[Rebuilding Notion Calendar for iOS](https://www.notion.com/blog/rebuilding-notion-calendar-for-ios) · notion.com · 2026-12-09
6. <a id="notion-s6"></a>[Introducing Notion Mail, a new inbox that thinks like you](https://www.notion.com/blog/introducing-notion-mail) · notion.com · 2025-04-15
7. <a id="notion-s7"></a>[Rebuilding Notion’s lexical search reindexer](https://www.notion.com/blog/rebuilding-notions-lexical-search-reindexer) · notion.com · 2026-08-10
8. <a id="notion-s8"></a>[Two years of vector search at Notion: 10x scale, 1/10th cost](https://www.notion.com/blog/two-years-of-vector-search-at-notion) · notion.com · 2026-02-19
9. <a id="notion-s9"></a>[Building and scaling Notion’s data lake](https://www.notion.com/blog/building-and-scaling-notions-data-lake) · notion.com · 2024-07-01

## Pinterest

[Цитаты и ограничения](products/pinterest.json) · Позиции: 8 · Записи: 24

### Pinterest

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Изображения | iOS | PINRemoteImage | Загружать, обрабатывать и кэшировать изображения в приложении Pinterest. | [7](#pinterest-s7) |
| Локальная сборка | iOS | Bazel, Clang | Ускорять сборку iOS-приложения за счёт кэширования и параллельных запусков компилятора. | [8](#pinterest-s8) |
| Клиентское приложение | Android | Kotlin | Писать код Android-приложения, выпускаемого для пользователей Pinterest. | [9](#pinterest-s9) |
| Дизайн-система Gestalt | Web | React | Предоставлять командам Pinterest общую библиотеку веб-компонентов с едиными правилами оформления. | [10](#pinterest-s10) |
| Пакет компонентов Gestalt | Web | ES Modules, CSS | Поставлять компоненты отдельными модулями JavaScript, а стили — одним заранее собранным файлом. | [10](#pinterest-s10) |

### Pinterest Ads

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Предобучение для ранжирования | — | Contrastive Learning | Обучать векторные представления пинов по взаимодействиям пользователей с контентом перед настройкой рекламной модели. | [4](#pinterest-s4) |
| Таблицы признаков | — | Knowledge Graph Embeddings | Дополнять признаки рекламной модели векторами из графа связей между сущностями. | [4](#pinterest-s4) |
| Вычисление рекламных оценок | — | CPU-GPU Hybrid Serving | Извлекать векторы из больших таблиц на CPU параллельно другим операциям, а прогноз рассчитывать на GPU. | [4](#pinterest-s4) |

### Pinterest Flashlight

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Визуальные рекомендации | — | Image Embeddings | Подбирать тематически близкие пины по исходному изображению из Pinterest или с другого сайта. | [5](#pinterest-s5) |

### Pinterest Homefeed

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Ранжирование ленты | — | TransAct V2 | Учитывать длинную историю действий пользователя при оценке вероятности клика по пину в главной ленте. | [3](#pinterest-s3) |
| TransAct V2 | — | Triton | Искать ближайшие векторы в истории пользователя без копирования всей последовательности для каждого кандидата. | [3](#pinterest-s3) |
| TransAct V2 | — | NVIDIA A10G | Выполнять расчёты трансформера на графических процессорах при ранжировании пинов. | [3](#pinterest-s3) |

### Pinterest Lens

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Визуальные рекомендации | — | Image Embeddings | Рекомендовать похожие пины по фотографии с камеры, сопоставляя её с изображениями из каталога. | [5](#pinterest-s5) |

### Pinterest Search

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| OmniSearchSage | — | HNSW | Находить пины и товары, векторы которых близки к вектору поискового запроса. | [1](#pinterest-s1) |
| Scorpion Model Server | — | C++, Scorpion Model Server | Вычислять вектор запроса на графических процессорах в момент поиска. | [1](#pinterest-s1) |
| Подготовка индекса | — | OmniSearchSage | Заранее вычислять векторы пинов и товаров раз в сутки, чтобы не пересчитывать их при каждом запросе. | [1](#pinterest-s1) |
| Обучение модели релевантности | — | Knowledge Distillation, Large Language Models | Передавать оценки большой языковой модели компактной модели, которая обрабатывает запросы пользователей. | [2](#pinterest-s2) |
| Оценка релевантности | — | Feedforward Neural Networks | Оценивать соответствие пина запросу по векторам запроса и пина, числовым и категориальным признакам. | [2](#pinterest-s2) |

### Pinterest Shop the Look

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Обнаружение товаров | — | ResNeXt101, Faster R-CNN, Feature Pyramid Networks | Определять границы и категории предметов разных размеров на фотографии перед подбором товаров. | [6](#pinterest-s6) |
| **История** · Поиск похожих товаров | — | FLANN | Находить кандидатов в древовидном индексе на первом этапе развития сервиса, до перехода к другим схемам индексации. | [6](#pinterest-s6) |
| Поиск похожих товаров | — | Locality-Sensitive Hashing | Преобразовывать векторы изображений в ключи обратного индекса для быстрого подбора похожих товаров. | [6](#pinterest-s6) |

### Pinterest Visual Search

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Обучение единой модели изображений | — | PyTorch, DistributedDataParallel | Распределять обучение модели, создающей общее векторное представление для Flashlight, Lens и Shop the Look. | [5](#pinterest-s5) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Развёртывание сервисов | — | Teletraan | Развёртывать внутренние сервисы Pinterest на большом числе серверов. | [7](#pinterest-s7) |
| Сбор журналов | — | Singer, Apache Kafka | Передавать журналы приложений в Kafka с помощью агента Singer. | [7](#pinterest-s7) |

### Источники: Pinterest

1. <a id="pinterest-s1"></a>[OmniSearchSage: Multi-Task Multi-Entity Embeddings for Pinterest Search](https://arxiv.org/html/2404.16260v1) · статья исследователей Pinterest · 2024-04-25
2. <a id="pinterest-s2"></a>[Improving Pinterest Search Relevance Using Large Language Models](https://arxiv.org/html/2410.17152v1) · статья исследователей Pinterest · 2024-10-22
3. <a id="pinterest-s3"></a>[TransAct V2: Lifelong User Action Sequence Modeling on Pinterest Recommendation](https://arxiv.org/html/2506.02267v1) · статья исследователей Pinterest · 2025-06-02
4. <a id="pinterest-s4"></a>[Multi-Faceted Large Embedding Tables for Pinterest Ads Ranking](https://arxiv.org/html/2508.05700v1) · статья исследователей Pinterest · 2025-08-07
5. <a id="pinterest-s5"></a>[Learning a Unified Embedding for Visual Search at Pinterest](https://arxiv.org/html/1908.01707v1) · статья исследователей Pinterest · 2019-08-05
6. <a id="pinterest-s6"></a>[Shop The Look: Building a Large Scale Visual Shopping System at Pinterest](https://arxiv.org/html/2006.10866) · статья исследователей Pinterest · 2020-06-18
7. <a id="pinterest-s7"></a>[Open Source | Pinterest Open Source](https://opensource.pinterest.com/) · opensource.pinterest.com · без даты
8. <a id="pinterest-s8"></a>[Pinterest iOS Development Xcode project usage](https://github.com/pinterest/xchammer/blob/master/Docs/PinterestFocusedXcodeProjects.md) · репозиторий · без даты
9. <a id="pinterest-s9"></a>[Android Announces Support for Kotlin](https://android-developers.googleblog.com/2017/05/android-announces-support-for-kotlin.html) · поставщик Google · 2017-05-17
10. <a id="pinterest-s10"></a>[Gestalt](https://github.com/pinterest/gestalt) · репозиторий · без даты

## Reddit

[Цитаты и ограничения](products/reddit.json) · Позиции: 5 · Записи: 23

### Devvit

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Devvit Web: обработка запросов | — | Node.js | Запускать серверный обработчик приложения на время выполнения запроса и отправки ответа. | [7](#reddit-s7) |
| Devvit Web: серверный SDK | — | @devvit/server, Reddit API | Предоставлять серверной части приложений доступ к API Reddit через SDK. | [7](#reddit-s7) |
| Хранилище приложений | — | Redis | Хранить состояние приложения отдельно для каждого сообщества, выделяя каждой установке своё пространство ключей. | [8](#reddit-s8) |

### Reddit

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Интерфейс ленты | Android | Jetpack Compose | Переписать интерфейс ленты, чтобы упростить поддержку кода и исправление ошибок. | [1](#reddit-s1) |
| Запуск и прокрутка ленты | Android | Baseline Profiles | Ускорять запуск приложения и уменьшать число зависших кадров при прокрутке ленты за счёт профилей типовых действий. | [1](#reddit-s1) |
| Сборка приложения | Android | R8 | Оптимизировать байткод в полном режиме R8, чтобы ускорить холодный запуск приложения. | [1](#reddit-s1) |
| Загрузка ленты | iOS | Objective-C | Вынести загрузку страниц ленты и разбор ответов API в отдельный класс, который сообщает контроллеру о новых данных через делегата. | [2](#reddit-s2) |
| Карточки публикаций | iOS | UIKit | Размещать представления разных типов публикаций в универсальной ячейке, чтобы переиспользовать заголовок и панель комментариев. | [2](#reddit-s2) |
| Библиотека веб-клиентов | Web | GraphQL | Упростить подключение веб-клиентов Reddit к GraphQL через общую библиотеку. | [3](#reddit-s3) |

### Reddit Ads

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Потоковая обработка данных | — | Apache Kafka | Передавать актуальные данные рекламной системе в реальном времени. | [3](#reddit-s3) |
| Reddit Pixel | Web | JavaScript | Отслеживать действия посетителей на сайте рекламодателя для оценки конверсий рекламной кампании. | [6](#reddit-s6) |
| Передача конверсий | — | Reddit Conversions API | Передавать события конверсий с сервера рекламодателя напрямую в Reddit, дополняя данные браузерного пикселя. | [6](#reddit-s6) |

### Reddit Search

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Поисковый движок | — | Lucidworks Fusion, Apache Solr | Обрабатывать запросы к индексу публикаций при высокой нагрузке после перехода с CloudSearch в 2017 году. | [4](#reddit-s4) |
| Подготовка данных для индексации | — | Apache Hive | Собирать данные о публикациях для индекса четырьмя запросами вместо первоначальной сложной цепочки обработки. | [4](#reddit-s4) |
| **История** · Поисковый движок | — | Amazon CloudSearch | Обслуживать поисковые запросы до перехода на Lucidworks Fusion в 2017 году. | [4](#reddit-s4) |
| Reddit Answers | — | Conversational AI | Отвечать на вопросы сводкой подходящих обсуждений со ссылками на сообщества и публикации, поддерживая уточняющие вопросы. | [5](#reddit-s5) |

### r/Place

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Холст 2017 года | Web | Canvas API | Отрисовывать общее полотно размером 1000 на 1000 пикселей, выделяя каждой плитке один пиксель. | [10](#reddit-s10) |
| Синхронизация холста 2017 года | — | WebSockets | Передавать подключённым клиентам изменения отдельных пикселей без повторной загрузки всего полотна. | [10](#reddit-s10) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Внутренняя панель состояния кластеров | — | Kubernetes | Показывать инженерам состояние их кластеров в распределённой инфраструктуре Reddit. | [3](#reddit-s3) |
| Baseplate.py | — | Python, Baseplate.py | Реализовать общий для сервисов Reddit подход к взаимодействию с серверной инфраструктурой на Python. | [9](#reddit-s9) |
| Baseplate.py: метрики | — | StatsD | Собирать показатели длительности и частоты запросов в приложениях на Baseplate.py. | [9](#reddit-s9) |
| Baseplate.py: трассировка | — | Zipkin | Прослеживать прохождение запросов между сервисами, использующими Baseplate.py. | [9](#reddit-s9) |
| Baseplate.py: ошибки | — | Sentry | Собирать и группировать сообщения об ошибках приложений на Baseplate.py. | [9](#reddit-s9) |

### Источники: Reddit

1. <a id="reddit-s1"></a>[Reddit improved app startup speed by over 50% using Baseline Profiles and R8](https://android-developers.googleblog.com/2024/12/reddit-improved-app-startup-speed-using-baseline-profiles-r8.html) · Android Developers, с участием Reddit · 2024-12-12
2. <a id="reddit-s2"></a>[Building the Feed for the Reddit iOS App](https://redditinc.com/news/building-the-feed-for-the-reddit-ios-app) · redditinc.com · 2017-06-08
3. <a id="reddit-s3"></a>[Making GAINS in Reddit Engineering](https://redditinc.com/news/making-gains-in-reddit-engineering) · redditinc.com · 2020-07-06
4. <a id="reddit-s4"></a>[The Search for Better Search at Reddit](https://redditinc.com/news/the-search-for-better-search-at-reddit) · redditinc.com · 2017-09-07
5. <a id="reddit-s5"></a>[Introducing Reddit Answers](https://redditinc.com/news/introducing-reddit-answers) · redditinc.com · 2024-12-09
6. <a id="reddit-s6"></a>[Reporting Tools | Reddit for Business](https://business.reddit.com/advertise/reporting) · business.reddit.com · без даты
7. <a id="reddit-s7"></a>[Devvit Web | Reddit for Developers](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview) · developers.reddit.com · без даты
8. <a id="reddit-s8"></a>[Redis | Reddit for Developers](https://developers.reddit.com/docs/capabilities/server/redis) · developers.reddit.com · без даты
9. <a id="reddit-s9"></a>[baseplate.py](https://github.com/reddit/baseplate.py) · репозиторий · без даты
10. <a id="reddit-s10"></a>[How We Built r/Place](https://redditinc.com/news/how-we-built-rplace) · redditinc.com · 2017-04-13

## Slack

[Цитаты и ограничения](products/slack.json) · Позиции: 3 · Записи: 23

### Slack

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Emoji Picker | Web | React | Хранить состояние панели выбора эмодзи в корневом компоненте и передавать его дочерним элементам для отрисовки. | [1](#slack-s1) |
| Загрузка веб-клиента | Web | Service Workers, Cache API | Сохранять файлы интерфейса в браузере, чтобы повторно запускать клиент даже без подключения к сети. | [2](#slack-s2) |
| Восстановление состояния клиента | Web | Redux, IndexedDB | Записывать локальную копию состояния Redux, чтобы при следующем запуске показать данные до ответа сервера. | [2](#slack-s2) |
| Оболочка приложения | Desktop | Electron | Запускать веб-приложение Slack в кроссплатформенной оболочке с доступом к функциям настольной системы. | [3](#slack-s3) |
| Рабочие пространства | Desktop | Redux | Изолировать данные и состояние подключения каждого рабочего пространства без отдельного процесса для каждого из них. | [4](#slack-s4) |
| **История** · Рабочие пространства | Desktop | Electron | Запускать отдельную копию веб-клиента для каждого рабочего пространства до объединения их в одном процессе. | [4](#slack-s4) |
| Архитектура модулей | iOS | Swift | Создавать общую реализацию модуля на основе обобщённых типов и шаблонов, которую команды расширяют для новых функций. | [5](#slack-s5) |
| Обновления данных | iOS | Combine | Передавать обновления от поставщиков данных подписчикам вместо ручного управления уведомлениями и наблюдателями. | [5](#slack-s5) |
| Обработка JSON | Android | Moshi | Ускорить чтение и запись JSON и упростить работу с моделями данных на Kotlin. | [5](#slack-s5) |
| **История** · Обработка JSON | Android | Gson | Читать и записывать JSON до перехода на Moshi. | [5](#slack-s5) |
| Фоновые задачи | Android | WorkManager | Планировать фоновые задания после отказа от очереди с приоритетами. | [5](#slack-s5) |
| Guinness | Android | Retrofit, Moshi, Okio, OkHttp | Обрабатывать вызовы API в общей сетевой библиотеке с учётом особенностей протокола Slack. | [5](#slack-s5) |
| Поиск сообщений | — | Apache Solr | Отбирать и предварительно сортировать сообщения по признакам, которые поисковый сервер может быстро вычислить. | [7](#slack-s7) |
| Поиск по релевантности | — | Apache Lucene | Учитывать, насколько хорошо текст сообщения соответствует словам запроса, при ранжировании выдачи. | [7](#slack-s7) |
| Обучение модели ранжирования | — | Apache Spark ML, SVM | На размеченных примерах определить веса признаков для повторной сортировки результатов поиска. | [7](#slack-s7) |
| Доставка событий | — | WebSockets | Поддерживать постоянное соединение с сервером, чтобы клиент получал события в реальном времени. | [8](#slack-s8) |
| Webapp API | — | Hack | Принимать запросы клиентов на отправку сообщений и передавать сообщения сервису Admin Server для маршрутизации. | [8](#slack-s8) |
| Серверы обмена сообщениями | — | Java | Реализовать серверы каналов, клиентских подключений, маршрутизации сообщений и статуса присутствия пользователей. | [8](#slack-s8) |
| Обнаружение серверов каналов | — | Consul | Получать актуальную конфигурацию кольца хеширования для маршрутизации событий на сервер нужного канала. | [8](#slack-s8) |
| Подключение к Gateway Servers | — | Envoy | Передавать запрос клиента на установку WebSocket-соединения из ближайшего пограничного региона на сервер шлюза. | [8](#slack-s8) |

### Slack Clips

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Расшифровка записей | — | Amazon Transcribe | Преобразовывать речь из аудио- и видеосообщений в текст, доступный для поиска. | [6](#slack-s6) |

### Slack Huddles

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Субтитры | — | Amazon Transcribe, Amazon Chime SDK | Показывать участникам субтитры по мере разговора. | [6](#slack-s6) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Распределённое хранение данных | — | Vitess, MySQL | Горизонтально масштабировать хранилище MySQL, которое обслуживает в том числе отправку сообщений и Slack Connect. | [9](#slack-s9) |

### Источники: Slack

1. <a id="slack-s1"></a>[Rebuilding Slack’s Emoji Picker in React](https://slack.engineering/rebuilding-slacks-emoji-picker-in-react/) · slack.engineering · 2017-05-23
2. <a id="slack-s2"></a>[Service Workers at Slack: Our Quest for Faster Boot Times and Offline Support](https://slack.engineering/service-workers-at-slack-our-quest-for-faster-boot-times-and-offline-support/) · slack.engineering · 2019-08-29
3. <a id="slack-s3"></a>[Interop’s Labyrinth: Sharing Code Between Web & Electron Apps](https://slack.engineering/interops-labyrinth-sharing-code-between-web-electron-apps/) · slack.engineering · 2018-01-31
4. <a id="slack-s4"></a>[When a rewrite isn’t: rebuilding Slack on the desktop](https://slack.engineering/rebuilding-slack-on-the-desktop/) · slack.engineering · 2019-07-22
5. <a id="slack-s5"></a>[Scaling Slack’s Mobile Codebases: Modernization](https://slack.engineering/scaling-slacks-mobile-codebases-modernization/) · slack.engineering · 2022-05-04
6. <a id="slack-s6"></a>[Amazon Transcribe Customers](https://aws.amazon.com/transcribe/customers/) · поставщик AWS · без даты
7. <a id="slack-s7"></a>[Search at Slack](https://slack.engineering/search-at-slack/) · slack.engineering · 2017-02-07
8. <a id="slack-s8"></a>[Real-time Messaging](https://slack.engineering/real-time-messaging/) · slack.engineering · 2023-04-11
9. <a id="slack-s9"></a>[Scaling Datastores at Slack with Vitess](https://slack.engineering/scaling-datastores-at-slack-with-vitess/) · slack.engineering · 2020-12-01

## Twitch

[Цитаты и ограничения](products/twitch.json) · Позиции: 5 · Записи: 25

### Twitch

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| **История** · Приём видеопотоков в точках присутствия | — | HAProxy | Принимать потоки стримеров и пересылать их в заранее заданный центр обработки до перехода на Intelligest. | [1](#twitch-s1) |
| Intelligest Routing Service | — | AWS | Выбирать центр обработки для входящего потока с учётом доступных вычислительных ресурсов и загрузки магистральной сети. | [1](#twitch-s1) |
| Транскодирование прямых трансляций | — | RTMP, HLS | Преобразовывать входящий поток стримера в варианты с разным разрешением и битрейтом для воспроизведения при разной скорости соединения. | [2](#twitch-s2) |
| Поиск трансляций, каналов, категорий и видео | Backend | Amazon OpenSearch Service | Отбирать совпадения по словам запроса перед повторным ранжированием моделью. | [2](#twitch-s2) |
| Персональные рекомендации каналов | Backend | Apache Airflow | Управлять обучением и развёртыванием моделей через внутренний фреймворк на основе Airflow. | [2](#twitch-s2) |
| Веб-клиент Twilight | Web | TypeScript, React | Строить интерфейс настольной веб-версии Twitch, включая страницы каналов. | [2](#twitch-s2) |
| Приложения Tachyon | Web | TypeScript, React | Разрабатывать веб-приложения Twitch, включая мобильную версию сайта, на основе общих пакетов монорепозитория. | [2](#twitch-s2) |
| Starshot | Smart TV и консоли | React Native | Разрабатывать единый набор приложений для телевизоров Samsung и LG и консоли Nintendo Switch. | [2](#twitch-s2) |
| Нативное приложение | Android | Kotlin | Реализовать основную часть клиентского кода приложения Twitch для Android. | [2](#twitch-s2) |
| Нативное приложение | iOS | Swift | Реализовать почти весь клиентский код приложения Twitch для iOS. | [2](#twitch-s2) |
| Трансляции 2K | — | HEVC | Кодировать трансляции партнёров и компаньонов в разрешении 1440p с битрейтом до 9 Мбит/с. | [4](#twitch-s4) |
| Трансляции до 1080p | — | AVC | Кодировать видео для трансляций с разрешением 1080p и ниже. | [4](#twitch-s4) |
| Единый API клиентских приложений | — | GraphQL | Предоставлять сайту, мобильным, консольным и настольным клиентам единый интерфейс к данным микросервисов. | [7](#twitch-s7) |
| Chaos Mode | — | GraphQL | На тестовом стенде имитировать недоступность отдельных сервисов, чтобы проверить поведение интерфейса при неполных данных. | [7](#twitch-s7) |

### Twitch Chat

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| **История** · Сервер IRC | — | Python | Обслуживать соединения чата до перехода на Go в конце 2013 года. | [5](#twitch-s5) |
| Сервер IRC | — | Go, IRC | Обслуживать параллельные подключения к чату, выделяя по три горутины на каждое соединение. | [5](#twitch-s5) |
| Channel Chat Message | — | EventSub | Передавать боту сообщения выбранного канала по подписке. | [6](#twitch-s6) |
| Send Chat Message | — | Twitch API | Отправлять сообщения от имени бота в чат канала и отвечать на конкретное сообщение по его идентификатору. | [6](#twitch-s6) |

### Twitch Dual Format

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Кодирование на устройстве стримера | — | Enhanced Broadcasting | Передавать одновременно вертикальную и горизонтальную версии эфира для просмотра на телефоне и компьютере. | [4](#twitch-s4) |

### Twitch Enhanced Broadcasting

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Локальное кодирование в бета-версии | Desktop | NVIDIA GeForce RTX | Кодировать трансляцию сразу в нескольких разрешениях на видеокарте стримера. | [3](#twitch-s3) |
| Автонастройка трансляции в бета-версии | Desktop | OBS Studio | Автоматически подбирать настройки трансляции по производительности компьютера и скорости исходящего соединения. | [3](#twitch-s3) |

### Twitch EventSub

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Хранилище подписок | — | Amazon DynamoDB | Хранить адреса доставки уведомлений и другие метаданные подписок сторонних приложений. | [2](#twitch-s2) |
| Очередь уведомлений | — | Amazon SQS | Асинхронно передавать уведомления диспетчеру, который рассылает их подписчикам. | [2](#twitch-s2) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Tahoe | — | Amazon S3 | Хранить аналитические данные после преобразования в центральном сервисе пакетной загрузки. | [2](#twitch-s2) |
| Tahoe | — | Amazon Redshift, AWS Glue Data Catalog, Amazon Redshift Spectrum | Дать командам отдельные кластеры для запросов к общему хранилищу аналитических данных. | [2](#twitch-s2) |

### Источники: Twitch

1. <a id="twitch-s1"></a>[Ingesting Live Video Streams at Global Scale](https://blog.twitch.tv/en/2022/04/26/ingesting-live-video-streams-at-global-scale/) · blog.twitch.tv · 2022-04-26
2. <a id="twitch-s2"></a>[Twitch State of Engineering 2023](https://blog.twitch.tv/en/2023/09/28/twitch-state-of-engineering-2023/) · blog.twitch.tv · 2023-09-28
3. <a id="twitch-s3"></a>[Introducing the Enhanced Broadcasting Beta](https://blog.twitch.tv/en/2024/01/08/introducing-the-enhanced-broadcasting-beta/) · blog.twitch.tv · 2024-01-08
4. <a id="twitch-s4"></a>[Introducing Dual Format and 2k Streaming on Twitch](https://blog.twitch.tv/en/2026/06/17/introducing-dual-format-and-2k-streaming-on-twitch/) · blog.twitch.tv · 2026-06-17
5. <a id="twitch-s5"></a>[Go’s march to low-latency GC](https://blog.twitch.tv/en/2016/07/05/gos-march-to-low-latency-gc-a6fa96f06eb7/) · blog.twitch.tv · 2016-07-05
6. <a id="twitch-s6"></a>[Sending and Receiving Chat Messages](https://dev.twitch.tv/docs/chat/send-receive-messages/) · dev.twitch.tv · без даты
7. <a id="twitch-s7"></a>[Automated Chaos Testing on the Front-end](https://blog.twitch.tv/en/2022/01/10/automated-chaos-testing-on-the-front-end/) · blog.twitch.tv · 2022-01-10

## Uber

[Цитаты и ограничения](products/uber.json) · Позиции: 4 · Записи: 20

### Uber Driver

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Preferences Hub | — | RIBs | Собирать экран настроек водителя из независимых компонентов, чтобы команды могли добавлять новые параметры через плагины и управлять ими с сервера. | [3](#uber-s3) |

### Uber Eats

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Поиск блюд и ресторанов | — | Knowledge Graph | Определять по связям между понятиями о еде, что ищет пользователь, и находить варианты при отсутствии прямых совпадений. | [4](#uber-s4) |
| Расширение поисковых запросов | — | query2vec | Находить близкие по смыслу запросы по тому, из каких ресторанов пользователи заказывали еду после поиска. | [4](#uber-s4) |
| Orders Near You | — | Apache Pinot | Показывать пользователю, какие блюда недавно заказали поблизости, выполняя аналитические запросы по свежим данным о заказах. | [5](#uber-s5) |
| Orders Near You — геопространственный индекс | — | H3 | Ускорять поиск в заданном радиусе: выбирать целиком попавшие в круг ячейки и проверять точное расстояние только на границе. | [5](#uber-s5) |

### Uber Freight

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Freight Search | — | Java | Реализовать поисковый слой, объединяющий описания данных разных сервисов с конвейерами загрузки на JVM. | [6](#uber-s6) |
| Freight Search — построение индекса | — | Apache Spark | Параллельно читать данные из разных источников и собирать исходный набор документов поискового индекса. | [6](#uber-s6) |
| Freight Search — обновление индекса | — | Apache Flink | После первоначальной загрузки читать поток изменений исходных записей и обновлять затронутые документы за несколько секунд. | [6](#uber-s6) |
| Freight Search — поиск грузов | — | OpenSearch | Индексировать документы, собранные из фрагментов разных сервисов, для поиска грузов по отправителю, сроку или маршруту. | [6](#uber-s6) |

### Uber Rides

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Uber Rider | iOS | Swift, Objective-C | Разрабатывать приложение пассажира преимущественно на Swift, сочетая его с модулями на Objective-C. | [1](#uber-s1) |
| Сборка Uber Rider | iOS | LLVM | Уменьшать размер приложения, заменяя повторяющиеся последовательности машинных инструкций из разных модулей вызовами общей функции. | [1](#uber-s1) |
| IRIS — события поездок в аэропортах | — | Apache Kafka | Получать сообщения о назначении водителя на поездку, снятии назначения и отмене поездки. | [2](#uber-s2) |
| IRIS — интеграция с аэропортами | — | Apache Flink | Обрабатывать поток событий поездок и передавать данные системам аэропортов для автоматического пропуска автомобилей. | [2](#uber-s2) |
| IRIS — состояние поездки | — | Docstore | Сверять фактическое состояние поездки, если сообщение об отмене пришло раньше сообщения о назначении водителя. | [2](#uber-s2) |
| Карты спроса и предложения | — | H3 | Группировать события по шестиугольным ячейкам карты города и сопоставлять спрос с числом доступных машин для расчёта динамических тарифов. | [7](#uber-s7) |

### Общие системы и сведения без привязки к продукту

| Компонент | Платформа | Технологии | Задача | Источник |
|---|---|---|---|---|
| Карты и маршрутизация — DeepETA | — | Linear Transformer | Уточнять прогноз времени прибытия по дорожному графу с учётом места, времени и трафика, избегая вычисления полной матрицы внимания. | [8](#uber-s8) |
| DeepETA — обучение и развёртывание | — | Canvas, Michelangelo | Обучать модель поправки ко времени прибытия и развёртывать её на платформе машинного обучения Uber. | [8](#uber-s8) |
| DeepETA — расчёт прогноза | — | Michelangelo Online | Передавать базовую оценку маршрутизатора и дополнительные признаки в сервис модели для получения прогноза в реальном времени. | [8](#uber-s8) |
| IngestionNext — загрузка в озеро данных | — | Apache Kafka, Apache Flink | Читать события из Kafka потоковыми заданиями Flink, чтобы новые данные становились доступны аналитикам за минуты вместо часов. | [9](#uber-s9) |
| IngestionNext — хранение таблиц | — | Apache Hudi | Записывать данные с поддержкой транзакций, отката изменений и чтения предыдущих версий таблиц. | [9](#uber-s9) |

### Источники: Uber

1. <a id="uber-s1"></a>[How Uber Deals with Large iOS App Size](https://www.uber.com/us/en/blog/how-uber-deals-with-large-ios-app-size/) · uber.com · 2021-02-26
2. <a id="uber-s2"></a>[Ready for Take-Off: Streamlining the Airport Experience](https://www.uber.com/us/en/blog/streamlining-the-airport-experience/) · uber.com · 2026-12-01
3. <a id="uber-s3"></a>[Architecting a Safe, Scalable, and Server-Driven Platform for Driver Preferences with RIBs](https://www.uber.com/us/en/blog/carbon-driver-app-preferences-ribs/) · uber.com · 2019-03-01
4. <a id="uber-s4"></a>[Food Discovery with Uber Eats: Building a Query Understanding Engine](https://www.uber.com/us/en/blog/uber-eats-query-understanding/) · uber.com · 2018-06-10
5. <a id="uber-s5"></a>[‘Orders Near You’ and User-Facing Analytics on Real-Time Geospatial Data](https://www.uber.com/us/en/blog/orders-near-you/) · uber.com · 2021-07-20
6. <a id="uber-s6"></a>[Freight Search: Composing a Shared Search Index from Independently Owned Fragments](https://www.uber.com/ca/en/blog/high-performance-search-platform/) · uber.com · 2026-10-27
7. <a id="uber-s7"></a>[H3: Uber’s Hexagonal Hierarchical Spatial Index](https://www.uber.com/us/en/blog/h3/) · uber.com · 2018-06-27
8. <a id="uber-s8"></a>[DeepETA: How Uber Predicts Arrival Times Using Deep Learning](https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/) · uber.com · 2022-02-10
9. <a id="uber-s9"></a>[From Batch to Streaming: Accelerating Data Freshness in Uber’s Data Lake](https://www.uber.com/us/en/blog/from-batch-to-streaming-accelerating-data-freshness-in-ubers-data-lake/) · uber.com · 2025-12-11
