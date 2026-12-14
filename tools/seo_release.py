"""Back up and restore only the weownit SEO delivery route/version."""
import argparse
from datetime import datetime,timezone
import json
import os
from pathlib import Path
import tomllib
from urllib.error import HTTPError
from urllib.request import Request,urlopen

ZONE='5aa6d55e7c6dd9e8ad3b7eecb4997b20'
ACCOUNT='78a9f61f124deea3fe71dac228a5e0c0'
SCRIPT='weownit-seo'
PATTERN='weownit.net/*'

class API:
    def __init__(self,wrangler_auth=False):
        self.token=os.environ.get('CLOUDFLARE_API_TOKEN')
        if wrangler_auth:
            self.token=tomllib.loads((Path.home()/'.config/.wrangler/config/default.toml').read_text())['oauth_token']
        if not self.token:raise RuntimeError('Cloudflare deployment credential is missing')
    def request(self,method,path,body=None,missing_ok=False):
        req=Request('https://api.cloudflare.com/client/v4'+path,method=method,
                    data=None if body is None else json.dumps(body).encode(),
                    headers={'Authorization':'Bearer '+self.token,'Content-Type':'application/json','User-Agent':'weownit-seo-release/1.0'})
        try:
            with urlopen(req,timeout=45) as r:data=json.loads(r.read())
        except HTTPError as e:
            if e.code==404 and missing_ok:return None
            raise RuntimeError(f'Cloudflare {method} {path}: HTTP {e.code}') from None
        if not data.get('success',True):raise RuntimeError('Cloudflare operation failed: '+str(data.get('errors')))
        return data.get('result',data)

def capture(api,full=False):
    routes=api.request('GET',f'/zones/{ZONE}/workers/routes')
    deployed=api.request('GET',f'/accounts/{ACCOUNT}/workers/scripts/{SCRIPT}/deployments',missing_ok=True)
    versions=(deployed or {}).get('deployments',[{}])[0].get('versions',[]) if (deployed or {}).get('deployments') else []
    backup={'schema':1,'captured_at':datetime.now(timezone.utc).isoformat(),'zone':ZONE,'account':ACCOUNT,'routes':routes,'versions':versions,'deployment_references':deployed}
    if full:
        backup['unavailable']={}
        for key,path in [('dns',f'/zones/{ZONE}/dns_records?per_page=100'),('settings',f'/zones/{ZONE}/settings'),('domains',f'/accounts/{ACCOUNT}/workers/domains'),('account_settings',f'/accounts/{ACCOUNT}/workers/account-settings')]:
            try:backup[key]=api.request('GET',path)
            except RuntimeError as e:backup['unavailable'][key]=str(e)
        try:
            rules=api.request('GET',f'/zones/{ZONE}/rulesets')
            backup['rulesets']=[api.request('GET',f'/zones/{ZONE}/rulesets/{r["id"]}') for r in rules if r['kind']=='zone']
        except RuntimeError as e:backup['unavailable']['rulesets']=str(e)
        workers=api.request('GET',f'/accounts/{ACCOUNT}/workers/scripts')
        backup['workers']=[{key:w.get(key) for key in ['id','tag','modified_on','has_assets','compatibility_date','usage_model']} for w in workers]
        backup['worker_deployments']={w['id']:api.request('GET',f'/accounts/{ACCOUNT}/workers/scripts/{w["id"]}/deployments',missing_ok=True) for w in workers}
    return backup

def rollback(backup,request):
    if backup.get('schema')!=1:raise RuntimeError('Unknown rollback snapshot format')
    zone,account=backup['zone'],backup['account']
    old=[r for r in backup['routes'] if r.get('pattern')==PATTERN and r.get('script')==SCRIPT]
    if old and not backup['versions']:raise RuntimeError('Previous SEO route has no recoverable Worker version')
    current=request('GET',f'/zones/{zone}/workers/routes')
    owned=[r for r in current if r.get('pattern')==PATTERN and r.get('script')==SCRIPT]
    if old:
        if not owned:raise RuntimeError('SEO route changed externally; refusing to overwrite it')
        request('POST',f'/accounts/{account}/workers/scripts/{SCRIPT}/deployments',{'strategy':'percentage','versions':backup['versions'],'annotations':{'workers/message':'Restore validated SEO delivery after failed release'}})
        return {'action':'restored-previous-version','versions':backup['versions']}
    removed=[]
    for route in owned:
        request('DELETE',f'/zones/{zone}/workers/routes/{route["id"]}');removed.append(route['id'])
    return {'action':'removed-new-route','removed':removed}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('action',choices=['backup','rollback']);p.add_argument('--output');p.add_argument('--backup');p.add_argument('--full',action='store_true');p.add_argument('--wrangler-auth',action='store_true');a=p.parse_args()
    api=API(a.wrangler_auth)
    if a.action=='backup':
        if not a.output:p.error('--output is required')
        result=capture(api,a.full);file=Path(a.output);file.parent.mkdir(parents=True,exist_ok=True);file.write_text(json.dumps(result,indent=2)+'\n');file.chmod(0o600)
        print(json.dumps({'backup':str(file),'routes':len(result['routes']),'versions':result['versions']}))
    else:
        if not a.backup:p.error('--backup is required')
        print(json.dumps(rollback(json.loads(Path(a.backup).read_text()),api.request)))
if __name__=='__main__':main()
