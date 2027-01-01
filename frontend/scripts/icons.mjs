import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sets = Object.fromEntries(['logos', 'devicon', 'simple-icons'].map(key => [key, require(`@iconify-json/${key}/icons.json`)]))
const names = {
  OpenAI: 'openai-icon', Google: 'google-icon', Microsoft: 'microsoft-icon', Meta: 'meta-icon', SpaceX: 'simple-icons:spacex',
  Anthropic: 'anthropic-icon', DeepSeek: 'deepseek-icon', 'Moonshot AI': 'moonshot-ai-icon', 'Z.ai (Zhipu AI)': 'z-ai',
  MiniMax: 'minimax-icon', Alibaba: 'simple-icons:alibabadotcom:ff6700', ByteDance: 'simple-icons:bytedance:1475b7',
  Perplexity: 'perplexity-icon', Stripe: 'simple-icons:stripe:635bff', GitHub: 'github-icon', Netflix: 'netflix-icon',
  Figma: 'figma', Discord: 'discord-icon', Spotify: 'spotify-icon', Airbnb: 'airbnb-icon', Vercel: 'vercel-icon', Shopify: 'shopify',
  Canva: 'devicon:canva', Cloudflare: 'cloudflare-icon', Datadog: 'datadog-icon', Dropbox: 'dropbox',
  Linear: 'linear-icon', LinkedIn: 'linkedin-icon', Notion: 'notion-icon', Pinterest: 'pinterest',
  Reddit: 'reddit-icon', Slack: 'slack-icon', Twitch: 'twitch', Uber: 'simple-icons:uber:000000',
  Python: 'python', Go: 'go', Rust: 'rust', PyTorch: 'pytorch-icon', PostgreSQL: 'postgresql',
  Kubernetes: 'kubernetes', React: 'react', TypeScript: 'typescript-icon', Java: 'java',
  'C++': 'devicon:cplusplus', 'C#': 'c-sharp', '.NET': 'dotnet', 'ASP.NET Core': 'devicon:dotnetcore',
  'Azure Cosmos DB': 'devicon:cosmosdb', WebRTC: 'webrtc', Valkey: 'valkey-icon',
  'Apache Cassandra': 'devicon:cassandra', 'Apache Flink': 'apache-flink-icon',
  'Amazon S3': 'aws-s3', 'Apache Kafka': 'kafka-icon', 'Google Cloud Dataflow': 'simple-icons:googledataflow:4285f4',
  BigQuery: 'simple-icons:googlebigquery:4285f4', Bigtable: 'simple-icons:googlebigtable:4285f4',
  DynamoDB: 'aws-dynamodb', Memcached: 'memcached', Elasticsearch: 'elasticsearch', TensorFlow: 'tensorflow',
  Ruby: 'ruby', 'Ruby on Rails': 'simple-icons:rubyonrails:cc0000', GraphQL: 'graphql', 'Next.js': 'nextjs-icon',
  'Node.js': 'nodejs-icon', MySQL: 'mysql-icon', MongoDB: 'mongodb-icon', Vitess: 'devicon:vitess', Redis: 'redis',
  'Spring Boot': 'devicon:springboot', JavaScript: 'javascript', 'React Native': 'react', Elixir: 'elixir-icon',
  ScyllaDB: 'simple-icons:scylladb:62a7c8', Hack: 'hack', HHVM: 'hhvm', Relay: 'relay', Electron: 'electron',
  SQLite: 'devicon:sqlite', Django: 'django-icon', Scala: 'devicon:scala', Turborepo: 'turborepo-icon',
  WebAssembly: 'webassembly', WebGL: 'devicon:webgl', WebSockets: 'websocket', WPF: 'microsoft-windows-icon',
  Swift: 'swift', SwiftUI: 'swift', Kotlin: 'kotlin-icon', 'Kotlin Coroutines': 'kotlin-icon',
  'Jetpack Compose': 'devicon:jetpackcompose', 'Cloudflare Workers': 'cloudflare-workers-icon', V8: 'v8',
  gRPC: 'grpc', 'Apache Hadoop': 'hadoop', 'Apache Spark': 'devicon:apachespark', 'Apache Airflow': 'devicon:apacheairflow',
  CSS: 'css', HTML: 'html-5', Redux: 'redux', 'React Router': 'react-router', esbuild: 'esbuild',
  Docker: 'docker-icon', Envoy: 'envoy-icon', Git: 'git-icon', 'GitHub Actions': 'github-actions', Bazel: 'bazel-icon',
  AWS: 'aws', 'Google Cloud': 'google-cloud', 'Microsoft Azure': 'microsoft-azure', Gemini: 'google-gemini-icon',

  // Web and services
  'Apollo Client': 'devicon:apollographql', Docusaurus: 'docusaurus', MobX: 'mobx', Pinia: 'pinia',
  Preact: 'preact', ProseMirror: 'simple-icons:prosemirror', Remix: 'remix-icon', StyleX: 'stylex-icon',
  'Vue.js': 'vue', WebGPU: 'webgpu', Zustand: 'devicon:zustand', hCaptcha: 'hcaptcha-icon',
  'Amazon Chime SDK': 'amazon-chime', Bun: 'bun', C: 'devicon:c', Erlang: 'erlang', FastAPI: 'fastapi-icon',
  GORM: 'devicon:gorm', 'Microsoft Graph': 'devicon:microsoftgraph', Temporal: 'temporal-icon', Tokio: 'simple-icons:tokio',

  // Storage and data pipelines
  ClickHouse: 'devicon:clickhouse', 'Apache Druid': 'simple-icons:apachedruid:29a1d7',
  'Apache Hive': 'simple-icons:apachehive:e5ad18', 'Google Cloud Storage': 'simple-icons:googlecloudstorage:4285f4',
  OpenSearch: 'opensearch-icon', RocksDB: 'rocksdb', Spanner: 'simple-icons:googlecloudspanner:4285f4',
  turbopuffer: 'turbopuffer', 'Amazon Kinesis': 'aws-kinesis', Databricks: 'databricks-icon',
  'Google Cloud Pub/Sub': 'simple-icons:googlepubsub:4285f4', RocketMQ: 'simple-icons:apacherocketmq:d77310',
  Trino: 'devicon:trino', dbt: 'dbt-icon', pandas: 'pandas-icon',

  // Cloud and infrastructure
  'AWS Lambda': 'aws-lambda', 'AWS WAF': 'aws-waf', 'Amazon CloudWatch': 'aws-cloudwatch',
  'Amazon EC2': 'aws-ec2', 'Amazon EKS': 'aws-eks', 'Amazon EventBridge': 'aws-eventbridge', 'Amazon VPC': 'aws-vpc',
  'Alibaba Cloud': 'simple-icons:alibabacloud:ff6a00', 'Elastic Cloud on Kubernetes (ECK)': 'simple-icons:elasticcloud:0077a0',
  Grafana: 'grafana', 'Hyper-V': 'devicon:hyperv', Istio: 'devicon:istio', NGINX: 'nginx',
  OpenTelemetry: 'opentelemetry-icon', PagerDuty: 'pagerduty-icon', Prometheus: 'prometheus', QEMU: 'simple-icons:qemu:e86920',
  Terraform: 'terraform-icon', 'NVIDIA GPU': 'simple-icons:nvidia:76b900',

  // AI and ML
  DSPy: 'dspy', 'Fireworks AI': 'fireworks-ai', 'Hermes Agent': 'hermes-agent', JAX: 'jax', OpenClaw: 'openclaw-icon',
  Ray: 'simple-icons:ray:028cf0', 'Hugging Face Transformers': 'hugging-face-icon', 'Claude Haiku 4.5': 'claude-icon',
  'Qwen 3.6': 'qwen-icon',

  // Platforms, developer tools and graphics
  Android: 'android-icon', Debian: 'debian', Expo: 'expo-icon', FreeBSD: 'freebsd', 'Google Chrome': 'chrome',
  Linux: 'linux-tux', 'Material 3': 'simple-icons:materialdesign:6750a4', Tauri: 'tauri', macOS: 'macos-icon',
  'Microsoft Edge WebView2': 'microsoft-edge', 'Windows Server': 'microsoft-windows-icon',
  'Claude Code': 'claude-code', Flow: 'flow', 'Git Bash': 'simple-icons:gitforwindows:80b3ff', Jupyter: 'jupyter',
  'OpenAI Codex': 'devicon:codex', OpenCode: 'opencode-icon', Playwright: 'playwright', PowerShell: 'devicon:powershell',
  Ratatui: 'simple-icons:ratatui', SWC: 'simple-icons:swc:e76625', Sentry: 'sentry-icon', Turbopack: 'turbopack-icon',
  'Visual Studio Code': 'visual-studio-code', Vite: 'vitejs', Xcode: 'xcode', mise: 'devicon:mise', pnpm: 'devicon:pnpm',
  semver: 'simple-icons:semver:3f4551', OpenCV: 'devicon:opencv', 'Grok Build Projects': 'grok-icon', 'iOS Simulator': 'ios',
  'Baidu Maps SDK': 'simple-icons:baidu:2932e1', 'Huawei Push SDK': 'simple-icons:huawei:cf0a2c',
  'OPPO PUSH SDK': 'simple-icons:oppo:007a33', 'vivo Push SDK': 'simple-icons:vivo:415fff',
  'HarmonyOS Device Connector (HDC)': 'simple-icons:harmonyos', 'Agora RTC SDK': 'simple-icons:agora:099dfd',
  UIKit: 'apple',
}

// Use the product family where there is no separate mark. Do not infer from substrings:
// e.g. Apple UIKit is unrelated to the CSS framework called UIkit.
const families = {
  React: ['React Compiler'], Python: ['asyncio'], SQLite: ['aiosqlite'], 'Apache Hadoop': ['HDFS'],
  AWS: ['AWS SDK for Go', 'AWS Graviton', 'AWS Trainium'], Vercel: ['Vercel Sandbox'],
  'Alibaba Cloud': ['Alibaba Cloud Agent Sandbox', 'Alibaba Cloud Container Compute Service'],
  OpenTelemetry: ['OpenTelemetry Rust SDK'], Ray: ['Ray Serve'], SGLang: ['SGLang HiCache'], vLLM: ['vLLM-Ascend'],
  Mooncake: ['Mooncake Transfer Engine'], DeepSeek: ['DeepSeek-V4.1-Flash-1214', 'DeepSeek ASR API'],
  Gemini: ['Gemini 3.1 Flash Image', 'Gemini 3.5 Flash Lite'], OpenAI: ['OpenAI Whisper', 'gpt-oss-120b'],
  'Z.ai (Zhipu AI)': ['GLM-5.3-Flash'],
  MiniMax: ['MiniMax M4', 'MiniMax H3', 'MiniMax M2.7', 'MiniMax M3.1 Flash', 'MiniMax Speech 2.8'],
  'NVIDIA GPU': ['NVIDIA CUDA', 'NVIDIA GB200', 'NVIDIA GB300', 'NVIDIA H100', 'NVIDIA H200', 'NVIDIA Dynamo',
    'NVIDIA Transformer Engine', 'NVIDIA Nsight', 'NVIDIA DOCA GPUNetIO', 'NVIDIA Extended Utility Diagnostics (EUD)',
    'Nemotron 3 Ultra', 'Nemotron 3.5 Super VL', 'NCCL', 'cuBLAS', 'CUTLASS', 'CuTeDSL'],
  PyTorch: ['PyTorch Flight Recorder', 'TorchAudio'], Swift: ['Swift Package Manager', 'SwiftSyntax'],
  Android: ['Android Runtime (ART)', 'Android Debug Bridge (ADB)', 'dex2oat'], Linux: ['Linux kernel'],
  Chromium: ['Blink'], UIKit: ['AppKit', 'Apple File Provider API', 'XPC'], Kotlin: ['Kotlin Multiplatform'],
  'Jetpack Compose': ['Compose Runtime'], Pinterest: ['PINRemoteImage'], 'Fluent UI': ['@fluentui-contrib/react-chat'],
  'Volcengine APMPlus': ['Volcengine APMPlus SDK', 'Volcengine TTS SDK'],
}
const monochrome = new Set([
  'openai-icon', 'github-icon', 'vercel-icon', 'linear-icon', 'uber', 'spacex', 'rust', 'kafka-icon', 'websocket',
  'moonshot-ai-icon', 'anthropic-icon', 'apple', 'ios', 'grok-icon', 'temporal-icon', 'tokio', 'hermes-agent', 'prosemirror', 'ratatui', 'harmonyos',
])
const light = {
  react: { '#00d8ff': '#087ea4' }, go: { '#00acd7': '#007d9c' },
  'mongodb-icon': { '#01ec64': '#009e55' }, scylladb: { currentColor: '#3981a8' },
  alibabadotcom: { currentColor: '#cb5000' },
  'spotify-icon': { '#1ed760': '#098840' }, canva: { '#00c4cc': '#008890' }, 'cloudflare-icon': { '#f6821f': '#d65a08' },
  springboot: { '#6db33f': '#508c2b' }, relay: { '#f26b00': '#d15e00' }, 'docker-icon': { '#2396ed': '#1381ce' },
  'cloudflare-workers-icon': { '#eb6f07': '#c95000', '#d96504': '#bd5300' },
  docusaurus: { '#3ecc5f': '#228a44' }, pinia: { '#52ce63': '#229147', '#51a256': '#237b38' },
  'stylex-icon': { '#5bd3f3': '#2184ab' }, gorm: { '#feb672': '#c96612' },
  apachedruid: { currentColor: '#087aaa' }, apachehive: { currentColor: '#a16a00' }, 'dbt-icon': { '#ff694a': '#dc4836' },
  alibabacloud: { currentColor: '#d45100' }, 'pagerduty-icon': { '#06ac38': '#078532' }, nvidia: { currentColor: '#528400' },
  'claude-icon': { '#d97757': '#c16044' }, 'claude-code': { '#d97757': '#c16044' },
  'android-icon': { '#34a853': '#268540' }, tauri: { '#24c8db': '#038499' },
  flow: { '#ffcf39': '#9f6a00', '#f9a040': '#ae4d00' }, gitforwindows: { currentColor: '#286cc2' }, agora: { currentColor: '#0378b4' },
}
const dark = {
  'datadog-icon': { '#632ca6': '#b482f5' }, twitch: { '#5a3e85': '#a970ff' },
  'linkedin-icon': { '#0a66c2': '#4097eb' }, rubyonrails: { currentColor: '#f44444' },
  java: { '#5382a1': '#91ceed' }, 'mysql-icon': { '#00546b': '#66c7e6' }, electron: { '#47848f': '#9feaf9' },
  dotnet: { '#512bd4': '#7955ee' }, dotnetcore: { '#623697': '#b58ae8' },
  cosmosdb: { default: '#fff' }, elasticsearch: { '#343741': '#ccd1db' },
  'nextjs-icon': { default: '#fff', 'stop-color': '#000' },
  sqlite: { '#003956': '#b7e8ff' }, 'django-icon': { '#092e20': '#126949' },
  'turborepo-icon': { default: '#fff' }, 'html-5': { default: '#fff' },
  webgl: { '#900': '#ff6767' }, css: { '#639': '#9863d0' }, redux: { '#764abc': '#aa87e8' },
  grpc: { '#244b5a': '#a4dce7' }, 'react-router': { default: '#fff', '#d0021b': '#ff475c' },
  aws: { '#252f3e': '#fff' }, webassembly: { '#654ff0': '#846cff' },
  dropbox: { '#0061ff': '#307fff' }, pinterest: { '#cb1f27': '#ef3745' },
  bytedance: { currentColor: '#54bef8' }, 'perplexity-icon': { '#3f7e8b': '#67d0d9' },
  webgpu: { default: '#fff' }, jupyter: { '#4e4e4e': '#eee' },
  apollographql: { '#112b49': '#e0eaff' }, 'remix-icon': { '#121212': '#fff' },
  'opensearch-icon': { '#005eb8': '#4faef8', '#003b5c': '#92d8ff' }, 'pandas-icon': { '#130754': '#c1b9ff' },
  elasticcloud: { currentColor: '#6edfff' }, istio: { '#516baa': '#98b6ff' },
  'terraform-icon': { '#4040b2': '#8878ff', '#5c4ee5': '#ac98ff' }, 'fireworks-ai': { '#6720ff': '#b293ff' },
  debian: { '#a80030': '#fa426c' }, 'expo-icon': { '#000020': '#fff' }, freebsd: { '#b5010f': '#ef404f' },
  materialdesign: { currentColor: '#cfbfff' }, 'sentry-icon': { '#362d59': '#d7c9ff' }, mise: { default: '#fff' },
  'opencode-icon': { '#211e1e': '#fff', '#cfcecd': '#777' }, 'turbopack-icon': { default: '#fff' },
  semver: { currentColor: '#ced4e1' }, baidu: { currentColor: '#819fff' }, huawei: { currentColor: '#ff526f' },
  oppo: { currentColor: '#50ce8c' },
}

function artwork(icon, body, color) {
  if (icon === 'stripe') return `<rect width="24" height="24" rx="6.4" fill="#${color}"/><g color="#fff" transform="translate(4.25 4.25) scale(.646)">${body}</g>`
  let styles = ''
  for (const [theme, palette] of Object.entries({ light, dark })) {
    let rules = ''
    if (theme === 'dark' && monochrome.has(icon)) {
      if (!/^<path [^>]*\/>$/.test(body)) throw Error(`Review monochrome artwork: ${icon}`)
      rules = 'path{fill:#fff}'
    }
    for (const [ink, value] of Object.entries(palette[icon] ?? {})) {
      if (ink === 'default') rules += `:root{fill:${value}}`
      else if (ink === 'stop-color') rules += `stop{stop-color:${value}}`
      else {
        const attribute = body.includes(`fill="${ink}"`) ? 'fill' : 'stop-color'
        if (!body.includes(`${attribute}="${ink}"`)) throw Error(`Missing ${ink} in ${icon}`)
        rules += `[${attribute}="${ink}"]{${attribute}:${value}}`
      }
    }
    if (rules) styles += `@media(prefers-color-scheme:${theme}){${rules}}`
  }
  return styles ? `<style>${styles}</style>${body}` : body
}

const icons = {}
for (const [name, key] of Object.entries(names)) {
  const [set, icon, color] = key.includes(':') ? key.split(':') : ['logos', key]
  const group = sets[set]
  const item = group.icons[icon]
  if (!item) throw Error(key)
  const w = item.width ?? group.width
  const h = item.height ?? group.height
  const file = `${set}-${icon}.svg`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" color="#${color ?? '151515'}" viewBox="0 0 ${w} ${h}">${artwork(icon, item.body, color)}</svg>`
  writeFileSync(`public/icons/${file}`, svg)
  icons[name] = `/icons/${file}`
}

// Reviewed artwork outside Iconify is checked in alongside its source URL.
// Keep generation offline: never fetch third-party images at build or render time.
for (const [name, [file]] of Object.entries(require('./project-icons.json'))) {
  if (Object.hasOwn(icons, name)) throw Error(`Duplicate icon: ${name}`)
  icons[name] = `/icons/projects/${file}`
}
for (const [family, entries] of Object.entries(families)) {
  if (!Object.hasOwn(icons, family)) throw Error(`Missing icon family: ${family}`)
  for (const name of entries) {
    if (Object.hasOwn(icons, name)) throw Error(`Duplicate icon: ${name}`)
    icons[name] = icons[family]
  }
}
writeFileSync('src/app/icons.json', JSON.stringify(icons, null, 2) + '\n')
