"""Run from this folder with Python 3 to preview the Vercel routes."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
import json

routes = {r['source']: r['destination'] for r in json.loads(Path('vercel.json').read_text())['rewrites']}

class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        path = urlsplit(self.path).path.rstrip('/')
        self.path = routes.get(path, self.path)
        return super().send_head()

if __name__ == '__main__':
    print('Portfolio at http://127.0.0.1:8080', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8080), Handler).serve_forever()
