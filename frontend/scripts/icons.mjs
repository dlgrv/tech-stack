import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sets = Object.fromEntries(['logos', 'devicon', 'simple-icons'].map(key => [key, require(`@iconify-json/${key}/icons.json`)]))
const names = {
  OpenAI: 'openai-icon', Google: 'google-icon', Microsoft: 'microsoft-icon', Meta: 'meta-icon',
  Stripe: 'simple-icons:stripe:635bff', GitHub: 'github-icon', Netflix: 'netflix-icon',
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
  AWS: 'aws', 'Google Cloud': 'google-cloud', 'Microsoft Azure': 'microsoft-azure', Gemini: 'google-gemini-icon'
}
const monochrome = new Set(['openai-icon', 'github-icon', 'vercel-icon', 'linear-icon', 'uber', 'rust', 'kafka-icon', 'websocket'])
const light = {
  react: { '#00d8ff': '#087ea4' }, go: { '#00acd7': '#007d9c' },
  'mongodb-icon': { '#01ec64': '#009e55' }, scylladb: { currentColor: '#3981a8' },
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
        if (!body.includes(`fill="${ink}"`)) throw Error(`Missing ${ink} in ${icon}`)
        rules += `[fill="${ink}"]{fill:${value}}`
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
writeFileSync('src/app/icons.json', JSON.stringify(icons, null, 2) + '\n')
