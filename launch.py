#!/usr/bin/env python3
"""Start the prebuilt Rebuild app on this machine, without npm or deployment."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse, shutil, threading, webbrowser
parser=argparse.ArgumentParser()
parser.add_argument('--no-browser', action='store_true')
args=parser.parse_args()
root=Path(__file__).resolve().parent
dist=root/'dist'
if not (dist/'index.html').is_file():
    raise SystemExit('Production build missing. Run npm ci && npm run build first.')
# The ZIP stores exercise files once. Materialize the built asset folder on first run.
if not (dist/'exercises').exists():
    shutil.copytree(root/'public'/'exercises',dist/'exercises')
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw): super().__init__(*a,directory=str(dist),**kw)
try:
    server=ThreadingHTTPServer(('127.0.0.1',4173),Handler)
except OSError as e:
    raise SystemExit(f'Unable to use port 4173: {e}. Stop the previous Rebuild server first.')
url='http://127.0.0.1:4173/'
print('Rebuild running locally at '+url+' (Ctrl+C to stop)',flush=True)
if not args.no_browser: threading.Timer(0.3,lambda:webbrowser.open(url)).start()
try: server.serve_forever()
except KeyboardInterrupt: pass
finally: server.server_close()
