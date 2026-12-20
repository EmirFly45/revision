import sys,json,os,hashlib,subprocess,re,numpy as np
from concurrent.futures import ThreadPoolExecutor
os.chdir(sys.argv[1]); out=sys.argv[2]; os.makedirs(out,exist_ok=True); os.makedirs('mp3',exist_ok=True)
name=lambda s:'seg/'+hashlib.sha1((s[0]+s[1]).encode()).hexdigest()[:16]+'.npy'
T=json.load(open('segments.json',encoding='utf8'))
def enc(x):
    parts=[]
    for i,s in enumerate(x['seg']):
        if i: parts.append(np.zeros(3600,dtype=np.float32))
        parts.append(np.load(name(s)))
    a=np.concatenate([np.zeros(960,dtype=np.float32)]+parts+[np.zeros(1800,dtype=np.float32)])
    f='mp3/'+hashlib.sha1(json.dumps(x['seg']).encode()).hexdigest()[:16]+'.mp3'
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
