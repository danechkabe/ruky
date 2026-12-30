"""Роздає сторінку «Руки» й папку «Маски» лише на цьому Mac (127.0.0.1). Гасне сам, коли OBS закрито.
python3 server.py [порт] [--zavzhdy]"""
import hashlib,http.server,json,os,re,subprocess,sys,threading,time,unicodedata,urllib.parse
KOR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PAPKA=os.path.join(KOR,'Маски'); KESH=os.path.expanduser('~/Library/Caches/ruky-masky')
PORT=int(next((a for a in sys.argv[1:] if a.isdigit()),8127)); VYDY=('.png','.jpg','.jpeg','.webp','.heic','.heif','.tif','.tiff'); DOZV={f'127.0.0.1:{PORT}',f'localhost:{PORT}'}
VIDDAVATY=re.compile(r'^(index\.html|pult\.html|[a-z0-9]+\.(js|css)|mp/[\w.]+|fonts/[\w.-]+|holova/holova\.bin)$'); hotovi={}; zamok=threading.Lock()
def ryadky():
    G={}; ne=set(open(NE_MASKY).read().split()) if os.path.exists(NE_MASKY) else set()
    for n in sorted(os.listdir(PAPKA)):
        p=os.path.join(PAPKA,n); b,e=os.path.splitext(unicodedata.normalize('NFC',n))
        if n.startswith('.') or e.lower() not in VYDY: continue
        s=os.stat(p)
        if time.time()-s.st_mtime<1.5 or not s.st_size: continue          # ще копіюється
        h=hashlib.sha1(f'{n}|{s.st_mtime_ns}|{s.st_size}'.encode()).hexdigest()[:16]; c=os.path.join(KESH,h+'.png')
        if ne and hashlib.sha1(open(p,'rb').read()).hexdigest() in ne: continue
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
# фото справжніх людей масками не робимо (підміна обличчя): sha1 вмісту таких файлів, по одному в рядку
NE_MASKY=os.path.join(KOR,'dzvinok','ne_masky.txt')
STAN=dict(t=0,d={}); CMD=dict(n=0,i=0)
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
        if s.path=='/stan': return s.json(dict(STAN['d'],zhyvyi=time.time()-STAN['t']<3))
        if s.path.split('?')[0]!='/masky.json': return super().do_GET()
        try: s.json(ryadky())
        except OSError: s.json([])
    def json(s,o):
        d=json.dumps(o,ensure_ascii=False).encode(); s.send_response(200); s.send_header('Content-Type','application/json; charset=utf-8'); s.send_header('Content-Length',str(len(d))); s.end_headers(); s.wfile.write(d)
    def do_POST(s):   # пульт → /vybir {i}; сторінка з камерою → /zvit {i,zaraz,spysok}, у відповідь отримує вибір
        n=int(s.headers.get('Content-Length') or 0)
        if s.headers.get('Host') not in DOZV or s.headers.get('X-Ruky')!='1' or n>(40e6 if s.path=='/dodaty' else 60000): return s.send_error(403)
        if s.path=='/papka': subprocess.run(['/usr/bin/open',PAPKA]); return s.json({})
        if s.path=='/dodaty':   # фото з пульта → папка «Маски»; наявний файл не перезаписуємо
            b,e=os.path.splitext(os.path.basename(urllib.parse.unquote(s.headers.get('X-Nazva','')).replace('\\','/'))); b=re.sub(r'[/:\x00-\x1f]','',b).strip(' .')[:60] or 'маска'; d=s.rfile.read(n)
            if e.lower() not in VYDY or not d: return s.json(dict(ok=False,chomu='Такий файл не підходить. Потрібен PNG, JPG, HEIC або WEBP.'))
            if os.path.exists(NE_MASKY) and hashlib.sha1(d).hexdigest() in open(NE_MASKY).read().split(): return s.json(dict(ok=False,chomu='Фото справжніх людей масками не робимо.'))
            p=os.path.join(PAPKA,b+e.lower()); k=2
            while os.path.exists(p): p=os.path.join(PAPKA,f'{b} ({k}){e.lower()}'); k+=1
            open(p,'wb').write(d); return s.json(dict(ok=True))
        try: o=json.loads(s.rfile.read(n))
        except ValueError: return s.send_error(400)
        if s.path=='/vybir' and isinstance(o.get('i'),int): CMD.update(n=CMD['n']+1,i=o['i']); return s.json({})
        if s.path=='/zvit': STAN.update(t=time.time(),d=o); return s.json(CMD)
        s.send_error(404)
def storozh():
    nema=0
    while nema<4: time.sleep(15); nema=0 if subprocess.run(['/usr/bin/pgrep','-x','OBS'],capture_output=True).returncode==0 else nema+1
    os._exit(0)
os.makedirs(KESH,exist_ok=True); os.makedirs(PAPKA,exist_ok=True)
if '--zavzhdy' not in sys.argv: threading.Thread(target=storozh,daemon=True).start()
http.server.ThreadingHTTPServer(('127.0.0.1',PORT),V).serve_forever()
