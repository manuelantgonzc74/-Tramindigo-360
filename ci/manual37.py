import hashlib, json, os, subprocess
from pathlib import Path
repo='repos/manuelantgonzc74/-Tramindigo-360/releases'
release=repo+'/483033653'
def gh(*args):
 return subprocess.check_output(['gh',*args],text=True)
def assets():
 r=json.loads(gh('api',release))
 assert r['tag_name']=='v3.7.0' and not r['draft']
 return {v['name']:v for v in r['assets']}
def rename(i,name):
 return json.loads(gh('api','-X','PATCH',repo+'/assets/'+str(i),'-f','name='+name))
def digest(f):
 with f.open('rb') as data:return 'sha256:'+hashlib.file_digest(data,'sha256').hexdigest()
os.chdir('out')
old=assets()
checks={p.name:digest(p) for p in Path('.').iterdir()}
assert set(old)==set(checks) and len(checks)==6
names=sorted(n for n in checks if n.startswith('Tramindigo'))+['SHA256SUMS.txt']
assert old['Manual-Tramindigo-3.7.0.pdf']['digest']==checks['Manual-Tramindigo-3.7.0.pdf']
stage='manual37-'
backup='anterior37-'
changed=[]
staged={}
try:
 for n in names:
  Path(n).rename(stage+n)
  gh('release','upload','v3.7.0',stage+n)
  v=assets()[stage+n]
  staged[n]=v['id']
  assert v['digest']==checks[n]
  print('Verificado',n,flush=True)
 for n in names:
  rename(old[n]['id'],backup+n)
  changed.append(n)
  assert rename(staged[n],n)['digest']==checks[n]
 current=assets()
 assert all(current[n]['digest']==h for n,h in checks.items())
except Exception:
 for n in reversed(changed):
  if assets().get(n,{}).get('id')==staged[n]:rename(staged[n],stage+n)
  rename(old[n]['id'],n)
 for n,i in staged.items():
  if assets().get(stage+n,{}).get('id')==i:gh('api','-X','DELETE',repo+'/assets/'+str(i))
 raise
for n in names:
 assert current[backup+n]['id']==old[n]['id']
 gh('api','-X','DELETE',repo+'/assets/'+str(old[n]['id']))
print(checks)
