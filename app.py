import eventlet

eventlet.monkey_patch()

from myapp import create_app

app, socketIo = create_app()

if __name__ == "__main__":
    socketIo.run(
        app,
        host=app.config["HOST"],
        port=app.config["PORT"],
        debug=app.config["DEBUG"],
    )
