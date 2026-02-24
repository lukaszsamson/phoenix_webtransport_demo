# WebtransportDemo

To start your Phoenix server:

* Run `mix setup` to install and setup dependencies
* Start Phoenix endpoint with `mix phx.server` or inside IEx with `iex -S mix phx.server`

Now you can visit [`localhost:4000`](http://localhost:4000) from your browser.

## WebTransport demo setup

This app is wired to a local Phoenix path dependency at `/Users/lukaszsamson/phoenix` and a local Cowboy clone path dependency at `/Users/lukaszsamson/cowboy_webtransport`, compiled with `COWBOY_QUICER=1 gmake`.

1. Generate a WebTransport-compatible local TLS cert (ECDSA P-256, <14 day validity):
   - `openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -sha256 -days 13 -keyout priv/cert/selfsigned_key.pem -out priv/cert/selfsigned.pem -subj '/CN=localhost' -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1'`
2. Install and compile deps:
   - `mix deps.get`
   - `brew install make cmake`
   - `mix deps.clean cowboy --build && mix deps.compile cowboy --force`
3. Start the server:
   - `mix phx.server`
4. Open `http://localhost:4000` and use **WebTransport Channel Tester**.

Use socket URL `wss://localhost:4443/socket` in the tester (default). The client appends `/websocket`, rewrites to `/webtransport` for WebTransport, and falls back cleanly to WebSocket/LongPoll if needed.
HTTP/3 is served on UDP port `4443`.

If quicer fails during `msquic` link with OpenSSL symbols/architecture mismatches, ensure `which cmake` points to a native-architecture binary and use an Erlang/OpenSSL toolchain for the same architecture (for example arm64 OTP + arm64 OpenSSL on Apple Silicon).

WebTransport handshake checks:

- Open `https://localhost:4443` in your browser first and trust the dev certificate.
- Do not validate WT with copied `curl` commands; WebTransport requires HTTP/3 CONNECT semantics that curl snippets from DevTools do not represent.
- The demo installs WebTransport `serverCertificateHashes` pinning for the generated dev cert to support self-signed local TLS. Browsers require an X.509v3 ECDSA certificate with short validity (<= 14 days) when using this mode.
- If you regenerate `priv/cert/selfsigned.pem`, update the hash in `assets/js/user_socket.js` with:
  - `openssl x509 -in priv/cert/selfsigned.pem -outform der | openssl dgst -sha256 -binary | xxd -i`

If you see `WebSockAdapter.CowboyAdapter ... is not available`, rebuild that dep after Cowboy is compiled:

- `mix deps.clean websock_adapter --build`
- `mix deps.compile cowboy --force`
- `mix deps.compile websock_adapter --force`

Ready to run in production? Please [check our deployment guides](https://hexdocs.pm/phoenix/deployment.html).

## Learn more

* Official website: https://www.phoenixframework.org/
* Guides: https://hexdocs.pm/phoenix/overview.html
* Docs: https://hexdocs.pm/phoenix
* Forum: https://elixirforum.com/c/phoenix-forum
* Source: https://github.com/phoenixframework/phoenix
