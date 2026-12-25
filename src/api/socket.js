export function openSocket(url, tokens, refreshAccess) {
  const socket = new WebSocket(url)
  const authenticate = () => {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ action: 'authenticate', access: tokens.access }))
    }
  }
  socket.addEventListener('open', authenticate)
  socket.addEventListener('message', async (event) => {
    let message
    try { message = JSON.parse(event.data) } catch { return }
    if (message.type !== 'renew') return
    try {
      if (await refreshAccess()) authenticate()
      else socket.close(4401)
    } catch {
      socket.close(4500)
    }
  })
  return socket
}
