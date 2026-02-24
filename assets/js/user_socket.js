import Socket from "/Users/lukaszsamson/phoenix/assets/js/phoenix/socket.js"
import PhoenixWebTransport from "/Users/lukaszsamson/phoenix/assets/js/phoenix/webtransport.js"

let socket = null
let channel = null

const DEV_CERT_SHA256 = new Uint8Array([
  0xf2, 0x0c, 0xa7, 0xd7, 0xa8, 0x00, 0xa5, 0xc6,
  0xd7, 0x13, 0x97, 0x6d, 0x20, 0xd1, 0x09, 0xbb,
  0x0e, 0x55, 0xfe, 0xd2, 0xc2, 0xde, 0x58, 0xe5,
  0x6e, 0x31, 0x32, 0x34, 0x41, 0x53, 0x5a, 0x6c
])

const installWebTransportCertPinning = () => {
  if (!window.WebTransport || window.__wtPinnedTransportInstalled) return

  const NativeWebTransport = window.WebTransport

  class PinnedWebTransport extends NativeWebTransport {
    constructor(url, options = {}) {
      const serverCertificateHashes =
        options.serverCertificateHashes && options.serverCertificateHashes.length > 0
          ? options.serverCertificateHashes
          : [{algorithm: "sha-256", value: DEV_CERT_SHA256}]

      super(url, {...options, allowPooling: false, serverCertificateHashes})
    }
  }

  window.WebTransport = PinnedWebTransport
  window.__wtPinnedTransportInstalled = true
}

const normalizeSocketEndpoint = endpoint => {
  return endpoint
    .trim()
    .replace(/^https:\/\//, "wss://")
    .replace(/^http:\/\//, "ws://")
    .replace(/\/(websocket|webtransport)\/?$/, "")
    .replace(/\/+$/, "")
}

const appendLog = message => {
  const logs = document.getElementById("wt-logs")
  if (!logs) return
  logs.textContent = `${logs.textContent}${message}\n`
  logs.scrollTop = logs.scrollHeight
}

const setStatus = status => {
  const el = document.getElementById("wt-status")
  if (el) el.textContent = status
}

const disconnect = () => {
  if (channel) {
    channel.leave()
    channel = null
  }
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

const connect = () => {
  disconnect()
  installWebTransportCertPinning()

  const urlInput = document.getElementById("wt-url")
  const tokenInput = document.getElementById("wt-token")
  const socketUrl = normalizeSocketEndpoint(
    (urlInput && urlInput.value.trim()) || `wss://${window.location.hostname}:4443/socket`
  )
  const token = tokenInput && tokenInput.value.trim()

  if (urlInput) {
    urlInput.value = socketUrl
  }

  socket = new Socket(socketUrl, {
    transport: PhoenixWebTransport,
    longPollFallbackMs: 2500,
    params: token ? {token} : {}
  })

  socket.onOpen(() => {
    setStatus("socket connected")
    appendLog(`socket open: ${socketUrl}`)
  })

  socket.onError(error => {
    setStatus("socket error")
    appendLog(`socket error: ${String(error)}`)
  })

  socket.onClose(() => {
    setStatus("socket closed")
    appendLog("socket closed")
  })

  socket.connect()
  channel = socket.channel("wt:lobby", {client: "browser"})

  channel.on("server_echo", payload => {
    appendLog(`push(server_echo): ${JSON.stringify(payload)}`)
  })

  channel
    .join()
    .receive("ok", payload => {
      setStatus("joined wt:lobby")
      appendLog(`join ok: ${JSON.stringify(payload)}`)
    })
    .receive("error", payload => {
      setStatus("join failed")
      appendLog(`join error: ${JSON.stringify(payload)}`)
    })
}

const sendPing = () => {
  if (!channel) {
    appendLog("not connected")
    return
  }

  const messageInput = document.getElementById("wt-message")
  const message = (messageInput && messageInput.value.trim()) || "hello from browser"

  channel
    .push("ping", {message})
    .receive("ok", payload => appendLog(`reply(ok): ${JSON.stringify(payload)}`))
    .receive("error", payload => appendLog(`reply(error): ${JSON.stringify(payload)}`))
}

window.addEventListener("DOMContentLoaded", () => {
  const connectButton = document.getElementById("wt-connect")
  if (!connectButton) return

  document.getElementById("wt-disconnect")?.addEventListener("click", disconnect)
  document.getElementById("wt-send")?.addEventListener("click", sendPing)
  connectButton.addEventListener("click", connect)
})
