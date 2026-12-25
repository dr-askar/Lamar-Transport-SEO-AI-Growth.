"""Serve the checked-in V4 preview without build tools or internet."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser

site = Path(__file__).resolve().parent / "site"
if not (site / "index.html").is_file():
    raise SystemExit("Bitte das komplette ZIP vor dem Start entpacken.")
handler = partial(SimpleHTTPRequestHandler, directory=str(site))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    url = f"http://127.0.0.1:{server.server_port}/"
    print("Lamar V4", url, "(Ctrl+C zum Beenden)", flush=True)
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
