# AI-компании: исследования для TechStack

31 декабря 2026 года · [Критерии отбора](../README.md#проверка-перед-публикацией) · [Предыдущий раунд](../round-3.md)

**10 компаний · 79 источников · 126 записей о применении.** Это материалы для отбора, не опубликованные карточки. В каждой строке ссылка на компанию ведёт к данным с цитатами и ограничениями (`gaps`), а ссылки на отдельные выводы — к первоисточникам.

| Компания | Источники | Применения | Что удалось установить |
|---|---:|---:|---|
| [Anthropic](anthropic.json) | 8 | 8 | В [Messages API](https://www.anthropic.com/research/migrating-api-to-rust) публичный трафик перевели на Rust. Код из чата [claude.ai](https://www.anthropic.com/research/how-we-contain-claude) выполняется в контейнере gVisor. |
| [DeepSeek](deepseek.json) | 8 | 18 | [DeepInfer](https://raw.githubusercontent.com/deepseek-ai/DeepInfer/5393484725695547dbe5e84f28688ea5b11ea762/README.md) обслуживает запросы в промышленных сервисах. [Китайский перечень SDK](https://cdn.deepseek.com/policies/zh-CN/third-party-info-sharing-list.html) указывает Tencent Cloud HTTPDNS для Android, но не устанавливает состав международной сборки. |
| [Anysphere](anysphere.json) | 7 | 10 | [Cursor Desktop](https://cursor.com/blog/app-stability) основан на VS Code и Electron. [Temporal](https://cursor.com/blog/cloud-agent-lessons) управляет циклом облачного агента отдельно от его виртуальной машины. [Rust в Bugbot](https://cursor.com/blog/building-bugbot) относится к модулю Git, а не к редактору целиком. |
| [Moonshot AI](moonshot.json) | 8 | 14 | [Mooncake](https://www.kimi.com/en/blog/mooncake) обслуживает запросы Kimi, а [AgentENV](https://arxiv.org/html/2612.35218v1) изолирует среды обучения и оценки. [Kimi Code CLI](https://raw.githubusercontent.com/MoonshotAI/kimi-code/e5169a94aaa857c4c0267cef7597ba9b494e8586/docs/en/configuration/config-files.md) индексирует сеансы в SQLite через Node.js. |
| [Z.ai / Zhipu AI](zai.json) | 8 | 14 | При [оценке GLM-5](https://arxiv.org/html/2602.15763v2) сгенерированные приложения собирали в Docker и проверяли через Playwright. В [ZCode](https://raw.githubusercontent.com/zai-org/ZCode/82a618d43999f50b22115cfba5d602ec2c6b9e8b/README.md) подтверждены Electron для настольного клиента и React с Zustand для общих компонентов. |
| [MiniMax](minimax.json) | 8 | 13 | В [MiniMax Code](https://raw.githubusercontent.com/MiniMax-AI/minimax-code/v0.9.4/README.md) QuickJS исполняет JavaScript в WebAssembly, а SQLite хранит состояние задач Bunny. Для [MiniMax M4](https://www.minimax.io/blog/mflashkv-open) MFlashKV подгружает блоки кеша с SSD. |
| [Alibaba](alibaba.json) | 8 | 13 | В Qwen Code для [терминала](https://raw.githubusercontent.com/QwenLM/qwen-code/v0.35.1/packages/harness/cli/src/ink/components/App.tsx) используется React, а для [настольной оболочки](https://raw.githubusercontent.com/QwenLM/qwen-code/desktop-v0.35.0/packages/desktop/src-tauri/src/main.rs) — Rust и Tauri. В [Qoder Cloud Agents](https://blog.qoder.com/zh/qoder-cloud-agents-serverless-harness) RocketMQ обслуживает очереди, Redis защищает от повторного выполнения команд. |
| [xAI](xai.json) | 8 | 8 | [Grok Bot](https://docs.grok.com/grok-bot/security/bot-computers) выделяет пользователю микровиртуальную машину Firecracker на базе Debian. [Grok API](https://docs.grok.com/developers/tools/code-execution) исполняет сгенерированный код в изолированной среде Python. Это не свидетельство о языке самого API. |
| [ByteDance](bytedance.json) | 8 | 14 | [Doubao и Coze](https://www.cloudwego.io/zh/docs/eino/overview/eino_open_source/) используют Eino. Go, React и TypeScript подтверждены для [открытой Coze Studio](https://raw.githubusercontent.com/coze-dev/coze-studio/v0.5.1/README.md), а не для всех версий Coze. |
| [Perplexity](perplexity.json) | 8 | 14 | В [Search API](https://www.perplexity.ai/hub/blog/improving-perplexity-search-api) обработку запросов, поиск документов и извлечение фрагментов переписали на Rust. В [поисковом хранилище](https://www.perplexity.ai/hub/blog/cobbledb) узлы читают страницы через RocksDB, а долговременные данные хранятся в YTsaurus. |
| **Итого** | **79** | **126** | **123 записи с продуктом, 3 — об общей инфраструктуре и тестировании.** |

## Проверка и ограничения

Проверены структура JSON, непустые поля, формат дат и уникальность адресов источников. Все 126 выдержек найдены в текстах после нормализации пробелов и разметки. Для семи страниц Perplexity использована текстовая копия через Jina Reader, для заявления о Grok 4.8 — X oEmbed. Для 18 источников дата не установлена. Совпадение цитаты не заменяет проверку смысла и актуальности перед публикацией.

В записях 111 разных названий технологий, моделей и оборудования после унификации CUDA и применения существующих псевдонимов. Из них 26 уже есть в справочнике. Остальные 85 требуют решения: например, нужно отдельно рассмотреть модели с указанием версии, конкретные ускорители и инструменты, которые доступны только на одной платформе.

## Как читать данные

- Единица подсчёта — запись `uses` в одном источнике. У одной задачи может быть несколько технологий. Это не число уникальных технологий и не рейтинг компаний по полноте стека.
- `documented` означает, что источник подтверждает применение в указанном контексте. Важны версия, платформа и назначение: тестирование модели, открытая реализация и работа облачного сервиса — разные случаи. `null` в поле даты означает, что надёжную дату не установили.
- Названия компаний соответствуют исследуемым продуктам на момент публикаций. В частности, данные об Anysphere относятся к Cursor до [объявления о поглощении](https://cursor.com/blog/joining-spacex). Стек не перенесён на Grok Build.
- Перед импортом нужно отдельно проверить актуальность, доступность технологий и канонические названия по [справочнику](../catalog.json), затем одобрить конкретные применения. [Импортёр](../../backend/internal/importer/research.go) не читает этот каталог автоматически.
