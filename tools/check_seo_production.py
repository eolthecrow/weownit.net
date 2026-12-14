"""Read-only production TLS, redirect, cache and service acceptance. No POSTs."""
import argparse
from datetime import datetime,timezone
import json
from pathlib import Path
import socket
import ssl
from urllib.parse import urlsplit
from check_seo_delivery import get
from multilingual_seo import validate_html

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--revision',required=True);p.add_argument('--output',required=True);a=p.parse_args();checks=[]
    for path in ['/','/store.html','/tools.html','/contact.html','/briefing.html']:
        for language in ['fr','ro','en','fr','en','ro']:
            code,h,html=get('https://weownit.net'+path+'?lang='+language+'&utm_source=release-check',headers={'Cookie':'siteLanguage=ro','Accept-Language':'ro'})
            assert code==200 and h['X-SEO-Revision']==a.revision and h['Content-Language']==language
            assert h['Cache-Control']=='no-store' and 'noindex' not in h.get('X-Robots-Tag','') and not h.get('WWW-Authenticate')
            assert all(validate_html(html,'https://weownit.net'+path+'?lang='+language)['checks'].values())
            checks.append({'type':'cache-isolation','path':path,'language':language,'status':code})
        code,h,body=get('https://weownit.net'+path+'?lang=fr',method='HEAD');assert code==200 and not body and h['Content-Language']=='fr'
    for path in ['/','/store.html','/tools.html','/contact.html','/briefing.html','/briefing/20261206-teamcity-cve-2026-136858.html']:
        for language in ['en','ro','fr']:
            target='https://weownit.net'+path+'?lang='+language+'&utm_source=release-check'
            code,h,_=get(target.replace('https://','https://www.'));assert code==301 and h['Location']==target
            checks.append({'type':'www-redirect','path':path,'language':language,'status':code,'queryPreserved':True})
    with socket.create_connection(('weownit.net',443),timeout=30) as connection:
        with ssl.create_default_context().wrap_socket(connection,server_hostname='weownit.net') as secured:
            cert=secured.getpeercert();tls={'verified':True,'protocol':secured.version(),'subject':cert.get('subject'),'notAfter':cert['notAfter']}
    health_code,_,health_body=get('https://checkout.weownit.net/health');health=json.loads(health_body)
    assert health_code==200 and all(health[k]=='configured' for k in ['checkout','webhook','delivery'])
    code,_,body=get('https://checkout.weownit.net/catalog');catalog=json.loads(body);assert code==200 and len(catalog['products'])>=9
    product=catalog['products'][0];code,_,_=get('https://checkout.weownit.net/buy/'+product['id']+'?lang=en');assert code==200
    protected=[]
    for hostname,path in [('admin.weownit.net','/admin'),('servicewatch-staging.weownit.net','/')]:
        code,h,_=get('https://'+hostname+path);assert code in [302,401,403]
        protected.append({'host':hostname,'status':code,'redirectHost':urlsplit(h.get('Location','')).hostname})
    code,_,body=get('https://network-security-assistant.vlad-network-security.workers.dev/health');assert code==200 and json.loads(body)['ok'] is True
    for path in ['/','/assets/i18n.js','/sitemap.xml']:
        code,h,_=get('https://weownit-seo-staging.vlad-network-security.workers.dev'+path);assert code==401 and 'noindex' in h.get('X-Robots-Tag','')
    report={'timestamp':datetime.now(timezone.utc).isoformat(),'revision':a.revision,'checks':checks,'headChecks':5,'tls':tls,'checkout':health,'catalogProducts':len(catalog['products']),'purchaseLanding':'HTTP200 GET only','protectedApplications':protected,'newsletterWorkerHealth':'HTTP200','privateStaging':'unauthenticated401/noindex','realTransactions':0,'realSubmissions':0}
    Path(a.output).write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checks'}))
if __name__=='__main__':main()
