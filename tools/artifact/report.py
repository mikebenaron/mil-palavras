import json,glob,sys
A={};V=set();S=0;E=set();n=0
for f in glob.glob('cr/*.json'):
    d=json.load(open(f));V|=set(d['views']);S+=d['steps'];E|=set(d['errs']);n+=1
    for k,v in d['found'].items():
        a=A.setdefault(k,dict(v,n=0,tags=set(),shots=[]));a['n']+=v['n'];a['tags'].add(d['tag'].split('_')[1]+d['tag'].split('_')[2]);
        if v.get('shot'):a['shots'].append((v['shot'],v['box']))
print('runs',n,'steps',S,'views',len(V),'errors',E)
G=len(sys.argv)>1
for k,v in sorted(A.items()):
    if 'GHOST' in k and not G: continue
    print(k[:95],'|',v['v'],'|',v['t'][:34],'|',v['w'][-46:],'|',v['n'],','.join(sorted(v['tags'])))
json.dump({k:dict(v,tags=list(v['tags'])) for k,v in A.items()},open('cr_all.jsn','w'))
