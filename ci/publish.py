# Publicador de paquetes para la ruta anterior de distribución. Comprueba los artefactos antes de
# subirlos.
# La versión 4.2.0 prepara su borrador en el flujo de GitHub Actions.
"""Publish only verified packages. Never replace existing assets."""
import hashlib, json, os, pathlib, subprocess, tempfile
def gh(*args):
    return subprocess.check_output(['gh',*args],text=True)
repo=os.environ['GH_REPO']
tag=os.environ['TAG']
if tag!='v3.6.0' or gh('api','repos/'+repo,'--jq','.id').strip()!='1497259776':
    raise SystemExit('Destino incorrecto')
def digest(p):
    return 'sha256:'+hashlib.sha256(p.read_bytes()).hexdigest()
def assets(t):
    data=json.loads(gh('release','view',t,'--json','assets,isDraft'))
    if data['isDraft']: raise SystemExit('Release en borrador')
    return {a['name']:a for a in data['assets']}
root=pathlib.Path('packages')
jobs={}
for suffix in ['Windows.zip','macOS-arm64.zip','macOS-x64.zip','.deb']:
    files=list(root.glob('*'+suffix))
    if len(files)!=1 or files[0].stat().st_size<1000000: raise SystemExit('Falta '+suffix)
    jobs.setdefault(tag,[]).append(files[0])
with tempfile.TemporaryDirectory() as temp:
    for target,files in jobs.items():
        old=assets(target)
        sums=pathlib.Path(temp)/'SHA256SUMS.txt'
        lines=[]
        for p in files:
            if p.name not in old:
                gh('release','upload',target,str(p))
                if assets(target)[p.name].get('digest')!=digest(p): raise SystemExit('SHA incorrecto '+p.name)
            remote=assets(target)[p.name]
            if remote['state']!='uploaded' or not remote.get('digest','').startswith('sha256:'): raise SystemExit(p.name)
            lines.append(remote['digest'][7:]+'  '+p.name)
        sums.write_text('\n'.join(lines)+'\n')
        if sums.name not in old: gh('release','upload',target,str(sums))
        if assets(target)[sums.name].get('digest')!=digest(sums): raise SystemExit('Revisar SHA256SUMS.txt')
        print(target,lines)
