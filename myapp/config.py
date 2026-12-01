from dotenv import load_dotenv
from secrets import token_hex
from cryptography.fernet import Fernet
from os import getenv

load_dotenv()


class Config:
    URL_API = getenv("URL_API")
    SANDBOX_URL_API = getenv("SANDBOX_URL_API")

    API_TOKEN = "$" + getenv("API_TOKEN", "")
    SANDBOX_API_TOKEN = "$" + getenv("SANDBOX_API_TOKEN", "")

    ASAAS_WALLET_ID = getenv("ASAAS_WALLET_ID")

    INTERNAL_TOKEN_API = getenv("INTERNAL_TOKEN_API")

    CORPORATION_EMAIL = getenv("CORPORATION_EMAIL")
    CORPORATION_PASSWORD = getenv("CORPORATION_PASSWORD")
    GOOGLE_CLIENT_ID = getenv("GOOGLE_CLIENT_ID")
    GOOGLE_SECRECT = getenv("GOOGLE_SECRECT")
    GOOGLE_PROJECT_ID = getenv("GOOGLE_PROJECT_ID")
    GOOGLE_REDIRECT_URIS = getenv("GOOGLE_REDIRECT_URIS")
    REDIRECT_URI = getenv("REDIRECT_URI")

    SOCKETIO_ASYNC_MODE = getenv("SOCKETIO_ASYNC_MODE", "threading")

    SQLALCHEMY_DATABASE_URI = getenv("SQLALCHEMY_DATABASE_URI")
    CLOUDINARY_CLOUD_NAME = getenv("CLOUDINARY_CLOUD_NAME")
    CLOUDINARY_API_KEY = getenv("CLOUDINARY_API_KEY")
    CLOUDINARY_API_SECRET = getenv("CLOUDINARY_API_SECRET")

    SECRET_KEY = getenv("SECRET_KEY", token_hex(32))
    FERNET_KEY = getenv("FERNET_KEY", Fernet.generate_key())

    FLASK_ENV = getenv("FLASK_ENV")
    HOST = getenv("HOST", "0.0.0.0")
    PORT = int(getenv("PORT", "5000"))
    DEBUG = getenv("DEBUG", "False").lower() == "true"

    CACHE_REDIS_URL = getenv("CACHE_REDIS_URL")
    CACHE_TYPE = getenv("CACHE_TYPE") or ("RedisCache" if CACHE_REDIS_URL else "SimpleCache")
    CACHE_DEFAULT_TIMEOUT = int(getenv("CACHE_DEFAULT_TIMEOUT", "300"))

    SQLALCHEMY_TRACK_MODIFICATIONS = False
