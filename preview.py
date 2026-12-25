#!/usr/bin/env python3
# coding: utf-8
"""Serve the built Yandex Market monochrome 5-screen skeleton with SPA fallback."""
import argparse
import functools
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


class SiteHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".json": "application/json",
        ".mp4": "video/mp4",
        ".webm": "video/webm",
        ".svg": "image/svg+xml",
    }

    def send_head(self):
        path = urlsplit(self.path).path
        resolved = Path(self.translate_path(self.path))
        if not resolved.exists() and not Path(path).suffix and not path.startswith("/api/"):
            self.path = "/index.html"
        return super().send_head()


def main():
    parser = argparse.ArgumentParser(description="Preview the Yandex Market monochrome 5-screen homepage skeleton.")
    parser.add_argument("--port", type=int, default=0, help="Local port; 0 selects a free port.")
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    base = Path(__file__).resolve().parent
    root = base / "dist" / "client"
    if not (root / "index.html").is_file():
        root = base / "web"
    if not (root / "index.html").is_file():
        raise SystemExit("Missing dist/client/index.html. Run `npm run build` first.")
    handler = functools.partial(SiteHandler, directory=str(root))
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    url = f"http://127.0.0.1:{server.server_port}/"
    print(f"Preview: {url}", flush=True)
    print("Press Control+C to stop.", flush=True)
    if not args.no_browser:
        opener = threading.Timer(0.3, webbrowser.open, args=(url,))
        opener.daemon = True
        opener.start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
