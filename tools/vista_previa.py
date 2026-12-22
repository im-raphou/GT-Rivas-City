"""Private development preview: rebuild on edits; CSS updates without game reset."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import sys
import tempfile
import threading
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import build_html as build

RELOAD = r"""<script>
(()=>{let [full,css]=__REVISION__;
 async function watch(){
  try{
   const status=await fetch('/_rivas/revision',{cache:'no-store'}).then(r=>r.json());
   if(full!==status.full){location.reload();return;}
   if(css!==status.css){
    css=status.css;
    for(const style of document.querySelectorAll('link[rel=stylesheet]')){
     const url=new URL(style.href,location.href);
     if(url.origin!==location.origin)continue;
     url.searchParams.set('devCss',css);
     const refresh=style.cloneNode();refresh.href=url;
     refresh.addEventListener('load',()=>style.remove(),{once:true});
     refresh.addEventListener('error',()=>refresh.remove(),{once:true});
     style.after(refresh);
    }
   }
  }catch(e){/* Retain the current game while builds are unavailable. */}
  setTimeout(watch,650);
 }
 setTimeout(watch,650);
})();</script>"""


def inputs(root):
    paths = [root / 'build_html.py']
    for group in ('src', 'data', 'assets', 'vendor'):
        paths.extend(p for p in (root / group).rglob('*') if p.is_file())
    return {p.relative_to(root).as_posix():(p.stat().st_mtime_ns,p.stat().st_size) for p in paths}


def atomic(path, content):
    tmp=path.with_suffix(path.suffix+'.staged')
    tmp.write_text(content,encoding='utf-8')
    tmp.replace(path)


class Preview:
    def __init__(self, base):
        self.base=base
        self.site=base/'build-0'
        build.build_site(self.site)
        self.lock=threading.Lock()
        self.status={'full':0,'css':0,'error':None}
        self.signatures=inputs(ROOT)
        self.finished=threading.Event()

    def snapshot(self):
        with self.lock:
            return self.site, dict(self.status)

    def update(self, signatures):
        changes={p for p in self.signatures.keys() | signatures.keys()
                 if signatures.get(p)!=self.signatures.get(p)}
        if not changes:
            return
        site,status=self.snapshot()
        started=time.perf_counter()
        if all(p.startswith('src/styles/') for p in changes):
            kind='styles'
            css=build.ordered('src/styles')
            mobile=build.read('src/styles/movil.css')
            atomic(site/'assets/juego.css',css)
            atomic(site/'assets/movil.css',mobile)
            with self.lock:
                self.status={**status,'css':status['css']+1,'error':None}
        elif all(p.startswith('src/') and not p.startswith('src/app/pagina.html') for p in changes):
            kind='game'
            game=build.compile_web_game()
            atomic(site/'assets/juego.js',game)
            with self.lock:
                self.status={**status,'full':status['full']+1,'error':None}
        else:
            kind='site'
            next_site=self.base/f"site-{status['full']+1}"
            try:
                build.build_site(next_site)
            except Exception:
                shutil.rmtree(next_site,ignore_errors=True)
                raise
            with self.lock:
                self.site=next_site
                self.status={**status,'full':status['full']+1,'error':None}
            # Keeping the previous revision avoids invalidating requests already in flight.
            obsolete=sorted((p for p in self.base.glob('site-*') if p.is_dir()),key=lambda p:int(p.name.split('-')[1]))
            for old in obsolete[:-2]:
                shutil.rmtree(old,ignore_errors=True)
        self.signatures=signatures
        print(f'{kind}: {(time.perf_counter()-started)*1000:.0f} ms',flush=True)

    def watch(self):
        previous_error=None
        while not self.finished.wait(.24):
            try:
                self.update(inputs(ROOT))
                previous_error=None
            except Exception as e:
                detail=str(e)
                if detail!=previous_error:
                    print(f'Vista previa anterior conservada: {detail}',file=sys.stderr,flush=True)
                previous_error=detail
                with self.lock:
                    self.status['error']=detail


def handler(preview):
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def end_headers(self):
            self.send_header('Cache-Control','no-store')
            super().end_headers()

        def value(self, doc, ctype):
            self.send_response(200)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length',str(len(doc)))
            self.end_headers()
            if self.command!='HEAD':
                self.wfile.write(doc)

        def do_GET(self):
            self.respond()

        def do_HEAD(self):
            self.respond()

        def respond(self):
            site,revision=preview.snapshot()
            url=urlsplit(self.path).path
            if url=='/_rivas/revision':
                self.value(json.dumps(revision).encode(),'application/json; charset=utf-8')
                return
            if url in ('/','/index.html','/movil.html'):
                p=site/('movil.html' if url=='/movil.html' else 'index.html')
                code=RELOAD.replace('__REVISION__',json.dumps([revision['full'],revision['css']]))
                self.value(p.read_text(encoding='utf-8').replace('</html>',code+'</html>').encode(),'text/html; charset=utf-8')
                return
            self.directory=str(site)
            super().do_HEAD() if self.command=='HEAD' else super().do_GET()

    return Handler


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--puerto',type=int,default=8090,help='0 elige un puerto libre')
    args=parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='rivas-preview-') as name:
        preview=Preview(Path(name))
        with ThreadingHTTPServer(('127.0.0.1',args.puerto),handler(preview)) as server:
            server.daemon_threads=True
            thread=threading.Thread(target=preview.watch,daemon=True)
            thread.start()
            print(f'http://127.0.0.1:{server.server_port}/',flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
            finally:
                preview.finished.set()
                thread.join()


if __name__=='__main__':
    main()
