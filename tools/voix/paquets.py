import sys,json,os,hashlib,subprocess,re,numpy as np
from concurrent.futures import ThreadPoolExecutor
os.chdir(sys.argv[1]); out=sys.argv[2]; os.makedirs(out,exist_ok=True); os.makedirs('mp3',exist_ok=True)
name=lambda s:'seg/'+hashlib.sha1((s[0]+s[1]).encode()).hexdigest()[:16]+'.npy'
T=json.load(open('segments.json',encoding='utf8'))
def purr(sec,seed):
    # Ronronnement : de petits coups graves et soufflés (environ 26 par seconde), en deux temps comme une respiration.
    sr=24000; r=np.random.default_rng(seed); n=int(sec*sr); t=np.arange(n)/sr
    out=np.zeros(n+sr//10,dtype=np.float64)
    burst_len=int(0.03*sr); bt=np.arange(burst_len)/sr
    pos=0.0; i=0
    while pos<sec:
        ph=(pos%1.6)/1.6; exhale=ph<0.58                     # 0,9 s d'expiration, 0,7 s d'inspiration
        amp=(1.0 if exhale else 0.6)*(0.85+0.3*r.random())
        b=r.standard_normal(burst_len)*np.exp(-bt/0.009)          # petit souffle qui s'éteint vite
        s=int(pos*sr); out[s:s+burst_len]+=amp*b
        pos+=1/((27 if exhale else 23)+r.normal(0,1.2)); i+=1
    out=out[:n]
    for w in (18,18,12): out=np.convolve(out,np.ones(w)/w,'same')   # passe-bas : on garde le grave
    out+=0.04*np.convolve(r.standard_normal(n),np.ones(40)/40,'same')
    env=np.minimum(1,np.minimum(t/0.15,(sec-t)/0.3)).clip(0,1)
    out*=env; out=out/max(1e-9,np.abs(out).max())*0.42
    return out.astype(np.float32)
def enc(x):
    parts=[]
    cat=x['pack']=='chat'
    for i,s in enumerate(x['seg']):
        if i: parts.append(np.zeros(3600,dtype=np.float32))
        parts.append(np.load(name(s)))
    a=np.concatenate([np.zeros(960,dtype=np.float32)]+parts+[np.zeros(1800,dtype=np.float32)])
    if cat:  # Calinette ronronne avant de parler, puis doucement sous les premiers mots
        long=bool(re.search(r'ronron|rrrr|câlin|miaou',x['text'],re.I)); pre=purr(1.1 if long else 0.6,len(x['text']))
        k=int(len(pre)*0.45); a=np.concatenate([pre[:-k],a]); a[len(pre)-k:len(pre)]+=pre[-k:]*0.6
        a=a/max(1.0,float(np.abs(a).max())/0.97)
    f='mp3/'+hashlib.sha1((json.dumps(x['seg'])+('|ronron3' if cat else '')).encode()).hexdigest()[:16]+'.mp3'
    if not os.path.exists(f): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','24000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','32k','-write_xing','0','-id3v2_version','0',f],input=a.astype('<f4').tobytes(),check=True)
    return x,open(f,'rb').read(),len(a)/24000
with ThreadPoolExecutor(6) as ex: R=list(ex.map(enc,T))
packs={}; order=[]
for x,b,d in R:
    if x['pack'] not in packs: packs[x['pack']]=[]; order.append(x['pack'])
    packs[x['pack']].append((x['key'],b))
for f in os.listdir(out): os.remove(os.path.join(out,f))
idx={'packs':[],'clips':{}}
for n,p in enumerate(order):
    data=b''; 
    for k,b in packs[p]: idx['clips'][k]=[n,len(data),len(b)]; data+=b
    f=p+'-'+hashlib.sha256(data).hexdigest()[:8]+'.bin'; idx['packs'].append(f); open(os.path.join(out,f),'wb').write(data)
json.dump(idx,open(os.path.join(out,'index.json'),'w'),separators=(',',':'))
print(len(R),'textes',len(order),'paquets',round(sum(d for *_,d in R)/60,1),'min',round(sum(len(b) for _,b,_ in R)/1e6,1),'Mo')
