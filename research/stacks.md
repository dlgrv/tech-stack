# Технологии по продуктам и компонентам

[Сводка, методика и ограничения](README.md) · Каждая строка — отдельная задача. В колонке «Источник» указан год или дата публикации / обновления. Метка «История» означает замену или прекращение применения в указанном контексте, а не во всей компании. Отсутствие метки не подтверждает использование сегодня.

[Airbnb](#airbnb) · [Discord](#discord) · [Figma](#figma) · [GitHub](#github) · [Google](#google) · [Meta](#meta) · [Microsoft](#microsoft) · [Netflix](#netflix) · [OpenAI](#openai) · [Shopify](#shopify) · [Spotify](#spotify) · [Stripe](#stripe) · [Vercel](#vercel)

## Airbnb

[Цитаты, полные URL и ограничения](products/airbnb.json) · Продуктовые позиции: 4 · Источники: 9 · Записи: 21

### Airbnb

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Ранжирование поисковых фильтров | SIFT (Search Intent-to-Filter Transformer) | Подбирать гостю фильтры по истории поиска и бронирований, прогнозируя применение фильтра и вероятность бронирования. | [airbnb.tech · 2026-12-15](https://airbnb.tech/ai-ml/beyond-the-mlp-sequence-modeling-for-search-filter-ranking/) |
| Оркестрация платежей | Multi-Step Transactions (MST) | Управлять многоэтапной оплатой, когда гость завершает действие во внешнем приложении или на сайте провайдера. | [airbnb.tech · 2026-02-25](https://airbnb.tech/payments/pay-as-a-local/) |
| Подключение местных способов оплаты | YAML | Описывать правила доступности, поля формы и условия возврата в единой конфигурации способа оплаты. | [airbnb.tech · 2026-02-25](https://airbnb.tech/payments/pay-as-a-local/) |
| Подтверждение асинхронных платежей | Webhooks | Получать от провайдера подтверждение оплаты вне Airbnb и обновлять статус платежа. | [airbnb.tech · 2026-02-25](https://airbnb.tech/payments/pay-as-a-local/) |
| Серверный рендеринг страниц · Web | Express, Node.js, React | Формировать HTML веб-страниц на сервере из компонентов React. | [airbnb.tech · 2023-05-17](https://airbnb.tech/web/improving-performance-with-http-streaming/) |
| Загрузка страниц · Web | HTTP Streaming | Отправлять начало HTML с ресурсами страницы до завершения рендеринга остального документа. | [airbnb.tech · 2023-05-17](https://airbnb.tech/web/improving-performance-with-http-streaming/) |
| Дизайн-система · iOS | SwiftUI | Реализовать переиспользуемые компоненты интерфейса приложения в декларативном виде. | [airbnb.tech · 2023-09-21](https://airbnb.tech/mobile/unlocking-swiftui-at-airbnb/) |
| Обновление интерфейса · iOS | SwiftUI, ObservableObject | Перерисовывать экран при изменении состояния в StateStore. | [airbnb.tech · 2023-09-21](https://airbnb.tech/mobile/unlocking-swiftui-at-airbnb/) |
| Архитектура экранов · Android | Trio, Jetpack Compose | Строить экраны приложения на базе декларативного интерфейса Compose. | [airbnb.tech · 2024-03-28](https://airbnb.tech/mobile/introducing-trio-part-i/) |
| Состояние экранов Trio · Android | Mavericks | Хранить состояние навигации и приложения в модели представления экрана. | [airbnb.tech · 2024-03-28](https://airbnb.tech/mobile/introducing-trio-part-i/) |

### Airbnb Experiences

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Поиск впечатлений | Mussel | Получать производные данные для поиска впечатлений через общее хранилище по ключу. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/from-static-rate-limiting-to-adaptive-traffic-management-in-airbnbs-key-value-store/) |

### Airbnb Homes

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Поиск жилья | Two-tower network | Вычислять векторные представления запроса гостя и объявления для предварительного отбора жилья. | [airbnb.tech · 2025-04-01](https://airbnb.tech/ai-ml/embedding-based-retrieval-for-airbnb-search/) |
| Поисковый индекс | Inverted File Index (IVF) | Отбирать объявления из ближайших к запросу кластеров, используя номер кластера как фильтр поиска. | [airbnb.tech · 2025-04-01](https://airbnb.tech/ai-ml/embedding-based-retrieval-for-airbnb-search/) |
| Поиск жилья | Mussel | Читать производные данные из общего хранилища по ключу при поиске жилья. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/from-static-rate-limiting-to-adaptive-traffic-management-in-airbnbs-key-value-store/) |

### Airbnb Services

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Поиск услуг | Mussel | Обращаться к общему хранилищу производных данных при поиске услуг. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/from-static-rate-limiting-to-adaptive-traffic-management-in-airbnbs-key-value-store/) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Mussel v1 — управление узлами | **История** · Chef, Amazon EC2 | Масштабировать и заменять узлы с помощью сценариев Chef до перехода на манифесты Kubernetes в Mussel v2. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/building-a-next-generation-key-value-store-at-airbnb/) |
| Mussel v2 — диспетчер запросов | Kubernetes | Горизонтально масштабировать экземпляры диспетчера без локального состояния. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/building-a-next-generation-key-value-store-at-airbnb/) |
| Mussel v2 — журнал записи | Apache Kafka | Сохранять операции записи до последовательного применения изменений в хранилище. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/building-a-next-generation-key-value-store-at-airbnb/) |
| Mussel v2 — пакетная загрузка | Apache Airflow, Amazon S3 | Подготавливать данные из аналитического хранилища в стандартном формате и загружать их в S3 для импорта. | [airbnb.tech · 2026-02-25](https://airbnb.tech/infrastructure/building-a-next-generation-key-value-store-at-airbnb/) |
| Оркестрация инфраструктурных задач | Skipper, Apache Flink | Управлять жизненным циклом заданий Flink с сохранением прогресса между перезапусками. | [airbnb.tech · 2026-04-29](https://airbnb.tech/infrastructure/skipper-building-airbnbs-embedded-workflow-engine/) |
| Skipper — хранение состояния | MySQL, Unified Data Store | Сохранять состояние процесса в уже используемой сервисом базе: MySQL либо внутреннем Unified Data Store. | [airbnb.tech · 2026-04-29](https://airbnb.tech/infrastructure/skipper-building-airbnbs-embedded-workflow-engine/) |

## Discord

[Цитаты, полные URL и ограничения](products/discord.json) · Продуктовые позиции: 5 · Источники: 10 · Записи: 36

### Discord Desktop

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Оболочка клиента · Windows | Electron | Запускать веб-интерфейс как настольное приложение с доступом к функциям вроде внутриигрового оверлея. | [discord.com · 2024-12-13](https://discord.com/blog/how-discord-seamlessly-upgraded-millions-of-users-to-64-bit-architecture) |
| Браузерный движок · Windows | Chromium | Ограничивать объём памяти браузерного движка, чтобы оставить ресурсы запущенной игре. | [discord.com · 2024-12-13](https://discord.com/blog/how-discord-seamlessly-upgraded-millions-of-users-to-64-bit-architecture) |
| Нативный медиадвижок · Desktop | C++, WebRTC | Обрабатывать медиапотоки звонков в общем движке на базе нативной библиотеки WebRTC. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Отображение вложений · Desktop | React | Обрабатывать флаг анимации изображения вместо проверки только расширения файла. | [discord.com · 2025-03-12](https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif) |

### Discord Mobile

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Интерфейс · iOS | React Native | Разрабатывать приложение для iOS с переиспользованием бизнес-логики веб-клиента. | [discord.com · 2018-07-26](https://discord.com/blog/why-discord-is-sticking-with-react-native) |
| Интерфейс · Android | React Native | Перестроить Android-клиент на общей мобильной платформе, сохранив характерные для Android элементы интерфейса. | [discord.com · 2022-08-01](https://discord.com/blog/android-react-native-framework-update) |
| Нативный медиадвижок · iOS | C++, WebRTC | Обрабатывать аудио и видео звонка в том же нативном движке, что и на компьютере. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Нативный медиадвижок · Android | C++, WebRTC | Обрабатывать аудио и видео звонка в том же нативном движке, что и на компьютере. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Декодирование анимированных изображений · iOS | libwebp, SDWebImageWebPCoder | Декодировать анимированный WebP в реальном времени без отставания при воспроизведении. | [discord.com · 2025-03-12](https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif) |

### Discord Social SDK

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Голосовая подсистема | WebRTC | Обеспечивать голосовую связь в SDK с отдельным потоком диагностических событий для звонков. | [docs.discord.com · без даты](https://docs.discord.com/developers/discord-social-sdk/how-to/debug-log) |

### Discord Web

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Интерфейс · Web | React | Строить пользовательский интерфейс веб-клиента. | [discord.com · 2018-07-26](https://discord.com/blog/why-discord-is-sticking-with-react-native) |
| Хранилища состояния · Web | Flux | Организовать состояние веб-клиента в хранилищах, логику которых можно переиспользовать в iOS. | [discord.com · 2018-07-26](https://discord.com/blog/why-discord-is-sticking-with-react-native) |
| Звонки · Web | WebRTC | Вести аудио- и видеозвонки через реализацию WebRTC самого браузера. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Отображение вложений · Web | React | Определять по флагу is_animated, нужно ли воспроизводить анимацию вложения WebP или AVIF. | [discord.com · 2025-03-12](https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif) |

### Go Live

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Видеокодер | VP8, H.264 | Кодировать видеопоток трансляции форматом, который могут декодировать все зрители. | [discord.com · 2024-03-05](https://discord.com/blog/how-it-all-goes-live-an-overview-of-discords-streaming-technology) |
| Дополнительные видеокодеры | HEVC, AV1 | Кодировать трансляции на платформах, где доступны дополнительные кодеры HEVC или AV1. | [discord.com · 2024-03-05](https://discord.com/blog/how-it-all-goes-live-an-overview-of-discords-streaming-technology) |
| Управление качеством потока | WebRTC | Оценивать доступную пропускную способность сети для регулировки качества трансляции. | [discord.com · 2024-03-05](https://discord.com/blog/how-it-all-goes-live-an-overview-of-discords-streaming-technology) |
| Конвейер кодирования видео · Client | Rust | Обрабатывать видео на стороне клиента при кодировании трансляции. | [discord.com · 2020-02-04](https://discord.com/blog/why-discord-is-switching-from-go-to-rust) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Discord Gateway · Server | WebSockets | Доставлять клиенту события каналов, сообщений и присутствия по постоянному соединению. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Сигнализация голосовых соединений · Server | Elixir | Обрабатывать управляющие события подключения к голосовым каналам независимо от пересылки медиапотока. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Discord Guilds: выбор голосового сервера · Server | etcd | Хранить данные о доступности и загрузке голосовых серверов для выбора наименее загруженного сервера региона. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Discord Voice: сигнализация · Server | WebSockets | Настраивать пересылку медиа через отдельное соединение с выбранным голосовым сервером. | [discord.com · 2018-09-10](https://discord.com/blog/how-discord-handles-two-and-half-million-concurrent-voice-users-using-webrtc) |
| Read States · Server | **История** · Go | Отслеживать прочитанные каналы и сообщения до переноса сервиса на Rust. | [discord.com · 2020-02-04](https://discord.com/blog/why-discord-is-switching-from-go-to-rust) |
| Read States · Server | Rust | Обновлять состояние прочтения сообщений для каждого пользователя в каждом канале без прежних скачков задержки. | [discord.com · 2020-02-04](https://discord.com/blog/why-discord-is-switching-from-go-to-rust) |
| Хранилище сообщений · Server | **История** · Apache Cassandra | Хранить сообщения по каналам и интервалам времени до миграции кластера на ScyllaDB. | [discord.com · 2023-03-06](https://discord.com/blog/how-discord-stores-trillions-of-messages) |
| Хранилище сообщений · Server | ScyllaDB | Хранить историю сообщений в кластере из 72 узлов после миграции с Cassandra. | [discord.com · 2023-03-06](https://discord.com/blog/how-discord-stores-trillions-of-messages) |
| Сервис доступа к сообщениям · Server | Rust | Объединять одновременные запросы одних и тех же сообщений между API и базой данных. | [discord.com · 2023-03-06](https://discord.com/blog/how-discord-stores-trillions-of-messages) |
| Мигратор данных сообщений · Server | Rust | Переносить накопленные сообщения из Cassandra в ScyllaDB собственным инструментом миграции. | [discord.com · 2023-03-06](https://discord.com/blog/how-discord-stores-trillions-of-messages) |
| Поиск по сообщениям · Server | Elasticsearch | Разносить сообщения по поисковым индексам для быстрого поиска внутри сервера или личной переписки. | [discord.com · 2025-04-24](https://discord.com/blog/how-discord-indexes-trillions-of-messages) |
| Кластеры поиска · Server | Kubernetes, Elastic Cloud on Kubernetes (ECK) | Управлять развёртыванием и обновлением кластеров Elasticsearch через оператор Kubernetes. | [discord.com · 2025-04-24](https://discord.com/blog/how-discord-indexes-trillions-of-messages) |
| Очередь индексации сообщений · Server | **История** · Redis | Хранить очередь сообщений для индексации до замены Redis на PubSub. | [discord.com · 2025-04-24](https://discord.com/blog/how-discord-indexes-trillions-of-messages) |
| Очередь индексации сообщений · Server | PubSub | Сохранять сообщения в очереди при отставании индексации из-за сбоев Elasticsearch. | [discord.com · 2025-04-24](https://discord.com/blog/how-discord-indexes-trillions-of-messages) |
| Маршрутизатор индексации · Server | Tokio | Формировать отдельные пакеты сообщений для каждой пары кластер–индекс в асинхронных задачах. | [discord.com · 2025-04-24](https://discord.com/blog/how-discord-indexes-trillions-of-messages) |
| Media Proxy · Server | **История** · Go | Обрабатывать запросы к прокси изображений до его переноса на Rust. | [discord.com · 2025-03-12](https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif) |
| Media Proxy · Server | Rust, Lilliput | Передавать изображения AVIF в библиотеку обработки из переписанного на Rust медиапрокси. | [discord.com · 2025-03-12](https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif) |
| Media Proxy: обработка AVIF · Server | libyuv, aom, libavif | Обрабатывать AVIF через нативные зависимости библиотеки Lilliput, собранные для Media Proxy. | [discord.com · 2025-03-12](https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif) |

## Figma

[Цитаты, полные URL и ограничения](products/figma.json) · Продуктовые позиции: 6 · Источники: 10 · Записи: 26

### Dev Mode

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Локальный сервер контекста дизайна · Desktop | MCP | Передавать актуальные данные макета в редактор кода через локальный сервер. | [figma.com · 2025-09-23](https://www.figma.com/blog/design-context-everywhere-you-build/) |
| Инспектор компонентов | Code Connect | Показывать примеры кода из дизайн-системы команды вместо автоматически сгенерированных примеров. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/figma/code-connect/main/README.md) |
| Инспектор Figma Motion | CSS, JSON, React | Выдавать код анимации в выбранном формате для копирования разработчиком, а не исполнять его в инспекторе. | [figma.com · 2026-06-24](https://www.figma.com/blog/config-2026-recap/) |

### FigJam

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Общий слой интерфейса | React, TypeScript | Строить интерфейс доски отдельно от кода холста на C++. | [figma.com · 2023-05-03](https://www.figma.com/blog/how-figma-draws-inspiration-from-the-gaming-world/) |
| Общий движок холста · Web | C++, WebAssembly | Компилировать холст доски для работы в браузере с явным управлением памятью. | [figma.com · 2023-05-03](https://www.figma.com/blog/how-figma-draws-inspiration-from-the-gaming-world/) |
| Виджет Jambot | ChatGPT | Составлять краткую сводку идей прямо на общей доске. | [figma.com · 2023-08-23](https://www.figma.com/blog/give-ideas-more-space-with-jambot/) |

### Figma Buzz

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Работа с изображениями | Nano Banana Pro | Генерировать варианты графики для социальных сетей. | [figma.com · 2025-11-20](https://www.figma.com/blog/creativity-meets-precision-with-gemini-3-pro-with-nano-banana/) |

### Figma Design

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Холст · Web | WebGL | Отрисовывать бесконечный двумерный холст в браузере при запуске Figma Design. | [figma.com · 2025-09-18](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) |
| Общий слой интерфейса | React, TypeScript | Строить интерфейс редактора макетов отдельно от кода холста на C++. | [figma.com · 2023-05-03](https://www.figma.com/blog/how-figma-draws-inspiration-from-the-gaming-world/) |
| Общий движок холста · Web | C++, WebAssembly | Компилировать холст редактора макетов для работы в браузере с явным управлением памятью. | [figma.com · 2023-05-03](https://www.figma.com/blog/how-figma-draws-inspiration-from-the-gaming-world/) |
| Работа с изображениями | Nano Banana Pro | Создавать варианты продуктовых иллюстраций для прототипа в показанном Figma примере. | [figma.com · 2025-11-20](https://www.figma.com/blog/creativity-meets-precision-with-gemini-3-pro-with-nano-banana/) |
| Экспорт Figma Motion | MP4, WebM, Animated SVG, GIF | Экспортировать анимацию с временной шкалы в видео или анимированное изображение. | [figma.com · 2026-06-24](https://www.figma.com/blog/config-2026-recap/) |
| Figma Motion | MCP | Передавать анимированный фрейм агенту для реализации анимации в коде. | [figma.com · 2026-06-24](https://www.figma.com/blog/config-2026-recap/) |

### Figma Make

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Индекс исходного кода | MCP | Предоставлять агенту по запросу нужный фрагмент исходного кода файла Make вместо изображения прототипа. | [figma.com · 2025-09-23](https://www.figma.com/blog/design-context-everywhere-you-build/) |

### Figma Slides

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Модель документа для плагинов | Figma Plugin API | Давать плагинам возможность изменять сетку презентации через вложенные ряды слайдов. | [developers.figma.com · без даты](https://developers.figma.com/docs/plugins/working-in-slides/) |
| Работа с изображениями | Nano Banana Pro | Встраивать иллюстрацию в новую сцену для презентации по визуальному образцу. | [figma.com · 2025-11-20](https://www.figma.com/blog/creativity-meets-precision-with-gemini-3-pro-with-nano-banana/) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Графический движок · Web | WebGPU, WebGL | Переключать рендеринг с WebGPU на WebGL при сбоях графического устройства во время сеанса. | [figma.com · 2025-09-18](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) |
| Сборка рендерера · Web | C++, Emscripten, WebAssembly | Компилировать код рендерера на C++ в модуль WebAssembly для основного приложения. | [figma.com · 2025-09-18](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) |
| Обработка шейдеров | GLSL, Naga, WGSL | Преобразовывать шейдеры GLSL после обновления их синтаксиса в WGSL для WebGPU. | [figma.com · 2025-09-18](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) |
| Нативная сборка рендерера · x64/arm64 | Dawn, WebGPU | Исполнять вызовы WebGPU в нативной сборке движка, используемой для серверного рендеринга. | [figma.com · 2025-09-18](https://www.figma.com/blog/figma-rendering-powered-by-webgpu/) |
| Просмотр прототипов · Mobile | **История** · Skew | Реализовывать части мобильного движка воспроизведения прототипов до переноса кода на TypeScript. | [figma.com · 2024-05-01](https://www.figma.com/blog/figmas-journey-to-typescript-compiling-away-our-custom-programming-language/) |
| Просмотр прототипов · Mobile | TypeScript | Поддерживать логику проигрывателя прототипов, перенесённую со Skew. | [figma.com · 2024-05-01](https://www.figma.com/blog/figmas-journey-to-typescript-compiling-away-our-custom-programming-language/) |
| Загрузка файлов прототипов · Mobile | C++ | Заменить наиболее затратные участки загрузки файлов реализациями из основного движка. | [figma.com · 2024-05-01](https://www.figma.com/blog/figmas-journey-to-typescript-compiling-away-our-custom-programming-language/) |
| Сборка проигрывателя прототипов | esbuild | При сборке JavaScript исключать ненужные ветви кода для разных конфигураций проигрывателя. | [figma.com · 2024-05-01](https://www.figma.com/blog/figmas-journey-to-typescript-compiling-away-our-custom-programming-language/) |
| Multiplayer: десериализация файлов · Server | Rust | Хранить свойства узлов в векторе вместо BTreeMap, чтобы ускорить десериализацию и уменьшить расход памяти. | [figma.com · 2025-06-18](https://www.figma.com/blog/supporting-faster-file-load-times-with-memory-optimizations-in-rust/) |
| Удалённый сервер контекста дизайна · Server | MCP | Предоставлять доступ к макетам из IDE без установки настольного приложения Figma. | [figma.com · 2025-09-23](https://www.figma.com/blog/design-context-everywhere-you-build/) |

## GitHub

[Цитаты, полные URL и ограничения](products/github.json) · Продуктовые позиции: 11 · Источники: 15 · Записи: 38

### GitHub Actions

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Actions Runner Controller · Self-hosted runners | Kubernetes | Автоматически изменять число контейнеров с исполнителями заданий в кластере пользователя. | [docs.github.com · без даты](https://docs.github.com/en/actions/concepts/runners/actions-runner-controller) |
| Дистрибутив Actions Runner Controller · Self-hosted runners | Helm, OCI | Поставлять два чарта для установки контроллера и наборов исполнителей как пакеты OCI. | [docs.github.com · без даты](https://docs.github.com/en/actions/concepts/runners/actions-runner-controller) |
| Назначение заданий | Redis | Поддерживать согласованное состояние назначения заданий между регионами исполнения рабочих процессов. | [github.blog · 2026-08-12](https://github.blog/news-insights/company-news/github-availability-report-july-2026/) |

### GitHub CLI

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Исполняемый файл gh | Go | Собирать исполняемый файл gh из пакета с точкой входа в командную строку. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/cli/cli/trunk/docs/project-layout.md) |
| Диспетчер команд gh | Cobra | Передавать управление обработчику подкоманды gh issue list по аргументам командной строки. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/cli/cli/trunk/docs/project-layout.md) |

### GitHub Code Search

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Blackbird | Rust | Реализовать поисковый движок для поиска по исходному коду в репозиториях. | [github.blog · 2023-02-06](https://github.blog/engineering/architecture-optimization/the-technology-behind-githubs-new-code-search/) |
| Blackbird — индексация | Apache Kafka | Передавать документы от обходчиков репозиториев каждому шарду индекса через отдельную партицию топика. | [github.blog · 2023-02-06](https://github.blog/engineering/architecture-optimization/the-technology-behind-githubs-new-code-search/) |
| Blackbird — координатор запросов | Redis | Управлять квотами на поисковые запросы перед их распределением по кластеру. | [github.blog · 2023-02-06](https://github.blog/engineering/architecture-optimization/the-technology-behind-githubs-new-code-search/) |

### GitHub Codespaces

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Виртуальная машина | Linux | Предоставлять выделенную виртуальную машину под среду разработки при создании codespace. | [docs.github.com · без даты](https://docs.github.com/en/codespaces/about-codespaces/deep-dive) |
| Контейнер разработки · Linux | Docker | Создавать среду разработки из конфигурации devcontainer.json или стандартного образа. | [docs.github.com · без даты](https://docs.github.com/en/codespaces/about-codespaces/deep-dive) |
| Предварительная сборка сред | GitHub Actions | Автоматически обновлять предварительную сборку среды разработки при отправке изменений в настроенную ветку. | [docs.github.com · без даты](https://docs.github.com/en/codespaces/prebuilding-your-codespaces/about-github-codespaces-prebuilds) |

### GitHub Copilot

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Подбор контекста для чата · Visual Studio Code | Copilot embedding model | Находить фрагменты кода и документации по смыслу запроса, даже когда слова запроса и текста не совпадают. | [github.blog · 2025-09-24](https://github.blog/news-insights/product-news/copilot-new-embedding-model-vs-code/) |
| Обучение модели эмбеддингов | InfoNCE, Matryoshka Representation Learning | Обучать модель отличать подходящие фрагменты кода от почти идентичных, но нерелевантных примеров. | [github.blog · 2025-09-24](https://github.blog/news-insights/product-news/copilot-new-embedding-model-vs-code/) |
| Copilot agent runtime | Rust | Выполнять общий цикл агента, который используют приложение Copilot, CLI и SDK. | [github.blog · 2026-09-16](https://github.blog/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) |
| Copilot agent runtime | **История** · TypeScript, Node.js, V8 | Выполнять цикл агента в исходной реализации среды до её полной замены на Rust. | [github.blog · 2026-09-16](https://github.blog/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) |
| Cloud Agent | GitHub Actions | Запускать задания облачного агента Copilot на исполнителях GitHub Actions. | [github.blog · 2026-08-12](https://github.blog/news-insights/company-news/github-availability-report-july-2026/) |
| Code Review | GitHub Actions | Запускать задания автоматической проверки изменений кода через GitHub Actions. | [github.blog · 2026-08-12](https://github.blog/news-insights/company-news/github-availability-report-july-2026/) |

### GitHub Copilot CLI

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Подключение среды агента | Node.js, Node-API | Загружать среду агента на Rust как нативный модуль непосредственно в процесс CLI. | [github.blog · 2026-09-16](https://github.blog/ai-and-ml/generative-ai/migrating-the-github-copilot-runtime-to-rust-using-copilot/) |

### GitHub Desktop

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Настольный клиент | Electron | Запускать графический клиент GitHub как настольное приложение для Windows и macOS. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/desktop/desktop/development/README.md) |
| Пользовательский интерфейс | TypeScript, React | Реализовать графический интерфейс настольного клиента для работы с репозиториями. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/desktop/desktop/development/README.md) |

### GitHub Issues

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Кеш задач · Web | IndexedDB | Сохранять данные открытых задач между вкладками и сеансами для быстрого повторного просмотра. | [github.blog · 2026-05-14](https://github.blog/engineering/architecture-optimization/from-latency-to-instant-modernizing-github-issues-navigation-performance/) |
| Навигация по задачам · Web | Service Workers | При полном открытии страницы задачи сообщать серверу через заголовок запроса, что данные есть в локальном кеше. | [github.blog · 2026-05-14](https://github.blog/engineering/architecture-optimization/from-latency-to-instant-modernizing-github-issues-navigation-performance/) |
| Загрузка интерфейса · Web | React | Разделять код по маршрутам с помощью React.lazy, чтобы не загружать весь интерфейс при первом переходе. | [github.blog · 2026-05-14](https://github.blog/engineering/architecture-optimization/from-latency-to-instant-modernizing-github-issues-navigation-performance/) |
| Расширенный поиск | Elasticsearch | Выполнять поиск задач с вложенными группами условий и операторами AND и OR. | [github.blog · 2025-05-13](https://github.blog/developer-skills/application-development/github-issues-search-now-supports-nested-queries-and-boolean-operators-heres-how-we-rebuilt-it/) |
| Проверка новой реализации поиска | Ruby, Scientist | Сравнивать скорость старой и новой реализации поиска на выборке из 1% запросов пользователей. | [github.blog · 2025-05-13](https://github.blog/developer-skills/application-development/github-issues-search-now-supports-nested-queries-and-boolean-operators-heres-how-we-rebuilt-it/) |

### GitHub Mobile

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Клиент API · iOS | Apollo iOS, GraphQL | Генерировать статически типизированные модели ответов API по схеме GraphQL для клиента iOS. | [github.blog · 2020-09-23](https://github.blog/engineering/architecture-optimization/github-mobile-and-graphql/) |
| Клиент API · Android | Apollo Kotlin, GraphQL, Kotlin | Обрабатывать ответы GraphQL в приложении Android с помощью поддержки Kotlin в Apollo. | [github.blog · 2020-09-23](https://github.blog/engineering/architecture-optimization/github-mobile-and-graphql/) |
| Лента событий | GraphQL | Повторно использовать фрагмент actorFields в запросах ленты, чтобы унифицировать модель участника события. | [github.blog · 2020-09-23](https://github.blog/engineering/architecture-optimization/github-mobile-and-graphql/) |

### GitHub Pages

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Сборка сайтов | GitHub Actions | Выполнять задания сборки сайтов Pages на исполнителях GitHub Actions. | [github.blog · 2026-08-12](https://github.blog/news-insights/company-news/github-availability-report-july-2026/) |

### GitHub.com

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Основное веб-приложение · Web | Ruby, Ruby on Rails, Kubernetes | Обслуживать веб-запросы к основному приложению на Rails в контейнерах под управлением Kubernetes. | [github.blog · 2017-08-16](https://github.blog/engineering/infrastructure/kubernetes-at-github/) |
| Развёртывание веб-приложения | **История** · Capistrano | До перехода на Kubernetes обновлять код на каждом сервере веб-приложения и перезапускать процессы. | [github.blog · 2017-08-16](https://github.blog/engineering/infrastructure/kubernetes-at-github/) |
| Pull Requests | Vitess | Хранить данные запросов на слияние в отдельном пространстве ключей Vitess. | [github.blog · 2026-08-12](https://github.blog/news-insights/company-news/github-availability-report-july-2026/) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Реляционные базы данных | MySQL | Хранить реляционные данные GitHub в кластерах MySQL с разделением по предметным областям. | [github.blog · 2023-12-07](https://github.blog/engineering/infrastructure/upgrading-github-com-to-mysql-8-0/) |
| Горизонтальное шардирование | Vitess, MySQL | Распределять данные между шардами, когда для предметной области уже недостаточно одного ведущего узла MySQL. | [github.blog · 2023-12-07](https://github.blog/engineering/infrastructure/upgrading-github-com-to-mysql-8-0/) |
| Инфраструктура MySQL | Azure Virtual Machines | Размещать часть узлов MySQL на виртуальных машинах Azure наряду с физическими серверами собственного дата-центра. | [github.blog · 2023-12-07](https://github.blog/engineering/infrastructure/upgrading-github-com-to-mysql-8-0/) |
| Монолит GitHub | Microsoft Azure | Обслуживать часть запросов на чтение к монолиту в регионе Central US. | [github.blog · 2026-08-12](https://github.blog/news-insights/company-news/github-availability-report-july-2026/) |
| Хранилище Git — Rubicon (закрытое тестирование) | Azure Blob Storage | Хранить объекты Git в упакованном виде отдельно от вычислительных узлов, обслуживающих запросы. | [github.blog · 2026-11-05](https://github.blog/engineering/architecture-optimization/inside-githubs-new-git-storage-architecture/) |
| Маршрутизация Git — Rubicon (закрытое тестирование) | Spokes | Направлять запросы к репозиторию на назначенные ему виртуальные реплики, по возможности повторно используя прогретый кеш. | [github.blog · 2026-11-05](https://github.blog/engineering/architecture-optimization/inside-githubs-new-git-storage-architecture/) |

## Google

[Цитаты, полные URL и ограничения](products/google.json) · Продуктовые позиции: 16 · Источники: 23 · Записи: 50

### Android

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| WebView · Android | Blink | Отображать веб-страницы внутри приложений Android. | [developer.chrome.com · без даты](https://developer.chrome.com/docs/web-platform/blink) |
| Среда выполнения приложений | Android Runtime (ART), DEX | Исполнять байт-код приложений и части системных служб Android. | [source.android.com · без даты](https://source.android.com/docs/core/runtime) |
| Android Runtime (ART) | dex2oat | Компилировать DEX-файлы в исполняемый код для конкретного устройства при установке приложения. | [source.android.com · без даты](https://source.android.com/docs/core/runtime) |
| SystemUI / MobileIconViewModel | Kotlin, Kotlin Coroutines, StateFlow | Передавать разным представлениям индикатора мобильной связи единое состояние для выбранной SIM-карты, включая признак роуминга. | [android.googlesource.com · без даты](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/packages/SystemUI/src/com/android/systemui/statusbar/pipeline/mobile/ui/viewmodel/MobileIconViewModel.kt) |

### BigQuery

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Вычислительный кластер · Google Cloud | Dremel | Исполнять запросы Standard SQL на вычислительном кластере, общем для нескольких клиентов. | [cloud.google.com · 2017-11-30](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery) |
| Физическое хранилище · Google Cloud | Colossus | Хранить данные таблиц отдельно от кластера, обрабатывающего запросы. | [cloud.google.com · 2017-11-30](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery) |
| Сеть дата-центра · Google Cloud | Jupiter | Передавать данные между вычислительным кластером и хранилищем BigQuery. | [cloud.google.com · 2017-11-30](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery) |
| Оркестрация · Google Cloud | Borg | Управлять запуском и размещением задач BigQuery в кластерах. | [cloud.google.com · 2017-11-30](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery) |
| Колоночный формат хранения · Google Cloud | Capacitor | Кодировать и сжимать данные по столбцам перед записью в Colossus. | [cloud.google.com · 2017-11-30](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery) |
| Колоночный формат хранения · Google Cloud | **История** · ColumnIO | Хранить данные по столбцам до перехода на формат Capacitor. | [cloud.google.com · 2017-11-30](https://cloud.google.com/blog/products/bigquery/separation-of-storage-and-compute-in-bigquery) |

### Cloud Storage

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Хранилище метаданных · Google Cloud | Spanner | Хранить метаданные Cloud Storage в распределённой базе данных. | [cloud.google.com · 2025-06-18](https://cloud.google.com/blog/products/databases/spanner-wins-the-2025-acm-sigmod-systems-award) |

### Firebase Hosting

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Серверная часть хостинга · Google Cloud | Go | Обслуживать миллиарды запросов в день к размещённым на хостинге статическим сайтам. | [go.dev · без даты](https://go.dev/solutions/google/firebase) |
| Серверная часть хостинга | **История** · Node.js | Обеспечивать работу серверной части хостинга до полной замены кода на Go. | [go.dev · без даты](https://go.dev/solutions/google/firebase) |

### Gmail

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Smart Compose | Bag of Words, RNN-LM | Предлагать продолжение фразы при наборе письма с учётом темы и текста предыдущего сообщения. | [research.google · 2018-05-16](https://research.google/blog/smart-compose-using-neural-networks-to-help-write-emails/) |
| Smart Compose | TPUv2 Pod | Ускорять обучение модели автодополнения в экспериментах с разными гиперпараметрами. | [research.google · 2018-05-16](https://research.google/blog/smart-compose-using-neural-networks-to-help-write-emails/) |
| Smart Compose | TPU | Сократить среднюю задержку выдачи подсказки при вводе текста до десятков миллисекунд. | [research.google · 2018-05-16](https://research.google/blog/smart-compose-using-neural-networks-to-help-write-emails/) |

### Google Chrome

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Рендеринг страниц · Chromium | Blink | Разбирать HTML и CSS и рассчитывать расположение элементов страницы. | [developer.chrome.com · без даты](https://developer.chrome.com/docs/web-platform/blink) |
| Blink · Chromium | Skia | Отрисовывать графику страницы через единый интерфейс к графическому оборудованию устройства. | [developer.chrome.com · без даты](https://developer.chrome.com/docs/web-platform/blink) |
| Blink · Chromium | V8 | Разбирать и исполнять код JavaScript и WebAssembly на веб-страницах. | [developer.chrome.com · без даты](https://developer.chrome.com/docs/web-platform/blink) |
| Сервер Chrome Optimization Guide | Go | Передавать мобильному браузеру в режиме Lite подсказки по оптимизации загрузки популярных в регионе сайтов. | [opensource.googleblog.com · 2020-08-27](https://opensource.googleblog.com/2020/08/new-case-studies-about-googles-use-of-go.html) |

### Google Drive

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Главный экран · Android | Jetpack Compose | Реализовать новый нативный интерфейс главного экрана приложения. | [android-developers.googleblog.com · 2024-04-09](https://android-developers.googleblog.com/2024/04/google-drive-cut-code-and-development-time-in-half-with-jetpack-compose-and-new-architecture.html) |
| Главный экран · Android | Kotlin | Переписать код главного экрана после изменения архитектуры приложения. | [android-developers.googleblog.com · 2024-04-09](https://android-developers.googleblog.com/2024/04/google-drive-cut-code-and-development-time-in-half-with-jetpack-compose-and-new-architecture.html) |

### Google Maps

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Прогноз времени прибытия | Graph Neural Networks | Предсказывать время проезда группы смежных дорожных участков с учётом движения на соседних дорогах. | [deepmind.google · 2020-09-03](https://deepmind.google/blog/traffic-prediction-with-advanced-graph-neural-networks/) |

### Google Meet

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Обработка фона · Web | MediaPipe | Объединить обработку видеокадров для размытия и замены фона в браузере. | [research.google · 2020-10-30](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/) |
| Обработка фона · Web | C++, WebAssembly | Выполнять ресурсоёмкие операции над кадрами внутри браузера. | [research.google · 2020-10-30](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/) |
| Сегментация видео на CPU · Web | XNNPACK | Ускорить вычисление маски участника на процессоре устройства. | [research.google · 2020-10-30](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/) |
| Отрисовка фона · Web | WebGL | Наложить маску и отрисовать размытый или заменённый фон через WebGL 2. | [research.google · 2020-10-30](https://research.google/blog/background-features-in-google-meet-powered-by-web-ml/) |
| Сегментация видео на GPU · Web | WebGL | Выполнять модель сегментации высокого разрешения на GPU через фрагментные шейдеры на подходящих устройствах. | [research.google · 2022-08-25](https://research.google/blog/high-definition-segmentation-in-google-meet/) |
| Сегментация видео на NPU · Mobile | LiteRT | Выполнять модель сегментации Ultra HD на мобильном нейропроцессоре для замены фона. | [developers.googleblog.com · 2026-04-23](https://developers.googleblog.com/en/building-real-world-on-device-ai-with-litert-and-npu/) |

### Google Photos

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Ask Photos | Gemini | Находить фотографии и сведения из личной галереи по сложным вопросам на естественном языке. | [blog.google · 2025-06-26](https://blog.google/products-and-platforms/products/photos/updates-ask-photos-search/) |

### Google Play Store

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Витрина магазина · Android | Jetpack Compose, Kotlin | Описывать интерфейс витрины декларативно, в частности отрисовывать таблицу оценок приложения. | [android-developers.googleblog.com · 2022-03-10](https://android-developers.googleblog.com/2022/03/play-time-with-jetpack-compose.html) |
| Видеоплееры витрины · Android | Jetpack Compose, ExoPlayer, YouTube Player | Встраивать видеоплееры на базе Android View в интерфейс магазина на Compose. | [android-developers.googleblog.com · 2022-03-10](https://android-developers.googleblog.com/2022/03/play-time-with-jetpack-compose.html) |

### Google Search

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Ранжирование | RankBrain | Определять порядок первых результатов с учётом понятий, которые стоят за словами запроса. | [blog.google · 2022-02-03](https://blog.google/products-and-platforms/products/search/how-ai-powers-great-search-results/) |
| Отбор документов из индекса | Neural matching | Отбирать страницы по смысловому сходству с запросом целиком, а не только по совпадению ключевых слов. | [blog.google · 2022-02-03](https://blog.google/products-and-platforms/products/search/how-ai-powers-great-search-results/) |
| Ранжирование | BERT | Оценивать релевантность документов с учётом контекста и порядка слов в запросе. | [blog.google · 2022-02-03](https://blog.google/products-and-platforms/products/search/how-ai-powers-great-search-results/) |
| Анализ качества поиска | Go | Анализировать качество поисковой выдачи после перехода с Sawzall на Go. | [opensource.googleblog.com · 2020-08-27](https://opensource.googleblog.com/2020/08/new-case-studies-about-googles-use-of-go.html) |
| Анализ качества поиска | **История** · Sawzall | Анализировать качество поиска до замены Sawzall на Go в 2012 году. | [opensource.googleblog.com · 2020-08-27](https://opensource.googleblog.com/2020/08/new-case-studies-about-googles-use-of-go.html) |

### Google Sheets

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Расчётный Web Worker · Web | WebAssembly | Ускорить пересчёт таблиц в Chrome с помощью расширения WasmGC. | [web.dev · 2024-06-26](https://web.dev/case-studies/google-sheets-wasmgc) |
| Расчётный Web Worker · Web | **История** · JavaScript | Пересчитывать формулы в браузере в реализации, предшествовавшей переходу на WasmGC в Chrome. | [web.dev · 2024-06-26](https://web.dev/case-studies/google-sheets-wasmgc) |

### Google Translate

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Машинный перевод | **История** · GNMT | Переводить текст в исходной системе GNMT до замены её гибридной моделью. | [research.google · 2020-06-08](https://research.google/blog/recent-advances-in-google-translate/) |
| Обучение модели перевода | Lingvo, TensorFlow | Обучать модели перевода с кодировщиком Transformer и декодером RNN в описанной в 2020 году реализации. | [research.google · 2020-06-08](https://research.google/blog/recent-advances-in-google-translate/) |
| Перевод текста | Gemini | Передавать смысл идиом и сленга с учётом контекста при поэтапном запуске в США и Индии. | [blog.google · 2025-12-12](https://blog.google/products-and-platforms/products/search/gemini-capabilities-translation-upgrades/) |
| Live translate · Android | Gemini | Переводить речь в реальном времени для прослушивания в наушниках в бета-версии для США, Мексики и Индии. | [blog.google · 2025-12-12](https://blog.google/products-and-platforms/products/search/gemini-capabilities-translation-upgrades/) |

### Spanner

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Фиксация транзакций | TrueTime | Присваивать транзакциям метки времени фиксации, согласованные между дата-центрами. | [cloud.google.com · 2025-06-18](https://cloud.google.com/blog/products/databases/spanner-wins-the-2025-acm-sigmod-systems-award) |

### YouTube

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Транскодирование видео | Video Coding Unit (VCU) | Перекодировать загруженные ролики в дата-центрах для просмотра на устройствах с разным разрешением экрана. | [blog.youtube · 2021-04-21](https://blog.youtube/inside-youtube/new-era-video-infrastructure/) |
| Доступ к базе данных | Vitess, Go | Обрабатывать запросы YouTube к базе данных через написанный на Go сервис Vitess. | [opensource.googleblog.com · 2020-08-27](https://opensource.googleblog.com/2020/08/new-case-studies-about-googles-use-of-go.html) |
| Рекомендации видео | Neural Deep Retrieval (NDR) | Отбирать персональные рекомендации из десятков миллионов видео с поправкой на смещение обучающей выборки. | [research.google · 2019](https://research.google/pubs/sampling-bias-corrected-neural-modeling-for-large-corpus-item-recommendations/) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Управление вычислительными кластерами | Borg | Планировать и размещать задания разных приложений на общих машинах кластеров Google. | [research.google · 2015](https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/) |
| Горизонтальное масштабирование заданий | Autopilot | Автоматически подбирать число задач, которые выполняются одновременно в рамках одного задания. | [research.google · 2020](https://research.google/pubs/autopilot-workload-autoscaling-at-google-scale/) |
| Вертикальное масштабирование задач | Autopilot | Подбирать лимиты процессорного времени и памяти для отдельной задачи по истории выполнения задания. | [research.google · 2020](https://research.google/pubs/autopilot-workload-autoscaling-at-google-scale/) |

## Meta

[Цитаты, полные URL и ограничения](products/meta.json) · Продуктовые позиции: 12 · Источники: 16 · Записи: 43

### Facebook

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Интерфейс ленты · Meta Quest | React Native, StyleX, React Strict DOM | Повторно использовать код ленты Facebook.com в приложении смешанной реальности. | [engineering.fb.com · 2024-10-02](https://engineering.fb.com/2024/10/02/android/react-at-meta-connect-2024/) |
| Stories · Mobile | ExecuTorch, SceneX | Предлагать фоновую музыку для истории на основе анализа изображения на устройстве. | [engineering.fb.com · 2025-07-28](https://engineering.fb.com/2025/07/28/android/executorch-on-device-ml-meta-family-of-apps/) |
| News Feed: видео · Android | Litho | Асинхронно рассчитывать разметку и повторно использовать компоненты видеоплеера для плавной прокрутки ленты. | [engineering.fb.com · 2018-01-31](https://engineering.fb.com/2018/01/31/android/improving-android-video-on-news-feed-with-litho/) |

### Instagram

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Просмотр публикаций · Meta Quest | React Native | Анимировать переход из ленты к полноэкранному видео с комментариями и перелистывание фотографий жестами. | [engineering.fb.com · 2024-10-02](https://engineering.fb.com/2024/10/02/android/react-at-meta-connect-2024/) |
| Звук в звонках | MLow | Сохранять качество речи в звонках при низком битрейте. | [engineering.fb.com · 2024-06-13](https://engineering.fb.com/2024/06/13/web/mlow-metas-low-bitrate-audio-codec/) |
| Cutouts · Mobile | ExecuTorch, SqueezeSAM | Выделять объекты на фото и видео прямо на устройстве для создания стикеров в Reels и Stories. | [engineering.fb.com · 2025-07-28](https://engineering.fb.com/2025/07/28/android/executorch-on-device-ml-meta-family-of-apps/) |
| Explore: отбор кандидатов · Backend | Two-tower network | Независимо вычислять и кешировать векторные представления пользователя и публикаций для подбора рекомендаций. | [engineering.fb.com · 2023-08-09](https://engineering.fb.com/2023/08/09/ml-applications/scaling-instagram-explore-recommendations-system/) |
| Explore: второй этап ранжирования · Backend | MTML | Предсказывать вероятность клика, отметки «Нравится» и других реакций для лучших кандидатов первого этапа. | [engineering.fb.com · 2023-08-09](https://engineering.fb.com/2023/08/09/ml-applications/scaling-instagram-explore-recommendations-system/) |
| Обработка запросов · Backend | Python, Django, asyncio | Обрабатывать запросы в нескольких серверных процессах Django, используя asyncio для конкурентной работы внутри каждого процесса. | [engineering.fb.com · 2023-08-15](https://engineering.fb.com/2023/08/15/developer-tools/immortal-objects-for-python-instagram-meta/) |
| Управление памятью серверных процессов · Backend | Python | Сократить копирование общих страниц памяти при записи с помощью объектов Python, счётчики ссылок которых не изменяются. | [engineering.fb.com · 2023-08-15](https://engineering.fb.com/2023/08/15/developer-tools/immortal-objects-for-python-instagram-meta/) |

### Llama 3

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Предобучение 405B · GPU | NVIDIA H100, Grand Teton | Распределять обучение модели с 405 млрд параметров между серверами Grand Teton с суммарным числом ускорителей до 16 тысяч. | [arxiv.org · 2024-08-15](https://arxiv.org/html/2407.21783v2) |
| Параллелизм по данным · GPU | FSDP | Распределять состояния оптимизатора и градиенты между ускорителями при обучении. | [arxiv.org · 2024-08-15](https://arxiv.org/html/2407.21783v2) |
| Коллективные операции · GPU | NCCLX | Выполнять коллективный обмен данными между ускорителями при обучении через собственную версию библиотеки NVIDIA NCCL. | [arxiv.org · 2024-08-15](https://arxiv.org/html/2407.21783v2) |
| Диагностика обучения · GPU | PyTorch, NCCL Flight Recorder | Записывать метаданные коллективных операций и стеки вызовов для поиска причин зависаний при распределённом обучении. | [arxiv.org · 2024-08-15](https://arxiv.org/html/2407.21783v2) |

### Messenger

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Список контактов · iOS | SQLite | Определять через таблицы базы данных состав блоков единого шаблона вместо десятков разных экранов контактов. | [engineering.fb.com · 2020-03-02](https://engineering.fb.com/2020/03/02/data-infrastructure/messenger/) |
| Локальные данные · iOS | SQLite | Обрабатывать запросы и транзакции в общей клиентской базе вместо отдельных кешей для каждой функции. | [engineering.fb.com · 2020-03-02](https://engineering.fb.com/2020/03/02/data-infrastructure/messenger/) |
| Синхронизация данных · iOS | MSYS | Координировать доступ к базе при синхронизации, включая отложенные изменения и повторные попытки. | [engineering.fb.com · 2020-03-02](https://engineering.fb.com/2020/03/02/data-infrastructure/messenger/) |
| Видеозвонки · Android | AV1 | Передавать более чёткое изображение при ограниченной пропускной способности канала видеозвонка. | [engineering.fb.com · 2026-06-22](https://engineering.fb.com/2026/06/22/video-engineering/adopting-av1-for-real-time-communication-rtc-meta/) |
| Звук в звонках | MLow | Кодировать звук звонков при ограниченной пропускной способности сети. | [engineering.fb.com · 2024-06-13](https://engineering.fb.com/2024/06/13/web/mlow-metas-low-bitrate-audio-codec/) |
| Определение языка · Mobile | ExecuTorch | Определять язык текста сообщения на устройстве, например для последующего перевода. | [engineering.fb.com · 2025-07-28](https://engineering.fb.com/2025/07/28/android/executorch-on-device-ml-meta-family-of-apps/) |

### Meta AI

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Animate · Backend | **История** · TorchScript | Выполнять инференс для анимации изображений до перехода на решение на базе PyTorch 2.0. | [engineering.fb.com · 2024-08-14](https://engineering.fb.com/2024/08/14/production-engineering/how-meta-animates-ai-generated-images-at-scale/) |
| Animate · Backend | PyTorch | Оптимизировать отдельные компоненты модели генерации анимаций с помощью компиляции в PyTorch 2.0. | [engineering.fb.com · 2024-08-14](https://engineering.fb.com/2024/08/14/production-engineering/how-meta-animates-ai-generated-images-at-scale/) |

### Meta Horizon

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Навигация · Mobile | Relay, GraphQL | Запрашивать данные следующего экрана при нажатии кнопки перехода, не дожидаясь отрисовки компонента. | [engineering.fb.com · 2024-10-02](https://engineering.fb.com/2024/10/02/android/react-at-meta-connect-2024/) |

### Meta Horizon Store

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Spotlight · Web | StyleX, React Strict DOM | Использовать общую реализацию блока Spotlight в веб-магазине и в смешанной реальности. | [engineering.fb.com · 2024-10-02](https://engineering.fb.com/2024/10/02/android/react-at-meta-connect-2024/) |

### Meta Quest

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| MobileConfigService · Android | MobileConfig | Централизовать запросы настроек приложений в одной службе гарнитуры для согласованного проведения экспериментов. | [engineering.fb.com · 2024-06-11](https://engineering.fb.com/2024/06/11/core-infra/mobileconfig-meta-mixed-reality-mr/) |

### Meta Spatial Editor

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Панели редактирования сцены · Desktop | React Native, C++ | Передавать изменения свойств из панелей редактора в трёхмерный рендерер через C++. | [engineering.fb.com · 2024-10-02](https://engineering.fb.com/2024/10/02/android/react-at-meta-connect-2024/) |
| Экспорт сцен · Desktop | glTF | Экспортировать собранные в редакторе трёхмерные композиции в Meta Spatial SDK. | [engineering.fb.com · 2024-10-02](https://engineering.fb.com/2024/10/02/android/react-at-meta-connect-2024/) |

### Ray-Ban Meta

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Конфигурация микроконтроллеров · Embedded | IPC, SPI | Синхронизировать значения параметров между аппаратными компонентами умных очков. | [engineering.fb.com · 2024-06-11](https://engineering.fb.com/2024/06/11/core-infra/mobileconfig-meta-mixed-reality-mr/) |

### Threads

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Социальный граф · Backend | TAO, MySQL | Хранить публикации и ответы как часть социального графа в TAO поверх MySQL. | [engineering.fb.com · 2023-12-19](https://engineering.fb.com/2023/12/19/core-infra/how-meta-built-the-infrastructure-for-threads/) |
| Лента · Backend | ZippyDB | Хранить состояние ленты и данные для ранжирования в распределённой базе ключей и значений. | [engineering.fb.com · 2023-12-19](https://engineering.fb.com/2023/12/19/core-infra/how-meta-built-the-infrastructure-for-threads/) |
| Подписки при регистрации · Backend | XFaaS | В фоновом режиме оформлять выбранные пользователем подписки на те же аккаунты, что и в Instagram, не задерживая регистрацию. | [engineering.fb.com · 2023-12-19](https://engineering.fb.com/2023/12/19/core-infra/how-meta-built-the-infrastructure-for-threads/) |
| Серверная логика · Backend | Python, Django | Использовать существующие модели данных и бизнес-логику Instagram при запуске Threads. | [engineering.fb.com · 2023-09-07](https://engineering.fb.com/2023/09/07/culture/threads-inside-story-metas-newest-social-app/) |
| Мобильный клиент · iOS | Swift | Реализовать основную часть первой версии приложения Threads для iPhone. | [engineering.fb.com · 2023-09-07](https://engineering.fb.com/2023/09/07/culture/threads-inside-story-metas-newest-social-app/) |
| Мобильный интерфейс · Android | Jetpack Compose | Построить основной интерфейс Android-приложения к запуску Threads. | [engineering.fb.com · 2023-09-07](https://engineering.fb.com/2023/09/07/culture/threads-inside-story-metas-newest-social-app/) |

### WhatsApp

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Видеозвонки · Mobile | AV1 | Кодировать или декодировать видео при звонках в зависимости от возможностей устройства; поддержка приёма AV1 не означает отправку в AV1. | [engineering.fb.com · 2026-06-22](https://engineering.fb.com/2026/06/22/video-engineering/adopting-av1-for-real-time-communication-rtc-meta/) |
| Звук в звонках | MLow | Постепенно внедрять кодек для передачи речи при низком битрейте, в том числе на маломощных устройствах. | [engineering.fb.com · 2024-06-13](https://engineering.fb.com/2024/06/13/web/mlow-metas-low-bitrate-audio-codec/) |
| Видеозвонки · Mobile | ExecuTorch | Оценивать доступную пропускную способность сети на устройстве, чтобы подстраивать качество видео во время звонка. | [engineering.fb.com · 2025-07-28](https://engineering.fb.com/2025/07/28/android/executorch-on-device-ml-meta-family-of-apps/) |
| Ретрансляция звонков · Backend | WASP | Обеспечивать обмен клиента с ретранслятором звонков через один порт, оставляя отслеживание состояния соединения на устройстве. | [atscaleconference.com · 2024-02-26](https://atscaleconference.com/calling-relay-infrastructure-at-whatsapp-scale/) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Prestissimo · Backend | Presto, Velox | Ускорять выполнение производственных запросов Presto за счёт векторизованной обработки данных в движке Velox. | [engineering.fb.com · 2024-05-22](https://engineering.fb.com/2024/05/22/data-infrastructure/composable-data-management-at-meta/) |
| ZippyDB: локальное хранение · Backend | RocksDB | Хранить пары ключ–значение в базовом движке распределённой базы ZippyDB. | [engineering.fb.com · 2021-08-06](https://engineering.fb.com/2021/08/06/core-infra/zippydb/) |
| ZippyDB: репликация · Backend | Data Shuttle, Multi-Paxos | Синхронно реплицировать данные шарда между участниками кворума. | [engineering.fb.com · 2021-08-06](https://engineering.fb.com/2021/08/06/core-infra/zippydb/) |
| ZippyDB: конфигурация · Backend | ZooKeeper | Поддерживать распределённую службу конфигурации хранилища ZippyDB. | [engineering.fb.com · 2021-08-06](https://engineering.fb.com/2021/08/06/core-infra/zippydb/) |
| ZippyDB: размещение данных · Backend | Shard Manager | Управлять размещением шардов ZippyDB по серверам. | [engineering.fb.com · 2021-08-06](https://engineering.fb.com/2021/08/06/core-infra/zippydb/) |

## Microsoft

[Цитаты, полные URL и ограничения](products/microsoft.json) · Продуктовые позиции: 13 · Источники: 16 · Записи: 30

### Azure Functions

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Durable Functions — Azure Storage provider · Azure | Azure Queue Storage | Передавать сообщения для запуска функций и управления выполнением рабочих процессов. | [learn.microsoft.com · 2026-11-24](https://learn.microsoft.com/en-us/azure/durable-task/durable-functions/durable-functions-azure-storage-provider) |
| Durable Functions — Azure Storage provider · Azure | Azure Table Storage | Хранить статус и историю выполнения оркестраций и сущностей. | [learn.microsoft.com · 2026-11-24](https://learn.microsoft.com/en-us/azure/durable-task/durable-functions/durable-functions-azure-storage-provider) |
| Durable Functions — Azure Storage provider · Azure | Azure Blob Storage | Распределять оркестрации и сущности между исполнителями с помощью аренды блобов. | [learn.microsoft.com · 2026-11-24](https://learn.microsoft.com/en-us/azure/durable-task/durable-functions/durable-functions-azure-storage-provider) |

### Azure SQL Database

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| General Purpose — compute layer · Azure | Azure Service Fabric | Переносить процесс ядра базы данных на резервный вычислительный узел при отказе или обновлении. | [learn.microsoft.com · 2026-10-19](https://learn.microsoft.com/en-us/azure/azure-sql/database/service-tiers-sql-database-vcore?view=azuresql) |

### Bing

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Deep Search | NVIDIA TensorRT-LLM | Сократить задержку при выполнении малых языковых моделей, которые определяют намерение пользователя и оценивают релевантность результатов. | [blogs.bing.com · 2024-12-17](https://blogs.bing.com/search-quality-insights/2024/12/Bing-s-Transition-to-LLM-SLM-Models-Optimizing-Search-with-TensorRT-LLM) |

### Excel

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Python in Excel | Python, pandas | Представлять двумерные диапазоны ячеек объектами pandas DataFrame по умолчанию при расчётах на Python. | [support.microsoft.com · без даты](https://support.microsoft.com/en-us/excel/python/python-in-excel-dataframes) |

### Microsoft 365

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Copilot (Premium) | Microsoft Graph | Дополнять запрос к модели рабочим контекстом из писем, файлов и встреч пользователя. | [learn.microsoft.com · 2026-12-21](https://learn.microsoft.com/en-us/copilot/plan/copilot-overview) |

### Microsoft Edge

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Browser Essentials | WebUI 2.0, Web Components | Ускорить открытие панели Browser Essentials за счёт готовой разметки и сокращения объёма JavaScript при инициализации. | [blogs.windows.com · 2024-05-28](https://blogs.windows.com/msedgedev/2024/05/28/an-even-faster-microsoft-edge/) |

### Microsoft Fabric

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Direct Lake — Storage Engine | VertiPaq | Хранить загруженные столбцы семантической модели в оперативной памяти для выполнения запросов. | [learn.microsoft.com · 2026-08-03](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-understand-storage) |
| Direct Lake — VertiScan | VertiScan, V-Order | Вычислять результаты запросов непосредственно по сжатым данным без предварительной распаковки. | [learn.microsoft.com · 2026-08-03](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-understand-storage) |
| Direct Lake — загрузка столбцов | Apache Parquet, VertiPaq | Объединять локальные словари фрагментов Parquet в единый словарь VertiPaq для каждого столбца. | [learn.microsoft.com · 2026-08-03](https://learn.microsoft.com/en-us/fabric/fundamentals/direct-lake-understand-storage) |

### Office

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Office Add-ins · Windows | Microsoft Edge WebView2 | Отображать веб-интерфейсы надстроек внутри настольных приложений Office для Windows. | [learn.microsoft.com · 2026-08-21](https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/browsers-used-by-office-web-add-ins) |
| Office Add-ins · macOS | WKWebView | Встраивать веб-интерфейс надстроек в приложения Office на Mac. | [learn.microsoft.com · 2026-08-21](https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/browsers-used-by-office-web-add-ins) |
| Office Add-ins · iOS | WKWebView | Показывать надстройки в мобильных приложениях Office для iOS. | [learn.microsoft.com · 2026-08-21](https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/browsers-used-by-office-web-add-ins) |
| Office Add-ins · Web | HTML iframe | Отображать каждую веб-надстройку во вложенном фрейме страницы Office. | [learn.microsoft.com · 2026-08-21](https://learn.microsoft.com/en-us/office/dev/add-ins/concepts/browsers-used-by-office-web-add-ins) |

### Outlook

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Room Finder · Windows | Microsoft Edge WebView2 | Показывать в настольном Outlook тот же интерфейс поиска переговорных, что и в веб-версии. | [learn.microsoft.com · 2025-12-09](https://learn.microsoft.com/en-us/microsoft-365-apps/deploy/webview2-install) |
| Meeting Insights · Windows | Microsoft Edge WebView2 | Отображать веб-интерфейс сведений о встрече внутри настольного Outlook. | [learn.microsoft.com · 2025-12-09](https://learn.microsoft.com/en-us/microsoft-365-apps/deploy/webview2-install) |

### PowerToys

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Command Palette · Windows | WinUI 3 | Создать нативную палитру команд с быстрым вызовом с клавиатуры. | [devblogs.microsoft.com · 2026-05-01](https://devblogs.microsoft.com/commandline/the-new-run-dialog-faster-cleaner-and-more-capable/) |

### Teams

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Assignments Service · Teams for Education | .NET, ASP.NET Core | Обслуживать REST API учебных заданий после переноса серверных процессов на .NET 6. | [devblogs.microsoft.com · 2022-09-14](https://devblogs.microsoft.com/dotnet/microsoft-teams-assignments-service-dotnet-6-journey/) |
| Assignments Service · Teams for Education | Azure Blob Storage | Выдавать статические файлы сервиса учебных заданий из объектного хранилища. | [devblogs.microsoft.com · 2022-09-14](https://devblogs.microsoft.com/dotnet/microsoft-teams-assignments-service-dotnet-6-journey/) |
| Клиентское приложение | Microsoft Edge WebView2 | Встроить веб-интерфейс в клиент Teams. Снижение расхода памяти с помощью новых API проверяли во внутренних тестах. | [blogs.windows.com · 2023-05-23](https://blogs.windows.com/msedgedev/2023/05/23/microsoft-edge-build-2023-innovations-in-AI-productivity-management-sidebar-apps/) |

### Visual Studio Code

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Local Extension Host · Desktop | Node.js | Запускать локальные расширения на том же компьютере, что и интерфейс редактора. | [code.visualstudio.com · 2026-12-15](https://code.visualstudio.com/api/advanced-topics/extension-host) |
| Remote Extension Host · Remote Development | Node.js | Выполнять расширения в контейнере или на удалённой машине с рабочим проектом. | [code.visualstudio.com · 2026-12-15](https://code.visualstudio.com/api/advanced-topics/extension-host) |
| Web Extension Host · Web | Web Workers | Выполнять веб-расширения в фоновом потоке браузера. | [code.visualstudio.com · 2026-12-15](https://code.visualstudio.com/api/advanced-topics/extension-host) |
| Сборка редактора | esbuild | Объединять и минифицировать исходные файлы JavaScript при сборке редактора. | [code.visualstudio.com · 2025-07-09](https://code.visualstudio.com/updates/v1_102) |
| Сборка стилей | esbuild | Объединять и минифицировать таблицы стилей редактора с версии 1.102. | [code.visualstudio.com · 2025-07-09](https://code.visualstudio.com/updates/v1_102) |

### Windows

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Run (Win+R) · Windows 11 Insider | C#, WinUI 3 | Реализовать новый диалог для запуска команд и открытия путей по Win+R. | [devblogs.microsoft.com · 2026-05-01](https://devblogs.microsoft.com/commandline/the-new-run-dialog-faster-cleaner-and-more-capable/) |
| Run (Win+R) · Windows 11 Insider | .NET AOT | Заранее компилировать новый диалог «Выполнить» в машинный код для быстрого запуска. | [learn.microsoft.com · 2026-07-03](https://learn.microsoft.com/en-us/windows/advanced-settings/modern-run) |
| WSL 2 | Linux kernel | Обрабатывать системные вызовы Linux-приложений собственным ядром Linux вместо слоя трансляции WSL 1. | [learn.microsoft.com · 2026-06-02](https://learn.microsoft.com/en-us/windows/wsl/compare-versions) |
| WSL 2 | Hyper-V | Запускать дистрибутивы Linux внутри управляемой виртуальной машины. | [learn.microsoft.com · 2026-06-02](https://learn.microsoft.com/en-us/windows/wsl/compare-versions) |

## Netflix

[Цитаты, полные URL и ограничения](products/netflix.json) · Продуктовые позиции: 3 · Источники: 10 · Записи: 22

### Black Mirror: Thronglets

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Уровни · Mobile | Unity, Unity 2D Tilemap | Собирать уровни из двумерных тайлов для сцены с трёхмерной камерой. | [unity.com · 2025-04-23](https://unity.com/blog/how-night-school-helped-netflix-hatch-black-mirror-thronglets) · партнёр |
| Графика · Mobile | Unity Universal Render Pipeline | Создавать визуальные эффекты цифровых сбоев с помощью постобработки изображения. | [unity.com · 2025-04-23](https://unity.com/blog/how-night-school-helped-netflix-hatch-black-mirror-thronglets) · партнёр |
| Сценарные события · Mobile | Unity Timeline | Задавать последовательность событий, предусмотренных сценарием игры. | [unity.com · 2025-04-23](https://unity.com/blog/how-night-school-helped-netflix-hatch-black-mirror-thronglets) · партнёр |

### Netflix

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Загрузка интерфейса · Web | React | Заранее загружать React на публичных страницах, чтобы быстрее показать интерфейс после входа. | [web.dev · без даты](https://web.dev/articles/link-prefetch) · поставщик |
| Проигрыватель для Windows 11 · Desktop | HEVC | Воспроизводить потоковое видео Ultra HD в приложении на совместимых ПК с установленным кодеком. | [help.netflix.com · без даты](https://help.netflix.com/en/node/23931) |
| Клиентский API · iOS | GraphQL | Объединить ранее отдельный API iOS с API других клиентов в федеративном графе. | [apollographql.com · 2024-03-13](https://www.apollographql.com/blog/redefining-api-strategy-why-netflix-platform-engineering-chose-federated-graphql) · партнёр |
| Клиентский API · Android | GraphQL | Перенести запросы к специфичному для Android API в общий граф данных клиентов. | [apollographql.com · 2024-03-13](https://www.apollographql.com/blog/redefining-api-strategy-why-netflix-platform-engineering-chose-federated-graphql) · партнёр |
| Клиентский API · TV | GraphQL | Объединить отдельный API телевизионного интерфейса с мобильными API в федеративном графе. | [apollographql.com · 2024-03-13](https://www.apollographql.com/blog/redefining-api-strategy-why-netflix-platform-engineering-chose-federated-graphql) · партнёр |
| Видеостриминг · TV | AV1 | Доставлять видеопотоки в формате AV1 на совместимые телевизоры. | [research.netflix.com · 2021-11-09](https://research.netflix.com/publication/bringing-av1-streaming-to-netflix-members-tvs) |
| Рекомендации — подбор обложек | CLIP | Учитывать визуальное сходство изображений при персональном выборе обложки, в том числе для новых фильмов. | [arxiv.org · 2026-08-18](https://arxiv.org/html/2608.18322v1) |
| Рекомендации — видеопревью | MediaFM | Учитывать изображение, звук и синхронизированный текст при выборе видеопревью для зрителя. | [arxiv.org · 2026-08-18](https://arxiv.org/html/2608.18322v1) |
| Персонализация промоматериалов | Netflix Embedding Store | Получать векторные представления промоматериалов для моделей выбора обложек и видеопревью. | [arxiv.org · 2026-08-18](https://arxiv.org/html/2608.18322v1) |

### Netflix Studio

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Studio Edge | GraphQL, Apollo Federation | Объединять подграфы разных команд в единый API для внутренних студийных приложений. | [apollographql.com · 2024-07-10](https://www.apollographql.com/blog/an-unexpected-journey-how-netflix-transitioned-to-a-federated-supergraph) · партнёр |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Студийные мобильные приложения · Mobile | Kotlin Multiplatform | Переиспользовать логику мобильных инструментов съёмочных групп между платформами. | [kotlinlang.org · без даты](https://kotlinlang.org/case-studies) · поставщик |
| Open Connect Appliances | FreeBSD | Запускать системное ПО серверов доставки видеоконтента в сетях интернет-провайдеров. | [openconnect.netflix.com · без даты](https://openconnect.netflix.com/en/appliances) |
| Open Connect Appliances | NGINX | Отдавать клиентам аудио- и видеоданные напрямую по HTTP. | [openconnect.netflix.com · без даты](https://openconnect.netflix.com/en/appliances) |
| Open Connect — маршрутизация | BIRD | Передавать сведения о топологии сетей провайдеров в систему выбора источника контента. | [openconnect.netflix.com · без даты](https://openconnect.netflix.com/en/appliances) |
| Open Connect — управление доставкой | AWS | Размещать систему, направляющую плееры к источникам контента. | [openconnect.netflix.com · без даты](https://openconnect.netflix.com/en/appliances) |
| Вычислительная инфраструктура | Titus | Управлять контейнерными нагрузками производственных систем, включая сервисы рекомендаций. | [netflix.github.io · без даты](https://netflix.github.io/titus/overview) |
| Titus Gateway | gRPC, REST | Принимать запросы пользователей платформы к API управления контейнерными задачами. | [netflix.github.io · без даты](https://netflix.github.io/titus/overview) |
| Titus Master | Amazon EC2 | Управлять пулом рабочих узлов для распределения контейнерных задач. | [netflix.github.io · без даты](https://netflix.github.io/titus/overview) |
| Titus Agent | Docker | Запускать контейнер задачи на выделенном рабочем узле. | [netflix.github.io · без даты](https://netflix.github.io/titus/overview) |

## OpenAI

[Цитаты, полные URL и ограничения](products/openai.json) · Продуктовые позиции: 6 · Источники: 14 · Записи: 48

### ChatGPT

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Intelligent UI — формат ответа | Markdown, JavaScript, JSX | Описывать текст, компоненты интерфейса и взаимодействия в одном ответе модели. | [openai.com · 2026-12-18](https://openai.com/index/how-we-built-intelligent-ui/) |
| Intelligent UI — потоковый компилятор · Server | JavaScript | Компилировать ответ в программу по мере поступления токенов, чтобы клиент мог отобразить ещё не законченные компоненты. | [openai.com · 2026-12-18](https://openai.com/index/how-we-built-intelligent-ui/) |
| Intelligent UI — среда выполнения · Web | JavaScript | Выполнять программу ответа и сохранять состояние элементов управления при поступлении следующих частей ответа. | [openai.com · 2026-12-18](https://openai.com/index/how-we-built-intelligent-ui/) |
| Голосовой диалог · iOS | Whisper | Преобразовывать речь пользователя в текст в первой версии голосовых диалогов на iOS. | [openai.com · 2023-09-25](https://openai.com/index/chatgpt-can-now-see-hear-and-speak/) |
| Голосовой диалог · Android | Whisper | Расшифровывать голосовые реплики в текст в первой версии голосовых диалогов на Android. | [openai.com · 2023-09-25](https://openai.com/index/chatgpt-can-now-see-hear-and-speak/) |
| ChatGPT Classic — Work with Apps · macOS | macOS Accessibility API | Читать содержимое окон большинства поддерживаемых приложений и передавать контекст в чат. | [help.openai.com · без даты](https://help.openai.com/en/articles/10119604-work-with-apps-on-macos) |
| ChatGPT Classic — Work with Apps для VS Code · macOS | ChatGPT – Work with Code on macOS | Получать содержимое редактора VS Code через специальное расширение для ChatGPT Classic. | [help.openai.com · без даты](https://help.openai.com/en/articles/10119604-work-with-apps-on-macos) |
| Поиск по диалогам | Rockset | Искать информацию в истории диалогов ChatGPT. | [openai.com · 2026-06-30](https://openai.com/index/core-dump-epidemiology-data-infrastructure-bug/) |
| Синхронизация подключённых источников | Rockset | Обновлять поисковый индекс базы знаний рабочего пространства потоком изменений от коннекторов. | [openai.com · 2026-06-30](https://openai.com/index/core-dump-epidemiology-data-infrastructure-bug/) |
| Voice — передача аудио | WebRTC | Передавать голосовой поток между клиентом и сервисом, обслуживающим диалог с моделью. | [openai.com · 2026-05-04](https://openai.com/index/delivering-low-latency-voice-ai-at-scale/) |
| Основная реляционная база данных | PostgreSQL | Обслуживать операции с данными ChatGPT, распределяя чтение между репликами базы данных. | [openai.com · 2026-01-22](https://openai.com/index/scaling-postgresql/) |
| GPTs — первая версия клиентской библиотеки Habitat · Server | Python, Azure Cosmos DB | Предоставить основному серверу ChatGPT доступ к данным GPTs через небольшой набор операций с базой данных. | [openai.com · 2026-09-11](https://openai.com/index/scaling-storage-one-billion-users-part-one/) |

### ChatGPT Atlas

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Интерфейс браузера · macOS | SwiftUI, AppKit, Metal | Отрисовывать собственный интерфейс браузера с анимациями и визуальными эффектами, в том числе в режиме агента. | [openai.com · 2025-10-30](https://openai.com/index/building-chatgpt-atlas/) |
| OpenAI Web Layer (OWL) — хост · macOS | Chromium | Запускать браузерный движок в отдельном процессе, не задерживая появление интерфейса Atlas. | [openai.com · 2025-10-30](https://openai.com/index/building-chatgpt-atlas/) |
| OpenAI Web Layer (OWL) — связь между процессами · macOS | Swift, Mojo IPC | Вызывать из приложения на Swift интерфейсы процесса Chromium через систему обмена сообщениями Mojo. | [openai.com · 2025-10-30](https://openai.com/index/building-chatgpt-atlas/) |

### Codex

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Клиент Responses API | WebSockets | Сократить задержку между последовательными обращениями агента к модели через Responses API. | [openai.com · 2026-04-22](https://openai.com/index/speeding-up-agentic-workflows-with-websockets/) |
| Codex CLI · CLI | Rust | Поставлять клиент командной строки в виде самостоятельного нативного исполняемого файла. | [raw.githubusercontent.com · 2026-01-15](https://raw.githubusercontent.com/openai/codex/rust-v0.83.0/codex-rs/README.md) |
| Полноэкранный интерфейс Codex CLI · CLI | Ratatui | Отрисовывать интерактивный полноэкранный интерфейс агента в терминале. | [raw.githubusercontent.com · 2026-01-15](https://raw.githubusercontent.com/openai/codex/rust-v0.83.0/codex-rs/README.md) |
| Расширение для IDE · VS Code | JSON-RPC, JSONL | Обмениваться запросами и событиями агента с локальным дочерним процессом App Server через стандартные потоки ввода и вывода. | [openai.com · 2026-02-04](https://openai.com/index/unlocking-the-codex-harness/) |
| Desktop App · macOS | JSON-RPC | Управлять агентами через двусторонний канал связи со встроенным в поставку приложением App Server. | [openai.com · 2026-02-04](https://openai.com/index/unlocking-the-codex-harness/) |
| Веб-клиент · Web | HTTP, Server-Sent Events | Получать в браузере поток событий выполнения задачи от серверной части Codex. | [openai.com · 2026-02-04](https://openai.com/index/unlocking-the-codex-harness/) |
| App Server — описание протокола | Rust, TypeScript | Генерировать определения типов для клиентов TypeScript из описания протокола на Rust. | [openai.com · 2026-02-04](https://openai.com/index/unlocking-the-codex-harness/) |
| Codex SDK | TypeScript | Управлять локальными агентами Codex из стороннего приложения через библиотеку. | [openai.com · 2026-02-04](https://openai.com/index/unlocking-the-codex-harness/) |

### OpenAI API

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Responses API | WebSockets | Сохранять состояние предыдущего ответа в памяти на время соединения, чтобы не обрабатывать всю историю при каждом вызове. | [openai.com · 2026-04-22](https://openai.com/index/speeding-up-agentic-workflows-with-websockets/) |
| Realtime API — медиасессии | WebRTC | Принимать подключения клиентских приложений для двусторонней передачи аудио в реальном времени. | [openai.com · 2026-05-04](https://openai.com/index/delivering-low-latency-voice-ai-at-scale/) |
| Реляционное хранилище | PostgreSQL | Поддерживать транзакционные операции API в общей реляционной базе данных OpenAI. | [openai.com · 2026-01-22](https://openai.com/index/scaling-postgresql/) |

### Sora

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Прикладная логика мобильного клиента · iOS | **История** · Swift | Реализовать логику iOS-клиента, которую команда использовала как образец при переносе функций на Android. | [openai.com · 2025-12-12](https://openai.com/index/shipping-sora-for-android-with-codex/) |
| Прикладная логика мобильного клиента · Android | **История** · Kotlin | Воспроизвести на Android поведение моделей данных и сетевых вызовов из версии для iOS. | [openai.com · 2025-12-12](https://openai.com/index/shipping-sora-for-android-with-codex/) |
| Разработка Android-приложения · Android | **История** · Codex, GPT-5.1-Codex | По коду iOS-клиента и бэкенда планировать и реализовывать функции Android-приложения при подготовке первого выпуска. | [openai.com · 2025-12-12](https://openai.com/index/shipping-sora-for-android-with-codex/) |

### gpt-oss

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Предобучение моделей 120b и 20b · NVIDIA H100 | PyTorch, Triton | Обучать обе модели на GPU в PyTorch с оптимизированными вычислительными ядрами Triton. | [arxiv.org · 2025-08-08](https://arxiv.org/html/2508.10925v1) |
| Вычисление внимания при предобучении · NVIDIA H100 | FlashAttention | Снизить потребление памяти и ускорить обучение обеих моделей при вычислении внимания. | [arxiv.org · 2025-08-08](https://arxiv.org/html/2508.10925v1) |
| Токенизация обучающих данных | o200k_harmony | Кодировать текст и специальные токены формата диалога Harmony на всех этапах обучения. | [arxiv.org · 2025-08-08](https://arxiv.org/html/2508.10925v1) |
| Квантование весов экспертов при дообучении | MXFP4 | Уменьшить объём памяти, необходимый для размещения весов экспертов, за счёт четырёхбитного формата. | [arxiv.org · 2025-08-08](https://arxiv.org/html/2508.10925v1) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Rockset — движок выполнения запросов | C++ | Выполнять запросы в Rockset с низкоуровневым контролем использования процессора. | [openai.com · 2026-06-30](https://openai.com/index/core-dump-epidemiology-data-infrastructure-bug/) |
| Общая голосовая инфраструктура — первый медиасервис | Go, Pion | Устанавливать соединение и принимать медиапоток WebRTC в одном сервисе до выделения отдельного ретранслятора. | [openai.com · 2026-05-04](https://openai.com/index/delivering-low-latency-voice-ai-at-scale/) |
| Global Relay · Linux | Go, UDP | Перенаправлять входящие медиапакеты процессу, который обслуживает сессию WebRTC. | [openai.com · 2026-05-04](https://openai.com/index/delivering-low-latency-voice-ai-at-scale/) |
| Развёртывание медиасервисов | Kubernetes, WebRTC | Масштабировать медиасервисы при фиксированном количестве внешних UDP-портов вместо отдельного порта на сессию. | [openai.com · 2026-05-04](https://openai.com/index/delivering-low-latency-voice-ai-at-scale/) |
| Пулы подключений к репликам PostgreSQL | Kubernetes, PgBouncer | Повторно использовать подключения к каждой реплике чтения через отдельную группу подов PgBouncer. | [openai.com · 2026-01-22](https://openai.com/index/scaling-postgresql/) |
| Миграция нагрузок с интенсивной записью | Azure Cosmos DB | Переносить данные, допускающие горизонтальное разделение, из PostgreSQL в распределённое хранилище для снижения нагрузки на основной узел. | [openai.com · 2026-01-22](https://openai.com/index/scaling-postgresql/) |
| Habitat — сервис доступа к данным | Rust | Обрабатывать запросы к хранилищу с меньшими затратами процессорного времени и памяти. На момент публикации на новую реализацию приходилось 95% рабочих запросов. | [openai.com · 2026-09-11](https://openai.com/index/scaling-storage-one-billion-users-part-one/) |
| Habitat — уровень кэширования | Valkey | Кэшировать данные между сервисом Habitat и постоянными хранилищами. | [openai.com · 2026-09-11](https://openai.com/index/scaling-storage-one-billion-users-part-one/) |
| Habitat — вторичное представление данных | Rockset | Передавать изменения в отдельные экземпляры Rockset, чтобы сложные аналитические и поисковые запросы не нагружали основное хранилище. | [openai.com · 2026-09-11](https://openai.com/index/scaling-storage-one-billion-users-part-one/) |
| Общая сетевая инфраструктура OpenAI | Istio, Envoy | Распределять запросы между серверами с учётом загрузки и повторно использовать сетевые соединения. | [openai.com · 2026-09-11](https://openai.com/index/scaling-storage-one-billion-users-part-one/) |
| Исследовательские кластеры машинного обучения | Kubernetes | Запускать многоузловые задания машинного обучения в кластерах до 7500 узлов, часто выделяя поду целый узел. | [openai.com · 2021-01-25](https://openai.com/index/scaling-kubernetes-to-7500-nodes/) |
| Межпроцессное взаимодействие в распределённых заданиях · Kubernetes | MPI | Объединять все поды крупного задания в одну группу обмена сообщениями. | [openai.com · 2021-01-25](https://openai.com/index/scaling-kubernetes-to-7500-nodes/) |
| Внутриузловой обмен между ускорителями | NVIDIA NVLink | Передавать данные напрямую между графическими процессорами на узле машинного обучения. | [openai.com · 2021-01-25](https://openai.com/index/scaling-kubernetes-to-7500-nodes/) |
| Мониторинг исследовательских кластеров · Kubernetes | Prometheus, Grafana | Собирать метрики кластера в виде временных рядов и отображать их на панелях с оповещениями. | [openai.com · 2021-01-25](https://openai.com/index/scaling-kubernetes-to-7500-nodes/) |
| Хранение событий кластера · Kubernetes | etcd | Отделять поток событий Kubernetes от остальных данных управляющего контура в собственном кластере etcd. | [openai.com · 2021-01-25](https://openai.com/index/scaling-kubernetes-to-7500-nodes/) |

## Shopify

[Цитаты, полные URL и ограничения](products/shopify.json) · Продуктовые позиции: 9 · Источники: 14 · Записи: 42

### Admin

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Сборка маршрутов · Web | Vite | Автоматически находить манифесты маршрутов при разработке и сборке одностраничной панели. | [shopify.engineering · 2025-06-30](https://shopify.engineering/remixing-admin) |
| Загрузка страниц · Web | Remix | Запрашивать данные маршрута параллельно с загрузкой кода его компонентов, а не после неё. | [shopify.engineering · 2025-06-30](https://shopify.engineering/remixing-admin) |
| Предзагрузка данных · Web | Apollo Client | В периоды простоя браузера заранее заполнять кеш данными для вероятных следующих переходов. | [shopify.engineering · 2025-06-30](https://shopify.engineering/remixing-admin) |

### Checkout

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Резервирование остатков | MySQL, InnoDB | Резервировать единицы товара на время оплаты, пропуская уже заблокированные строки с помощью SKIP LOCKED. | [shopify.engineering · 2026-05-12](https://shopify.engineering/scaling-inventory-reservations) |
| Резервирование остатков | **История** · Redis | Вести основной счётчик доступного количества товара до переноса резервов в базу учёта остатков. | [shopify.engineering · 2026-05-12](https://shopify.engineering/scaling-inventory-reservations) |

### Checkout Blocks

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Пять расширений интерфейса Checkout · Web | Preact, Polaris Web Components | Отрисовывать элементы расширений оформления заказа с меньшим объёмом загружаемого кода. | [shopify.engineering · 2026-07-16](https://shopify.engineering/upgrading-checkout-blocks-app-to-polaris-web-components) |
| Передача изменений интерфейса · Web | remote-dom | Отражать DOM-узлы расширения в интерфейсе страницы оформления заказа. | [shopify.engineering · 2026-07-16](https://shopify.engineering/upgrading-checkout-blocks-app-to-polaris-web-components) |
| Общая библиотека расширений · Web | TypeScript | Реализовать новую общую библиотеку core-next, на которую поочерёдно переводили расширения. | [shopify.engineering · 2026-07-16](https://shopify.engineering/upgrading-checkout-blocks-app-to-polaris-web-components) |
| Пять расширений интерфейса Checkout · Web | **История** · React, Remote UI | Передавать дерево компонентов прежних расширений через мост Remote UI до перехода на remote-dom. | [shopify.engineering · 2026-07-16](https://shopify.engineering/upgrading-checkout-blocks-app-to-polaris-web-components) |

### Hydrogen

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Клиент Storefront API · Web | GraphQL | Выполнять и кешировать типизированные запросы витрины по схеме Storefront API. | [github.com · без даты](https://github.com/Shopify/hydrogen/blob/main/README.md) |
| Стартовый шаблон витрины · Web | React Router, Oxygen | Предоставить готовую витрину с маршрутизацией для развёртывания из панели Shopify на Oxygen. | [github.com · без даты](https://github.com/Shopify/hydrogen/blob/main/README.md) |
| Примеры и шаблон витрины · Web | Node.js | Запускать серверную часть примеров и шаблона репозитория вне Oxygen. | [github.com · без даты](https://github.com/Shopify/hydrogen/blob/main/README.md) |
| Локальная разработка витрины для Oxygen · Web | MiniOxygen, Vite | Локально запускать воркер витрины через плагин Vite в той же среде исполнения, что и на Oxygen. | [shopify.dev · без даты](https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen) |

### Oxygen

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Среда исполнения витрин Hydrogen · Web | Web Workers | Обрабатывать запросы к развёрнутой витрине в модульном воркере, а не на сервере Node.js. | [shopify.dev · без даты](https://shopify.dev/docs/storefronts/hydrogen/deploy/oxygen) |

### Shop

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Мобильный клиент · iOS | Swift, SwiftUI | Реализовать экраны и переходы покупательского приложения в нативном клиенте iOS. | [shopify.engineering · 2026-09-10](https://shopify.engineering/shop-app-migration) |
| Мобильный клиент · Android | Kotlin, Jetpack Compose | Реализовать нативный интерфейс покупательского приложения для Android. | [shopify.engineering · 2026-09-10](https://shopify.engineering/shop-app-migration) |
| Мобильный клиент · iOS, Android | **История** · React Native | Поддерживать общую реализацию экранов для двух платформ до перехода на отдельные нативные приложения. | [shopify.engineering · 2026-09-10](https://shopify.engineering/shop-app-migration) |
| Проверка переноса экранов · iOS, Android | Tardis | Сопоставлять снимки экранов и события аналитики старого и нового клиентов в контрольных точках. | [shopify.engineering · 2026-09-10](https://shopify.engineering/shop-app-migration) |
| Серверное приложение | Ruby, Ruby on Rails, MySQL | Обрабатывать запросы Shop в приложении Rails с основной базой данных MySQL. | [shopify.engineering · 2024-01-17](https://shopify.engineering/horizontally-scaling-the-rails-backend-of-shop-app-with-vitess) |
| Хранилище пользовательских данных | Vitess, MySQL | Распределять записи по шардам по user_id, оставляя общие данные в отдельном нешардированном пространстве. | [shopify.engineering · 2024-01-17](https://shopify.engineering/horizontally-scaling-the-rails-backend-of-shop-app-with-vitess) |
| Перенос таблиц | GhostFerry | Перенести часть таблиц в отдельную базу при разделении основного хранилища. | [shopify.engineering · 2024-01-17](https://shopify.engineering/horizontally-scaling-the-rails-backend-of-shop-app-with-vitess) |
| Главная лента | SID-LLM | Проверить в A/B-тесте главной ленты, как добавление нового источника рекомендаций влияет на заказы. | [arxiv.org · 2026-11-15](https://arxiv.org/html/2611.08804v2) |

### Shopify Mobile

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Экраны приложения продавца · iOS | Swift | Реализовать нативную версию приложения продавца с той же структурой состояния экранов, что и на Android. | [shopify.engineering · 2026-11-10](https://shopify.engineering/shopify-app-rebuild) |
| Экраны приложения продавца · Android | Kotlin | Реализовать нативную версию приложения продавца с теми же действиями на экранах, что и на iOS. | [shopify.engineering · 2026-11-10](https://shopify.engineering/shopify-app-rebuild) |
| Мобильный клиент продавца · iOS, Android | **История** · React Native | Реализовывать экраны продавца в едином клиенте до перехода на нативные версии. | [shopify.engineering · 2026-11-10](https://shopify.engineering/shopify-app-rebuild) |

### Shopify POS

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Кассовый клиент · iOS, Android | React Native | Запускать кассовое приложение на новой архитектуре React Native после поэтапного развёртывания на обеих платформах. | [shopify.engineering · 2025-09-05](https://shopify.engineering/react-native-new-architecture) |
| Подготовка чеков к печати · Android | SQLite, GraphQL | Асинхронно получать данные для чека из локальной базы или через удалённый API. | [shopify.engineering · 2019-06-05](https://shopify.engineering/implementing-android-pos-receipt-printing) |

### Storefront

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Storefront Renderer · Web | Rust, Liquid | Рендерить страницы тем Liquid на сервере, читая объекты магазина в той же среде исполнения, что и шаблон. | [shopify.engineering · 2026-12-08](https://shopify.engineering/rust) |
| Storefront Renderer · Web | **История** · Ruby | Обслуживать страницы витрин прежним рендерером до переноса обработки запросов на Rust. | [shopify.engineering · 2026-12-08](https://shopify.engineering/rust) |
| Развёртывание Storefront Renderer | Kubernetes, Rust | Обслуживать множество запросов одним многопоточным процессом рендерера в каждом поде. | [shopify.engineering · 2026-12-08](https://shopify.engineering/rust) |
| Storefront API | GraphQL | Обслуживать запросы к API витрин из той же кодовой базы, которая рендерит темы. | [shopify.engineering · 2026-12-08](https://shopify.engineering/rust) |
| Проверка совместимости рендереров | Prism | Разбирать синтаксические деревья интеграционных тестов Ruby для переноса проверок в общий формат. | [shopify.engineering · 2026-12-08](https://shopify.engineering/rust) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Поиск товаров | SID-LLM | Подбирать товары-кандидаты по поисковому запросу, генерируя семантические идентификаторы. | [arxiv.org · 2026-11-15](https://arxiv.org/html/2611.08804v2) |
| Ранжирование результатов поиска | SID-LLM | Передавать признаки моделей генеративного поиска последующим моделям ранжирования. | [arxiv.org · 2026-11-15](https://arxiv.org/html/2611.08804v2) |
| Рекомендации товаров | SID-LLM, LFM2-2.6B | Генерировать кандидатов для рекомендаций авторегрессионной моделью с декодированием по совместной вероятности. | [arxiv.org · 2026-11-15](https://arxiv.org/html/2611.08804v2) |
| Платформа обучения моделей | SkyPilot, Kubernetes | Направлять задания обучения на уже работающие кластеры в нескольких облаках с учётом доступных GPU. | [shopify.engineering · 2026-01-26](https://shopify.engineering/skypilot) |
| Очереди заданий обучения | Kueue, Kubernetes | Распределять вычислительные ресурсы между командами по квотам при полной загрузке кластера. | [shopify.engineering · 2026-01-26](https://shopify.engineering/skypilot) |
| Обмен данными между GPU · Nebius | InfiniBand, RDMA | Передавать данные напрямую между GPU на узлах H200 в облаке Nebius. | [shopify.engineering · 2026-01-26](https://shopify.engineering/skypilot) |
| Реляционное хранилище | MySQL | Обеспечивать долговременное хранение реляционных данных платформы. | [shopify.engineering · 2019-10-15](https://shopify.engineering/five-common-data-stores-usage) |
| Хранилища ключ-значение | Redis, Memcached | Хранить значения в оперативной памяти и извлекать их по ключу. | [shopify.engineering · 2019-10-15](https://shopify.engineering/five-common-data-stores-usage) |
| Потоковая передача сообщений | Apache Kafka | Передавать сообщения от производителей к потребителям через топики распределённого журнала. | [shopify.engineering · 2019-10-15](https://shopify.engineering/five-common-data-stores-usage) |
| Полнотекстовый поиск | Elasticsearch | Выполнять полнотекстовый поиск в распределённом индексе. | [shopify.engineering · 2019-10-15](https://shopify.engineering/five-common-data-stores-usage) |

## Spotify

[Цитаты, полные URL и ограничения](products/spotify.json) · Продуктовые позиции: 2 · Источники: 10 · Записи: 21

### Spotify

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Web Player · Web | React | Отрисовывать интерфейс браузерного плеера на общей с настольным клиентом кодовой базе. | [engineering.atspotify.com · 2021-04-07](https://engineering.atspotify.com/2021/04/building-the-future-of-our-desktop-apps) |
| Web Player · Web | GraphQL | Запрашивать данные серверных сервисов для интерфейса веб-плеера. | [engineering.atspotify.com · 2021-04-07](https://engineering.atspotify.com/2021/04/building-the-future-of-our-desktop-apps) |
| Desktop client · Desktop | Chromium Embedded Framework | Показывать веб-интерфейс внутри нативного приложения Windows и macOS. | [engineering.atspotify.com · 2021-04-07](https://engineering.atspotify.com/2021/04/building-the-future-of-our-desktop-apps) |
| Desktop client · Desktop | React | Подключать платформенные функции настольного контейнера к общему интерфейсу через React Hooks. | [engineering.atspotify.com · 2021-04-07](https://engineering.atspotify.com/2021/04/building-the-future-of-our-desktop-apps) |
| Platform APIs · Desktop | TypeScript | Скрывать от общего интерфейса особенности настольного механизма воспроизведения. | [engineering.atspotify.com · 2021-04-07](https://engineering.atspotify.com/2021/04/building-the-future-of-our-desktop-apps) |
| Platform APIs · Web | TypeScript | Изолировать интерфейс веб-плеера от конкретных источников данных. | [engineering.atspotify.com · 2021-04-07](https://engineering.atspotify.com/2021/04/building-the-future-of-our-desktop-apps) |
| Spatial navigation · TV | React | Управлять перемещением фокуса с пульта в веб-интерфейсе телевизора через React Hooks. | [engineering.atspotify.com · 2023-05-10](https://engineering.atspotify.com/2023/5/tv-spatial-navigation) |
| Сборка приложения · iOS | Bazel | Собирать всё приложение Spotify для еженедельных выпусков iOS-клиента. | [engineering.atspotify.com · 2023-10-17](https://engineering.atspotify.com/2023/10/switching-build-systems-seamlessly) |
| Сборка приложения · iOS | **История** · Xcode build system | Собирать и упаковывать версии iOS-клиента для разработки и выпуска до перехода на Bazel. | [engineering.atspotify.com · 2023-10-17](https://engineering.atspotify.com/2023/10/switching-build-systems-seamlessly) |
| Мобильный клиент · iOS | Swift, Objective-C | Разрабатывать музыкальное приложение на Swift в дополнение к существующему коду на Objective-C. | [engineering.atspotify.com · 2020-07-24](https://engineering.atspotify.com/2020/7/my-beat-erick-camacho) |
| Сборка приложения · Android | Gradle | Объединять свыше тысячи модулей основного клиента и сторонние зависимости в одно приложение. | [engineering.atspotify.com · 2022-02-14](https://engineering.atspotify.com/2022/2/introducing-ruler-our-tool-for-measuring-android-app-size) |
| Home — рекомендации | Kubeflow, Python | Сравнивать модели рекомендаций главной страницы в экспериментах с собственными метриками на Python. | [engineering.atspotify.com · 2021-11-18](https://engineering.atspotify.com/2021/11/the-rise-and-lessons-learned-of-ml-models-to-personalize-content-on-home-part-ii) |
| Home — рекомендации | Google Cloud Bigtable | Хранить рассчитанные рекомендации контента для слушателей. | [engineering.atspotify.com · 2021-11-18](https://engineering.atspotify.com/2021/11/the-rise-and-lessons-learned-of-ml-models-to-personalize-content-on-home-part-ii) |
| Home — рекомендации подкастов | **История** · Zoltar | Получать прогнозы в собственном сервисе рекомендаций до переноса расчётов на общую платформу моделей. | [engineering.atspotify.com · 2021-11-18](https://engineering.atspotify.com/2021/11/the-rise-and-lessons-learned-of-ml-models-to-personalize-content-on-home-part-ii) |

### Spotify for Artists

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| S4X-Masthead · Web | React | Переиспользовать шапку и подвал сайта на главной странице и в разделе поддержки артистов. | [engineering.atspotify.com · 2024-02-07](https://engineering.atspotify.com/2024/02/applying-the-facade-pattern-on-spotify-for-artists) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Declarative Infrastructure | Kubernetes | Описывать инфраструктурные ресурсы через CRD и приводить их состояние к описанию с помощью операторов. | [engineering.atspotify.com · 2023-05-03](https://engineering.atspotify.com/2023/05/fleet-management-at-spotify-part-2-the-path-to-declarative-infrastructure) |
| Locus | Memcached | Разворачивать экземпляры управляемого кеша по декларативным описаниям. | [engineering.atspotify.com · 2023-05-03](https://engineering.atspotify.com/2023/05/fleet-management-at-spotify-part-2-the-path-to-declarative-infrastructure) |
| Declarative Infrastructure — CI/CD | Docker, kpt | Преобразовывать и проверять манифесты перед применением в кластере. | [engineering.atspotify.com · 2023-05-03](https://engineering.atspotify.com/2023/05/fleet-management-at-spotify-part-2-the-path-to-declarative-infrastructure) |
| Event Delivery | Google Cloud Pub/Sub | Изолировать потоки событий, публикуя каждый тип в отдельный топик. | [engineering.atspotify.com · 2019-11-12](https://engineering.atspotify.com/2019/11/spotifys-event-delivery-life-in-the-cloud) |
| Event Delivery | **История** · Apache Kafka | Доставлять события в прежней системе до её отключения в феврале 2017 года. | [engineering.atspotify.com · 2019-11-12](https://engineering.atspotify.com/2019/11/spotifys-event-delivery-life-in-the-cloud) |
| Общая кодовая база Android · Android | Kotlin, Kotlin Coroutines, RxJava | Переносить асинхронную обработку с RxJava на корутины Kotlin по модулям; на дату публикации миграция ещё шла. | [portal.spotify.com · 2026-12-10](https://portal.spotify.com/blog/agents-broke-our-rules) |

## Stripe

[Цитаты, полные URL и ограничения](products/stripe.json) · Продуктовые позиции: 9 · Источники: 14 · Записи: 32

### Stripe Android SDK

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| PaymentSheet.FlowController · Android | Kotlin, Jetpack Compose | Выводить кнопки электронных кошельков для быстрой оплаты через предварительную версию компонента WalletButtons. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/stripe/stripe-android/master/paymentsheet/src/main/java/com/stripe/android/paymentsheet/PaymentSheet.kt) |

### Stripe Billing

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Usage-based billing | Apache Flink | Обрабатывать одни и те же события потребления параллельно в двух регионах, чтобы продолжать расчёт начислений при сбое одного из них. | [stripe.com · 2025-01-28](https://stripe.com/blog/how-we-built-it-usage-based-billing) |
| Usage-based billing API | Webhooks | Оповещать разработчика о провале проверки события потребления после его асинхронного приёма. | [stripe.com · 2025-01-28](https://stripe.com/blog/how-we-built-it-usage-based-billing) |
| Аналитика подписок | Apache Flink | Обновлять сжатую историю подписки по мере поступления событий, не пересчитывая её целиком при каждом платеже. | [stripe.dev · 2025-09-16](https://stripe.dev/blog/how-we-built-it-real-time-analytics-for-stripe-billing) |
| Инициализация аналитики подписок | Apache Spark | Параллельно обрабатывать архивные события, чтобы сформировать начальное состояние Flink для давних подписок. | [stripe.dev · 2025-09-16](https://stripe.dev/blog/how-we-built-it-real-time-analytics-for-stripe-billing) |
| Запросы к метрикам подписок в Dashboard | Apache Pinot | Вычислять динамику ежемесячной регулярной выручки по временным окнам в момент запроса без предварительной агрегации. | [stripe.dev · 2025-09-16](https://stripe.dev/blog/how-we-built-it-real-time-analytics-for-stripe-billing) |
| Пересчёт метрик подписок | Apache Flink | При смене формулы метрики временно сохранять входящие события в памяти и повторно обрабатывать их после пересчёта истории. | [stripe.dev · 2025-09-16](https://stripe.dev/blog/how-we-built-it-real-time-analytics-for-stripe-billing) |

### Stripe Checkout

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Frontend · Web | TypeScript | Типизировать код интерфейса оформления платежа в рамках перевода платёжных интерфейсов Stripe на TypeScript. | [stripe.dev · 2022-05-20](https://stripe.dev/blog/migrating-to-typescript) |
| Интерфейс для браузерных агентов · Web | WebMCP | Предоставлять агенту только те действия и поля формы, которые доступны на текущем шаге оформления заказа. | [stripe.dev · 2026-09-22](https://stripe.dev/blog/how-stripe-is-designing-checkout-for-ai-agents) |

### Stripe Dashboard

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Frontend · Web | TypeScript | Проверять типы в коде панели управления, разделив его на связанные проекты для снижения нагрузки на компилятор. | [stripe.dev · 2022-05-20](https://stripe.dev/blog/migrating-to-typescript) |
| Frontend · Web | **История** · Flow | Проверять типы JavaScript в панели управления до перехода на TypeScript в 2022 году. | [stripe.dev · 2022-05-20](https://stripe.dev/blog/migrating-to-typescript) |
| Тесты Dashboard со снимками · Web | Jest | Сохранять снимки результатов тестов и обновлять в них ссылки на файлы при переходе на TSX. | [stripe.dev · 2022-05-20](https://stripe.dev/blog/migrating-to-typescript) |

### Stripe Payments

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Adaptive Acceptance | TabTransformer+ | Выбирать отклонённые платежи для повторной попытки и определять, как скорректировать запрос для повышения вероятности одобрения. | [stripe.com · 2025-02-12](https://stripe.com/blog/ai-enhancements-to-adaptive-acceptance) |
| Adaptive Acceptance | **История** · XGBoost | Распознавать ошибочные отказы в оплате до замены модели на TabTransformer+. | [stripe.com · 2025-02-12](https://stripe.com/blog/ai-enhancements-to-adaptive-acceptance) |

### Stripe Radar

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Risk insights | Elasticsearch | Находить связанные транзакции, чтобы пользователь мог сопоставить их с отклонённым платежом. | [stripe.dev · 2023-03-29](https://stripe.dev/blog/how-we-built-it-stripe-radar) |
| Модель оценки транзакций | Deep Neural Networks | Объединять результаты нескольких параллельных ветвей нейросети для оценки транзакций без отдельной модели на деревьях. | [stripe.dev · 2023-03-29](https://stripe.dev/blog/how-we-built-it-stripe-radar) |
| Wide & Deep | **История** · XGBoost | Запоминать характерные сочетания признаков транзакций в составе ансамбля до перехода на нейросеть в 2022 году. | [stripe.dev · 2023-03-29](https://stripe.dev/blog/how-we-built-it-stripe-radar) |

### Stripe React Native SDK

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| PaymentSheet · Android | Google Payment Card Recognition | Распознавать платёжную карту при сканировании в форме оплаты на Android. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/stripe/stripe-react-native/master/README.md) |
| Зависимости iOS · iOS | Swift Package Manager | Подключать нативный Stripe iOS SDK как зависимость пакета React Native. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/stripe/stripe-react-native/master/README.md) |

### Stripe Terminal

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Stripe Reader S700/S710 · Android | Android | Запускать интерфейс оплаты непосредственно на экране стационарного или переносного считывателя. | [docs.stripe.com · без даты](https://docs.stripe.com/terminal/payments/setup-reader/stripe-reader-s700) |
| Stripe Reader S710 с мобильной связью · Android | Ethernet, Wi-Fi | Автоматически выбирать проводную сеть прежде Wi-Fi, а сотовую связь использовать при недоступности обоих вариантов. | [docs.stripe.com · без даты](https://docs.stripe.com/terminal/payments/setup-reader/stripe-reader-s700) |
| Stripe Reader M2 · iOS, Android | Bluetooth Low Energy | Подключать считыватель M2 к Terminal SDK на мобильном устройстве без кабеля. | [docs.stripe.com · без даты](https://docs.stripe.com/terminal/payments/setup-reader/stripe-m2) |
| Stripe Reader M2 · Android | USB | Передавать данные между M2 и Android SDK по проводному соединению. | [docs.stripe.com · без даты](https://docs.stripe.com/terminal/payments/setup-reader/stripe-m2) |

### Stripe iOS SDK

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| PaymentSheet · iOS | Swift, UIKit | Открывать платёжную форму поверх текущего экрана приложения через UIViewController. | [raw.githubusercontent.com · без даты](https://raw.githubusercontent.com/stripe/stripe-ios/master/StripePaymentSheet/StripePaymentSheet/Source/PaymentSheet/PaymentSheet.swift) |

### Общие системы и данные без привязки к продукту

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Sail | React, TypeScript | Предоставлять приложениям на TypeScript определения типов для общих React-компонентов дизайн-системы Sail. | [stripe.dev · 2022-05-20](https://stripe.dev/blog/migrating-to-typescript) |
| DocDB | MongoDB | Хранить документы приложений в распределённых по шардам коллекциях собственной платформы баз данных Stripe. | [stripe.dev · 2024-06-06](https://stripe.dev/blog/how-stripes-document-databases-supported-99.999-uptime-with-zero-downtime-data-migrations) |
| Прокси DocDB | Go | Посредством прокси направлять запросы приложений к шардам DocDB и регулировать входящую нагрузку. | [stripe.dev · 2024-06-06](https://stripe.dev/blog/how-stripes-document-databases-supported-99.999-uptime-with-zero-downtime-data-migrations) |
| DocDB Data Movement Platform | Apache Kafka, Amazon S3 | Воспроизводить операции из журнала изменений на целевых шардах при миграции, не нагружая исходные шарды дополнительными чтениями. | [stripe.dev · 2024-06-06](https://stripe.dev/blog/how-stripes-document-databases-supported-99.999-uptime-with-zero-downtime-data-migrations) |
| Статическая проверка типов | Ruby, Sorbet | Проверять типы во всей кодовой базе Stripe на Ruby и сообщать разработчикам об ошибках при редактировании. | [stripe.dev · 2022-03-28](https://stripe.dev/blog/sorbet-stripes-type-checker-for-ruby) |
| Серверная разработка | Java | Разрабатывать серверные части новых продуктов Stripe без привязки к конкретному сервису. | [stripe.dev · 2022-03-28](https://stripe.dev/blog/sorbet-stripes-type-checker-for-ruby) |
| Ledger — контроль качества данных | Presto, SQL | По выбранной точке графика запрашивать идентификаторы и метаданные операций для разбора расхождений в движении средств. | [stripe.dev · 2024-02-16](https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement) |
| Global Payments and Treasury Network | gRPC | Связывать отдельные внутренние сервисы платформы движения средств через программные интерфейсы. | [stripe.dev · 2024-02-16](https://stripe.dev/blog/ledger-stripe-system-for-tracking-and-validating-money-movement) |

## Vercel

[Цитаты, полные URL и ограничения](products/vercel.json) · Продуктовые позиции: 6 · Источники: 10 · Записи: 21

### Next.js

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Компилятор | Rust, SWC | Преобразовывать и минимизировать JavaScript при подготовке приложения к выпуску. | [nextjs.org · 2025-05-19](https://nextjs.org/docs/architecture/nextjs-compiler) |
| Сборка модулей | Turbopack, Rust | Инкрементально собирать модули JavaScript и TypeScript с повторным использованием ранее вычисленных результатов. | [nextjs.org · 2026-11-25](https://nextjs.org/docs/app/api-reference/turbopack) |
| Стили в Turbopack | Lightning CSS | Компилировать стили CSS при сборке приложения в Turbopack. | [nextjs.org · 2026-11-25](https://nextjs.org/docs/app/api-reference/turbopack) |

### Turborepo

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Граф пакетов | Rust | Представлять корень рабочей области и именованные пакеты разными вариантами перечисления при построении графа. | [vercel.com · 2024-02-12](https://vercel.com/blog/finishing-turborepos-migration-from-go-to-rust) |
| Граф пакетов | **История** · Go | Отличать корень рабочей области от обычных пакетов специальной строкой в прежней реализации до переноса на Rust. | [vercel.com · 2024-02-12](https://vercel.com/blog/finishing-turborepos-migration-from-go-to-rust) |
| Анализ репозитория перед запуском задач | gix-index | Читать индекс Git для всего репозитория при подготовке запуска задач без отдельных вызовов Git для каждого пакета. | [vercel.com · 2026-03-30](https://vercel.com/blog/making-turborepo-ninety-six-percent-faster-with-agents-sandboxes-and-humans) |
| Анализ репозитория перед запуском задач | **История** · libgit2 | Читать данные Git через библиотеку вместо отдельных процессов до перехода на gix-index. | [vercel.com · 2026-03-30](https://vercel.com/blog/making-turborepo-ninety-six-percent-faster-with-agents-sandboxes-and-humans) |

### Vercel

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Сборка проектов | Hive | Распределять сборки размещаемых приложений по региональным кластерам вычислительных машин. | [vercel.com · 2024-10-30](https://vercel.com/blog/a-deep-dive-into-hive-vercels-builds-infrastructure) |
| Виртуальные машины Hive | KVM, Firecracker | Запускать виртуальные машины для сборочных контейнеров, выделяя каждой машине отдельный процесс Firecracker. | [vercel.com · 2024-10-30](https://vercel.com/blog/a-deep-dive-into-hive-vercels-builds-infrastructure) |

### Vercel CDN

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Глобальная маршрутизация | Bloom filter | Отсеивать заведомо отсутствующие пути до загрузки метаданных приложения. | [vercel.com · 2026-09-10](https://vercel.com/blog/how-we-cut-cdn-metadata-lookup-latency-by-91-percent) |
| Поиск метаданных маршрута | Binary search | Находить метаданные пути внутри загруженного фрагмента по встроенному индексу, не разбирая остальные записи. | [vercel.com · 2026-09-10](https://vercel.com/blog/how-we-cut-cdn-metadata-lookup-latency-by-91-percent) |

### Vercel Sandbox

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Среда выполнения | Firecracker | Запускать контейнер каждой песочницы внутри микровиртуальной машины. | [vercel.com · 2026-04-02](https://vercel.com/blog/optimizing-vercel-sandbox-snapshots) |
| Хранение снимков диска | Amazon S3, Vercel Hive Snapshot (VHS) | Сохранять сжатые образы дисков песочниц как объекты формата VHS. | [vercel.com · 2026-04-02](https://vercel.com/blog/optimizing-vercel-sandbox-snapshots) |
| Восстановление снимков | AWS SDK for Go, HTTP Range | При промахе кэша параллельно скачивать диапазоны байтов снимка для потоковой распаковки. | [vercel.com · 2026-04-02](https://vercel.com/blog/optimizing-vercel-sandbox-snapshots) |

### v0

| Компонент · платформа | Технологии | Задача | Источник |
|---|---|---|---|
| Предпросмотр через v0 API | Vercel Sandbox | Запускать сервер разработки сгенерированного приложения и выдавать URL работающего предпросмотра. | [vercel.com · 2026-08-05](https://vercel.com/blog/introducing-the-new-v0-api) |
| Потоковая коррекция кода | LLM Suspense | Исправлять текст кода по мере генерации, например подставлять существующую иконку вместо вымышленной. | [vercel.com · 2026-01-07](https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent) |
| Генерация интерфейсов | lucide-react | Подставлять иконки из библиотеки по умолчанию в генерируемый интерфейс. | [vercel.com · 2026-01-07](https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent) |
| Мобильный клиент · iOS | React Native, Expo | Реализовать мобильный клиент для создания приложений через чат с агентом. | [vercel.com · 2025-11-24](https://vercel.com/blog/how-we-built-the-v0-ios-app) |
| Чат · iOS | React Native Reanimated | Анимировать появление первого сообщения в диалоге. | [vercel.com · 2025-11-24](https://vercel.com/blog/how-we-built-the-v0-ios-app) |
| Клавиатура чата · iOS | React Native Keyboard Controller | Управлять поведением экранной клавиатуры при взаимодействии с чатом. | [vercel.com · 2025-11-24](https://vercel.com/blog/how-we-built-the-v0-ios-app) |
| Контекстные меню · iOS | Zeego, react-native-ios-context-menu | Отображать системные меню UIMenu из компонентов React Native. | [vercel.com · 2025-11-24](https://vercel.com/blog/how-we-built-the-v0-ios-app) |
