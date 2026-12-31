import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sets = Object.fromEntries(['logos', 'devicon', 'simple-icons'].map(key => [key, require(`@iconify-json/${key}/icons.json`)]))
const names = {
  OpenAI: 'openai-icon', Google: 'google-icon', Microsoft: 'microsoft-icon', Meta: 'meta-icon',
  Stripe: 'simple-icons:stripe:635bff', GitHub: 'github-icon', Netflix: 'netflix-icon',
  Figma: 'figma', Discord: 'discord-icon', Spotify: 'spotify-icon', Airbnb: 'airbnb-icon', Vercel: 'vercel-icon', Shopify: 'shopify',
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
  WebAssembly: 'webassembly', WebGL: 'devicon:webgl', WebSockets: 'websocket', WPF: 'microsoft-windows-icon'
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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" color="#${color ?? '151515'}" viewBox="0 0 ${w} ${h}">${item.body}</svg>`
  writeFileSync(`public/icons/${file}`, svg)
  icons[name] = `/icons/${file}`
}
writeFileSync('src/app/icons.json', JSON.stringify(icons, null, 2) + '\n')
