import assert from 'node:assert/strict'
import { createPublicKey, randomBytes, verify } from 'node:crypto'

const url = `http://${process.env.AUTH_ADDRESS}`
const email = 'integration@example.test'
async function request(path, { body, token, expected = 200 } = {}) {
  const response = await fetch(url + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body), signal: AbortSignal.timeout(5000), redirect: 'error',
  })
  if (response.status !== expected) {
    const { error_code, code } = await response.json().catch(() => ({}))
    throw new Error(`${path}: expected ${expected}, received ${response.status} (${error_code || code || 'unknown'})`)
  }
  return response.status === 204 ? null : response.json()
}

const settings = await request('/settings')
assert.equal(settings.disable_signup, false)
assert.equal(settings.external.email, true)
for (const provider of ['anonymous_users', 'google', 'github', 'phone']) assert.ok(!settings.external[provider])
const { keys } = await request('/.well-known/jwks.json')
assert.equal(keys.length, 1)
assert.equal(keys[0].alg, 'ES256')
assert.ok(!('d' in keys[0]))
assert.deepEqual(keys[0].key_ops, ['verify'])
const credentials = { email, password: randomBytes(24).toString('hex') }
const signup = await request('/signup', { body: credentials })
const login = await request('/token?grant_type=password', { body: credentials })
assert.equal(login.user.id, signup.user.id)
const [header, payload, signature] = login.access_token.split('.')
const decode = part => JSON.parse(Buffer.from(part, 'base64url'))
assert.equal(decode(header).alg, 'ES256')
assert.equal(decode(header).kid, keys[0].kid)
const key = createPublicKey({ key: keys[0], format: 'jwk' })
assert.ok(verify('sha256', Buffer.from(`${header}.${payload}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url')))
const claims = decode(payload)
assert.equal(claims.iss, 'http://127.0.0.1:9999')
assert.equal(claims.aud, 'authenticated')
assert.equal(claims.role, 'authenticated')
assert.equal(claims.sub, login.user.id)
assert.equal(login.expires_in, 900)
assert.equal((await request('/user', { token: login.access_token })).email, email)
const refresh = refresh_token => request('/token?grant_type=refresh_token', { body: { refresh_token } })
const renewed = await refresh(login.refresh_token)
assert.ok(renewed.refresh_token && renewed.refresh_token !== login.refresh_token)
assert.equal(renewed.user.id, claims.sub)
await request('/logout', { token: renewed.access_token, body: {}, expected: 204 })
await request('/token?grant_type=refresh_token', { body: { refresh_token: renewed.refresh_token }, expected: 400 })
console.log('Local sign-in, JWKS verification, refresh rotation, logout and session revocation passed.')
