"""Servidor web WSGI, sem dependências externas."""
import json
from pathlib import Path
from wsgiref.simple_server import make_server

from logic import action

PUBLIC = Path(__file__).resolve().parent / "public"
ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
    "/script.js": ("script.js", "text/javascript; charset=utf-8"),
}


def respond(start_response, status, body, content_type):
    start_response(status, [
        ("Content-Type", content_type),
        ("Content-Length", str(len(body))),
        ("Cache-Control", "no-store"),
        ("X-Content-Type-Options", "nosniff"),
    ])
    return [body]


def json_response(start_response, status, payload):
    return respond(start_response, status, json.dumps(payload, ensure_ascii=False).encode(),
                   "application/json; charset=utf-8")


def app(environ, start_response):
    path, method = environ["PATH_INFO"], environ["REQUEST_METHOD"]
    if path in ASSETS and method == "GET":
        filename, content_type = ASSETS[path]
        return respond(start_response, "200 OK", (PUBLIC / filename).read_bytes(), content_type)
    if path == "/api/action":
        if method != "POST":
            return json_response(start_response, "405 Method Not Allowed", {"error": "Use POST."})
        try:
            size = int(environ.get("CONTENT_LENGTH") or 0)
            if not 0 < size <= 4096:
                raise ValueError("Requisição inválida.")
            data = json.loads(environ["wsgi.input"].read(size))
            if not isinstance(data, dict):
                raise ValueError("Requisição inválida.")
            return json_response(start_response, "200 OK", action(data))
        except (ValueError, UnicodeError) as exc:
            return json_response(start_response, "400 Bad Request", {"error": str(exc)})
    return json_response(start_response, "404 Not Found", {"error": "Página não encontrada."})


if __name__ == "__main__":
    import os
    port = int(os.environ.get("PORT", "8000"))
    with make_server("127.0.0.1", port, app) as server:
        print(f"Abra http://localhost:{port}")
        server.serve_forever()
