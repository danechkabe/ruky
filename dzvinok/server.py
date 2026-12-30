"""Роздає сторінку «Руки» й папку «Маски» лише на цьому Mac (127.0.0.1). Гасне сам, коли OBS закрито.
python3 server.py [порт] [--zavzhdy]"""
import hashlib,http.server,json,os,re,subprocess,sys,threading,time,unicodedata,urllib.parse
KOR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PAPKA=os.path.join(KOR,'Маски'); KESH=os.path.expanduser('~/Library/Caches/ruky-masky')
PORT=int(next((a for a in sys.argv[1:] if a.isdigit()),8127)); VYDY=('.png','.jpg','.jpeg','.webp','.heic','.heif','.tif','.tiff'); DOZV={f'127.0.0.1:{PORT}',f'localhost:{PORT}'}
VIDDAVATY=re.compile(r'^(index\.html|[a-z0-9]+\.(js|css)|mp/[\w.]+|fonts/[\w.-]+|holova/holova\.bin)$'); hotovi={}; zamok=threading.Lock()
def ryadky():
    G={}
    for n in sorted(os.listdir(PAPKA)):
        p=os.path.join(PAPKA,n); b,e=os.path.splitext(unicodedata.normalize('NFC',n))
        if n.startswith('.') or e.lower() not in VYDY: continue
        s=os.stat(p)
        if time.time()-s.st_mtime<1.5 or not s.st_size: continue          # ще копіюється
        h=hashlib.sha1(f'{n}|{s.st_mtime_ns}|{s.st_size}'.encode()).hexdigest()[:16]; c=os.path.join(KESH,h+'.png')
        with zamok:
            if h not in hotovi:
                if not os.path.exists(c):
                    q=os.path.join(KESH,h+'.t.png'); r=subprocess.run(['/usr/bin/sips','-s','format','png','-Z','1024',p,'--out',q],capture_output=True)
                    if r.returncode==0 and os.path.exists(q): os.replace(q,c)
                hotovi[h]=os.path.exists(c)
        if not hotovi[h]: continue
        slova=re.split(r'[\s_]+',b.strip()); rot=False; roz=100
        while len(slova)>1:
            if slova[-1].lower() in ('рот','rot'): rot=True
            elif re.fullmatch(r'\d{2,3}%?',slova[-1]): roz=max(30,min(300,int(slova[-1].strip('%'))))
            else: break
            slova.pop()
        k=' '.join(slova); g=G.setdefault(k.lower(),dict(nazva=k.upper()[:18])); g['rot' if rot else 'url']=f'/maska/{h}.png'
        if not rot or 'rozmir' not in g: g['rozmir']=roz
    o=[]
    for g in G.values():
        if 'url' not in g: g['url']=g.pop('rot')
        g['id']=g['url']+g.get('rot','')+str(g['rozmir']); o.append(g)
    return o
class V(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.woff2':'font/woff2'}
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-cache'); super().end_headers()
    def translate_path(s,p):
        u=urllib.parse.unquote(p.split('?')[0].split('#')[0]).lstrip('/') or 'index.html'
        m=re.fullmatch(r'maska/([0-9a-f]{16}\.png)',u)
        return os.path.join(KESH,m[1]) if m else os.path.join(KOR,u) if VIDDAVATY.match(u) else os.path.join(KOR,'nema')
    def do_GET(s):
        if s.headers.get('Host') not in DOZV: return s.send_error(403)
        if s.path.split('?')[0]!='/masky.json': return super().do_GET()
        try: d=json.dumps(ryadky(),ensure_ascii=False).encode()
        except OSError: d=b'[]'
        s.send_response(200); s.send_header('Content-Type','application/json; charset=utf-8'); s.send_header('Content-Length',str(len(d))); s.end_headers(); s.wfile.write(d)
def storozh():
    nema=0
    while nema<4: time.sleep(15); nema=0 if subprocess.run(['/usr/bin/pgrep','-x','OBS'],capture_output=True).returncode==0 else nema+1
    os._exit(0)
os.makedirs(KESH,exist_ok=True); os.makedirs(PAPKA,exist_ok=True)
if '--zavzhdy' not in sys.argv: threading.Thread(target=storozh,daemon=True).start()
http.server.ThreadingHTTPServer(('127.0.0.1',PORT),V).serve_forever()
