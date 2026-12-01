# Deploying Lanciare on Render

The app is a Flask + Flask-SocketIO server. It runs under gunicorn with the
eventlet worker and binds to the port Render provides via `$PORT`.

> **Port and worker are handled automatically.** `gunicorn.conf.py` sets a
> threaded worker (`gthread`) and binds to `$PORT`. gunicorn loads that file even
> when the start command is just `gunicorn app:app`, so the Render default works
> too. **Do NOT set a `PORT` environment variable** — let Render inject its own.

> **Real-time transport.** Socket.IO runs in `threading` async mode, which uses
> HTTP long-polling (works everywhere, no monkey-patching). This avoids the
> eventlet/gunicorn lock issues. If you later want native WebSockets, switch to a
> gevent-websocket worker and set `SOCKETIO_ASYNC_MODE=gevent`.

> Python is pinned to 3.12 via `.python-version` and `runtime.txt`. Keep those.

## Option A — Native Python Blueprint (recommended, uses `render.yaml`)

1. Push this repo to GitHub.
2. In Render, create a new **Blueprint** and point it at the repo. It reads
   `render.yaml` (Python 3.12.8, build + start command).
3. Fill in every env var marked `sync: false` (see the list below).
4. Deploy.

## Option B — Manual Web Service

1. Create a new **Web Service**, language = Python.
2. Build command: `pip install -r requirements.txt`
3. Start command: `gunicorn app:app` (reads `gunicorn.conf.py`).
4. Set the env vars below. **Remove any `PORT` variable** you may have added.

## Option C — Docker (uses `dockerfile`)

Create a Docker web service. The container's `CMD` is `gunicorn app:app`, which
loads `gunicorn.conf.py` for the eventlet worker and `$PORT` bind.

## Caching (Redis is optional)

Caching defaults to `SimpleCache` (in-process memory), so **no Redis is
required**. The app boots and runs fine without it.

- To use Redis instead: set `CACHE_TYPE=RedisCache` and `CACHE_REDIS_URL` to a
  Redis instance URL. If `CACHE_REDIS_URL` is set and `CACHE_TYPE` is empty, the
  app uses Redis automatically.
- `SimpleCache` is per-process and not shared across workers, which is fine here
  because the app runs a single worker.

## Required environment variables

Set these in the Render dashboard (Environment tab):

| Variable | Notes |
| --- | --- |
| `SECRET_KEY` | Flask session key. Keep it stable across restarts. |
| `FERNET_KEY` | Encrypts the `user_id` cookie. **Must stay constant**, or users are logged out on every deploy. A valid key is a 32-byte urlsafe-base64 string. |
| `SOCKETIO_ASYNC_MODE` | `eventlet` |
| `DEBUG` | `False` in production. |
| `SQLALCHEMY_DATABASE_URI` | Postgres URL (use Render's managed Postgres, Internal URL). |
| `CACHE_TYPE` | Optional. Defaults to `SimpleCache` (no Redis). |
| `CACHE_REDIS_URL` | Optional. Only if you want Redis caching. |
| `CACHE_DEFAULT_TIMEOUT` | Optional, defaults to `300`. |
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

- The service runs a **single** worker. Scaling to more workers requires a
  Socket.IO message queue (Redis) so websocket sessions are shared; otherwise
  real-time bidding breaks across workers.
- Cookies are set with `secure=True` whenever `DEBUG` is false, which is required
  because Render serves over HTTPS.
