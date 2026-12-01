from flask_socketio import SocketIO
from flask import Flask

socket_io = SocketIO()


def init_socket(app: Flask) -> SocketIO:
    socket_io.init_app(app, async_mode=app.config.get("SOCKETIO_ASYNC_MODE"))
    return socket_io
