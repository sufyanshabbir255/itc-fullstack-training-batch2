# DEMO DASHBOARD: runs the existing services and shows their output on one web page.
# It does not change any Kafka code: it just starts the same scripts you run by hand.
import json
import os
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SERVICES = ["payment_service.py", "notification_service.py", "dead_letter_viewer.py"]
logs = {"order_service.py": []}  # script name -> list of output lines
processes = []  # the running scripts, so the Stop button can end them
ENV = {**os.environ, "PYTHONUNBUFFERED": "1", "PYTHONIOENCODING": "utf-8"}


def run(script):
    """Start a script and copy every line it prints into logs[script]."""
    process = subprocess.Popen([sys.executable, script], stdout=subprocess.PIPE,
                               stderr=subprocess.STDOUT, encoding="utf-8", env=ENV)
    processes.append(process)
    for line in process.stdout:
        logs[script].append(line.rstrip())


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/logs":
            self.reply(json.dumps(logs), "application/json")
        else:
            with open("dashboard.html", encoding="utf-8") as f:
                self.reply(f.read(), "text/html")

    def do_POST(self):
        if self.path == "/stop":  # the "Stop everything" button
            self.reply("{}", "application/json")
            for process in processes:
                process.terminate()
            print("Stopped from the web page")
            os._exit(0)  # end the dashboard too
        else:  # the "Place orders" button
            threading.Thread(target=run, args=("order_service.py",), daemon=True).start()
            self.reply("{}", "application/json")

    def reply(self, text, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type + "; charset=utf-8")
        self.end_headers()
        self.wfile.write(text.encode("utf-8"))

    def log_message(self, *args):  # keep the terminal quiet
        pass


for script in SERVICES:
    logs[script] = []
    threading.Thread(target=run, args=(script,), daemon=True).start()

server = ThreadingHTTPServer(("localhost", 8000), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

print("Dashboard running: open http://localhost:8000  (Ctrl+C to stop everything)")
try:
    while True:
        time.sleep(1)  # the main program just waits; Ctrl+C works here, even on Windows
except KeyboardInterrupt:
    print("Stopping...")  # Ctrl+C also reaches the services, so they close cleanly
