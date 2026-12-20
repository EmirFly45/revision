import sys,json,os,hashlib,subprocess,numpy as np
from multiprocessing import Process
os.chdir(sys.argv[1]); os.makedirs('seg',exist_ok=True)
V={'en':('bf_emma','en-gb',0.9),'fr':('ff_siwis','fr-fr',0.92)}
segs=sorted({tuple(s) for x in json.load(open('segments.json',encoding='utf8')) for s in x['seg']})
name=lambda s:'seg/'+hashlib.sha1((s[0]+s[1]).encode()).hexdigest()[:16]+'.npy'
def work(k,n):
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    o=rt.SessionOptions(); o.intra_op_num_threads=2; o.inter_op_num_threads=1
    kk=Kokoro.from_session(rt.InferenceSession('kokoro.onnx',o,providers=['CPUExecutionProvider']),'voices.bin')
    for i,s in enumerate(segs[k::n]):
        if os.path.exists(name(s)): continue
        v,l,sp=V[s[0]]
        a,r=kk.create(s[1],voice=v,speed=sp,lang=l); assert r==24000
        a=np.asarray(a,dtype=np.float32).squeeze()
        on=np.where(np.abs(a)>0.01)[0]
        if len(on): a=a[max(0,on[0]-900):on[-1]+2400]
        act=a[np.abs(a)>0.02]; rms=float(np.sqrt(np.mean(act**2))) if len(act) else 0.1
        a=a*min(0.14/max(rms,1e-3),0.95/max(1e-3,float(np.abs(a).max())))
        np.save(name(s)+'.tmp.npy',a); os.replace(name(s)+'.tmp.npy',name(s))
        if i%50==0: print(k,i,flush=True)
if __name__=='__main__':
    P=[Process(target=work,args=(k,4)) for k in range(4)]; [p.start() for p in P]; [p.join() for p in P]
    miss=[s for s in segs if not os.path.exists(name(s))]; print('segments',len(segs),'manquants',len(miss),miss[:5]); sys.exit(bool(miss))
