# AI-компании: второй раунд

31 декабря 2026 года · [Первый раунд](../README.md) · [Критерии включения в каталог](../../README.md#проверка-перед-публикацией)

**10 компаний · 93 источника · 154 новых записи о применении · 87 дополнительных ссылок для проверки.** В 119 записях назван продукт, в 35 речь идёт об общей инфраструктуре или работе команды. Это исследование, а не список утверждённых изменений каталога.

За два раунда — **172 разных URL и 280 записей**. Во втором раунде встречаются 162 названия технологий, моделей, инструментов и оборудования. Из них **130** не встречались в первом раунде ни у одной компании. Всего в двух раундах 241 название после унификации написания и применения псевдонимов [справочника](../../catalog.json).

## По компаниям

«Новые для компании» — число названий, которых не было у этой компании в первом раунде. Например, Electron может быть новым сразу для нескольких компаний. Поэтому сумма столбца отличается от числа новых названий во всей выборке. Один источник может описывать несколько применений, а одно применение — несколько технологий.

| Компания | Источники | Применения | Новые для компании | Зацепки | Примеры с первоисточниками |
|---|---:|---:|---:|---:|---|
| [Anthropic](anthropic.json) | 9 | 15 | 26 | 9 | Ядро Claude Code написано на TypeScript ([интервью, 02:16:54](https://lexfridman.com/boris-cherny-katelyn-lesse-transcript/)). В терминале React строит дерево элементов кадра ([инженер в X](https://x.com/trq212/status/2014051501786931427)). |
| [DeepSeek](deepseek.json) | 10 | 15 | 17 | 13 | По [отчёту DeepInfer](https://raw.githubusercontent.com/deepseek-ai/DeepInfer/fb8c0ad63f1abbe96f2a1da5a09170839694d119/doc/inference_deployment_qa.md), 3FS хранит KV-кеш запросов агентов трое суток, чата — семь. В Recipe преобразование запросов и разбор ответов реализованы на Rust. |
| [Anysphere](anysphere.json) | 10 | 15 | 16 | 7 | В отсутствие индекса Cursor использует ripgrep ([ответ на форуме](https://forum.cursor.com/t/what-do-you-think-about-cursor-removing-the-codebase-indexing-settings/165899/22)). В [отчёте Composer 2](https://arxiv.org/html/2603.24477v2) описаны Ray и PyTorch для обучения и Firecracker для изоляции учебных сред. |
| [Moonshot AI](moonshot.json) | 10 | 15 | 17 | 6 | Для памяти и поиска агентов Kimi применяют Lindorm ([Alibaba Cloud](https://www.alibabacloud.com/blog/deep-dive-how-kimis-ai-agent-runs-on-alibaba-cloud_602942)). В Kimi Code Desktop 1.9.0 окно создаёт [Electron](https://raw.githubusercontent.com/MoonshotAI/kimi-code/e5169a94aaa857c4c0267cef7597ba9b494e8586/apps/desktop/src/main/window/main-window.ts), интерфейс — [Vue.js](https://raw.githubusercontent.com/MoonshotAI/kimi-code/e5169a94aaa857c4c0267cef7597ba9b494e8586/apps/desktop/src/renderer/main.ts). |
| [Z.ai (Zhipu AI)](zai.json) | 10 | 23 | 23 | 9 | Движок [GLM-5.3-Flash](https://z.ai/blog/glm-5.3-flash) построен на SGLang. [Инженерный разбор](https://z.ai/blog/glm-built-its-inference-infrastructure) описывает, как команда устранила задержки передачи кеша Mooncake при работе DeepEP. |
| [MiniMax](minimax.json) | 8 | 16 | 22 | 8 | Для диагностики зависаний при обучении M4 применяют py-spy и PyTorch Flight Recorder ([отчёт M4](https://raw.githubusercontent.com/MiniMax-AI/MiniMax-M4/8ec83a291b93a335f62850d78fb46895af75c4b7/docs/MiniMax_M4_Technical_Report.pdf)). На собственных кластерах MiniMax развернули DeepSeek V4.1 Flash 1214 ([заявление в X](https://x.com/MiniMax__AI/status/2132779897022206190)). |
| [Alibaba](alibaba.json) | 8 | 12 | 8 | 6 | В Qwen App Karmada распределяет задачи между кластерами Kubernetes ([CNCF](https://www.cncf.io/case-studies/qwen/)). Для изоляции команд Qoder использует bubblewrap в Linux и собственную программу на Rust в Windows ([блог Qoder](https://blog.qoder.com/zh/qoder-desktop-sandbox)). |
| [xAI](xai.json) | 10 | 14 | 21 | 9 | Для Colossus II названы NVIDIA GB200 и GB300 ([пост в X](https://x.com/elonmusk/status/2103329761690865846)). В [Grok Build Auto-review](https://docs.grok.com/build/agents-window/agent/security/run-modes.md) вызовы инструментов проверяет Gemini 3.5 Flash Lite, резервная модель — Claude Haiku 4.5. |
| [ByteDance](bytedance.json) | 9 | 13 | 14 | 10 | В TRAE на macOS окно отрисовывается через Chromium и Skia Graphite ([документация TRAE](https://docs.trae.ai/ide/troubleshoot-performance-issues)). Китайский Coze Coding создаёт экземпляры Supabase для сгенерированных проектов ([Volcengine](https://developer.volcengine.com/articles/7617679692593954859)). |
| [Perplexity](perplexity.json) | 9 | 16 | 15 | 10 | Для инференса Ivy и Tulip написаны на Rust, ROSE — на Python ([Threads](https://www.threads.com/@perplexity/post/Dc4VZK1EqBP)). В ROSE используют ядра FlashInfer ([доклад GTC, 15:49](https://www.nvidia.com/assets/nvod/md/gtc26-s81701.md)). |
| **Итого** | **93** | **154** | **179** | **87** | **130 названий впервые во всей выборке.** |

## Что дали разные площадки

Для каждой компании отдельно проверили X, Threads и Reddit. В десяти файлах 199 строк журнала поиска: одна строка может содержать несколько запросов. Поиск по индексу охватывает только публично видимые материалы.

- **X — 7 источников, Threads — 2.** Кроме технических подробностей, удалось уточнить границы применения: разработчик Comet назвал SwiftUI для экранов первого запуска на iOS ([X](https://x.com/cifilter/status/2034366667711557914), [LinkedIn](https://www.linkedin.com/posts/cifilter_over-the-last-few-months-i-had-the-privilege-activity-7440195071552995328-x_QV)), а не для всего браузера. [Борис Черни в Threads](https://threads.com/@boris_cherny/post/DTRejvBkZCy) подтвердил, что команда Claude Code сама использует code-simplifier.
- **Reddit — 13 зацепок, ни одной записи на основании Reddit.** Среди них [AMA Moonshot](https://www.reddit.com/r/LocalLLaMA/comments/1oth5pw/ama_with_moonshot_ai_the_opensource_frontier_lab/) и [AMA Z.ai](https://reddit.com/r/LocalLLaMA/comments/1n2ghx4/ama_with_zai_the_lab_behind_glm_models). Часто доступны лишь заголовок, фрагменты ответов или страница проверки. Частные установки моделей не описывают инфраструктуру разработчика.
- **Hacker News, LinkedIn, Bluesky, YouTube и подкасты** помогли найти авторов, доклады и стенограммы. Например, [пост в Bluesky](https://bsky.app/profile/gingerbeardman.com/post/3lwwjuaa5is2l) привёл к [статье автора Wormhole](https://blog.gingerbeardman.com/2025/08/21/wormhole-for-perplexity-comet/): встроенную игру Comet перенесли на JavaScript и LittleJS. Дубли сообщений одного автора не считались повторно.
- **Китайский поиск** для шести компаний включал Zhihu, WeChat, Weibo, Bilibili, V2EX, 掘金 и InfoQ. Особенно полезны официальные реестры SDK [智谱清言](https://chatglm.cn/legal/thirdPartySdkList) и [豆包](https://www.doubao.com/legal/third_parties), а также [кейс 月之暗面](https://www.aliyun.com/customer-stories/internet-and-info-tech-2025-moonshot) о подготовке данных в Ray и Spark. Состав местных сборок не переносится на международные версии.
- **GitHub — 24 URL, arXiv — 7.** В подсчёт входят отдельные файлы исходников и отчётов, а не только репозитории. Вакансии использованы только там, где команда описывает собственные системы, например в [разделе Technical Stack платформы Claude API](https://job-boards.greenhouse.io/anthropic/jobs/5134895008). Из него нельзя заключить, в какой базе хранятся чаты.

## Проверка и ограничения

Проверены структура десяти JSON, даты, адреса HTTPS, уникальность URL и отсутствие повторов применений по компании, продукту, компоненту и платформе между двумя раундами. Для 24 источников дата не установлена. Одинаковую задачу на macOS и Linux с одной цитатой объединили. Разные задачи с одним инструментом оставили отдельно: например, управляемую вкладку Chrome в CLI и расширение для активного сеанса пользователя в MiniMax Code Desktop.

При повторной сверке 150 из 154 цитат найдены непосредственно в 91 источнике после нормализации разметки и переносов. Две страницы Threads, прочитанные в ходе поиска, при повторном запросе вернули HTTP 429. Все четыре цитаты из них дословно совпали с параллельными публикациями [Бориса Черни](https://x.com/bcherny/status/2009450715081789767) и [Perplexity](https://x.com/perplexity_ai/status/2095984706798158023) через X oEmbed. Эти копии сохранены в `leads`, а не добавлены к 93 источникам.

Остаются пробелы: стек веб-чата DeepSeek нельзя установить по открытому Harness, стек Grok Build — переносить на Cursor, а стек открытого Coze Loop — на облачный Coze. Упоминание модели в отчёте об обучении не доказывает её использование при обработке запросов пользователей. Перед публикацией нужно проверить актуальность версии, доступность технологии сторонним командам и соответствие правилам каталога.

## Как проверять находки

- `sources` — первоисточники и материалы с участием команды. В каждой записи `uses` указаны задача, продукт, платформа, технологии и короткая цитата. Если речь об одной версии, тесте, облачном окружении или открытом клиенте, вывод ограничен именно ими.
- `search` — журнал поиска по площадкам с примерами запросов. Поиск по публичному индексу не равнозначен чтению всех комментариев или закрытых публикаций. В журнале отмечены и безрезультатные запросы.
- `leads` — ссылки для дальнейшей проверки. Это могут быть пересказы, недоступные обсуждения или публикации, по которым найден другой, более надёжный источник. Они не входят в подсчёт подтверждённых применений.
- `gaps` — ограничения: что остаётся неизвестным, какой компонент нельзя обобщать на весь продукт и какие версии различаются.
