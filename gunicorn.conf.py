import eventlet

eventlet.monkey_patch()

import os

bind = "0.0.0.0:" + os.getenv("PORT", "10000")
workers = 1
worker_class = "eventlet"
