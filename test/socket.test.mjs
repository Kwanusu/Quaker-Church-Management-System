import test from 'node:test'
import assert from 'node:assert/strict'
import { openSocket } from '../src/api/socket.js'

class TestSocket {
  static OPEN = 1
  readyState = 1
  listeners = {}
  sent = []
  constructor(url) { this.url = url }
  addEventListener(type, fn) { this.listeners[type] = fn }
  send(text) { this.sent.push(JSON.parse(text)) }
  close(code) { this.code = code; this.readyState = 3 }
  renew() { return this.listeners.message({ data: '{"type":"renew"}' }) }
}

globalThis.WebSocket = TestSocket

test('credentials are sent in frames and rotated while the socket stays open', async () => {
  const tokens = { access: 'original' }
  const socket = openSocket('wss://api.example.org/ws/stream/demo/', tokens, async () => {
    tokens.access = 'new'
    return true
  })
  assert.equal(new URL(socket.url).search, '')
  assert.equal(socket.sent.length, 0)
  socket.listeners.open()
  await socket.renew()
  assert.deepEqual(socket.sent, [
    { action: 'authenticate', access: 'original' },
    { action: 'authenticate', access: 'new' },
  ])
})

test('rejected renewal closes the socket without sending old credentials', async () => {
  const socket = openSocket('wss://api.example.org/ws/chat/demo/room/', {}, async () => false)
  await socket.renew()
  assert.equal(socket.code, 4401)
  assert.equal(socket.sent.length, 0)
})

test('transient renewal failures are distinguished from invalid credentials', async () => {
  const socket = openSocket('wss://api.example.org/ws/chat/demo/room/', {}, async () => { throw Error() })
  await socket.renew()
  assert.equal(socket.code, 4500)
})
