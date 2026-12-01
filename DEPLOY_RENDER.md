# Deploying Lanciare on Render

The app is a Flask + Flask-SocketIO server. It runs under gunicorn with the
eventlet worker and binds to the port Render provides via `$PORT`.

> **Python version matters.** This app uses `eventlet`, which does not work on
> Python 3.13/3.14. The repo pins Python 3.12 via `.python-version` and
> `runtime.txt`. Do not remove those files.

## Option A — Native Python Blueprint (recommended, uses `render.yaml`)

1. Push this repo to GitHub.
2. In Render, create a new **Blueprint** and point it at the repo. It reads
   `render.yaml`, which sets Python 3.12.8, the build command, and this start
   command:

   ```
   gunicorn --worker-class eventlet -w 1 --bind 0.0.0.0:$PORT app:app
   ```

3. Fill in every env var marked `sync: false` (see the list below).
4. Deploy.

## Option B — Manual Web Service

1. Create a new **Web Service**, language = Python.
2. Build command: `pip install -r requirements.txt`
3. **Start command** (this is critical — the Render default `gunicorn app:app`
   does NOT bind `$PORT` and uses the wrong worker, so the deploy fails with
   "No open ports detected"):

   ```
   gunicorn --worker-class eventlet -w 1 --bind 0.0.0.0:$PORT app:app
   ```

4. Set the env vars below.

## Option C — Docker (uses `dockerfile`)

Create a Docker web service. The container's `CMD` already runs the eventlet
gunicorn command bound to `$PORT`.

## Required environment variables

Set these in the Render dashboard (Environment tab):

| Variable | Notes |
| --- | --- |
| `SECRET_KEY` | Flask session key. Keep it stable across restarts. |
| `FERNET_KEY` | Encrypts the `user_id` cookie. **Must stay constant**, or users are logged out on every deploy. A valid key is a 32-byte urlsafe-base64 string. |
| `SOCKETIO_ASYNC_MODE` | `eventlet` |
| `DEBUG` | `False` in production. |
| `SQLALCHEMY_DATABASE_URI` | Postgres URL (use Render's managed Postgres). |
| `CACHE_TYPE` | e.g. `RedisCache`. |
| `CACHE_REDIS_URL` | Redis URL (use Render's managed Redis / Key Value). |
| `CACHE_DEFAULT_TIMEOUT` | e.g. `300`. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Image hosting. |
| `URL_API`, `SANDBOX_URL_API`, `API_TOKEN`, `SANDBOX_API_TOKEN`, `ASAAS_WALLET_ID`, `INTERNAL_TOKEN_API` | Payment provider config. |
| `CORPORATION_EMAIL`, `CORPORATION_PASSWORD` | Mail account. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_SECRECT`, `GOOGLE_PROJECT_ID`, `GOOGLE_REDIRECT_URIS`, `REDIRECT_URI` | Google OAuth. |

### Generating keys

```bash
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"   # FERNET_KEY
python -c "import secrets; print(secrets.token_hex(32))"                                      # SECRET_KEY
```

## Notes

- The service runs a **single** worker (`-w 1`). Scaling to more workers requires
  a Socket.IO message queue (Redis) so websocket sessions are shared; otherwise
  real-time bidding breaks across workers.
- Cookies are set with `secure=True` whenever `DEBUG` is false, which is required
  because Render serves over HTTPS.
- Render provides `$PORT` at runtime; do not hardcode a port.
