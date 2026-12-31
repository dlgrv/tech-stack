// Generate once per local cluster. Only Auth receives the private key.
import { generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto'

const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
const jwk = {
  ...privateKey.export({ format: 'jwk' }),
  kid: randomUUID(), use: 'sig', alg: 'ES256', key_ops: ['sign', 'verify'],
}
console.log(randomBytes(24).toString('hex')) // database password
console.log(randomBytes(32).toString('hex')) // GoTrue JWT secret
console.log(JSON.stringify([jwk]))
