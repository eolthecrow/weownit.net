"""Read-only staging auth/cache/route checks; writes target private staging only."""
import argparse
import json
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler,Request,build_opener
from multilingual_seo import validate_html

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None

def get(url,auth=None,method='GET',headers=None):
    h={'User-Agent':'weownit-SEO-delivery-validation/1.0',**(headers or {})}
    if auth:h['Authorization']=auth
    try:r=build_opener(NoRedirect()).open(Request(url,headers=h,method=method),timeout=45)
    except HTTPError as e:r=e
    with r:return r.status,r.headers,r.read().decode()

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--base',required=True);p.add_argument('--auth-file',required=True);p.add_argument('--output',required=True);a=p.parse_args()
    assert a.base=='https://weownit-seo-staging.vlad-network-security.workers.dev','This check may only target private SEO staging'
    auth=Path(a.auth_file).read_text().strip();checks=[]
    for path in ['/?lang=ro','/assets/i18n.js','/__localized/fr/index.html','/sitemap.xml']:
        for credential in [None,'Basic d3Jvbmc6d3Jvbmc=']:
            code,headers,_=get(a.base+path,credential)
            assert code==401 and headers['Cache-Control']=='no-store' and headers['X-Robots-Tag']=='noindex, nofollow'
            checks.append({'type':'unauthorized','path':path,'status':code})
    for path in ['/','/store.html','/tools.html','/contact.html','/briefing.html']:
        for language in ['fr','ro','en','fr','en','ro']:
            code,headers,html=get(a.base+path+'?lang='+language+'&utm_source=cache-check',auth,headers={'Accept-Language':'ro','Cookie':'siteLanguage=ro'})
            assert code==200 and headers['Content-Language']==language and headers['Cache-Control']=='no-store'
            assert all(validate_html(html,'https://weownit.net'+path+'?lang='+language)['checks'].values())
            checks.append({'type':'interleaved-language','path':path,'lang':language,'status':code})
        code,headers,body=get(a.base+path+'?lang=fr',auth,method='HEAD')
        assert code==200 and not body and headers['Content-Language']=='fr'
    for query in ['', '?lang=invalid','?lang=FR']:
        code,headers,html=get(a.base+'/'+query,auth,headers={'Accept-Language':'ro','Cookie':'siteLanguage=fr'})
        assert code==200 and headers['Content-Language']=='en'
        assert all(validate_html(html,'https://weownit.net/?lang=en')['checks'].values())
    for path in ['/admin','/newsletter/confirm?token=synthetic','/checkout','/__localized/ro/index.html']:
        code,_,_=get(a.base+path,auth);assert code==404
        checks.append({'type':'staging-isolation','path':path,'status':code})
    for path in ['/contact','/newsletter/subscribe','/store.html']:
        code,_,_=get(a.base+path,auth,method='POST');assert code==405
    url='https://www.weownit.net/briefing/20261206-teamcity-cve-2026-136858.html?lang=fr&utm_source=seo-check'
    code,headers,_=get(url);assert code==301
    assert headers['Location']==url.replace('https://www.','https://')
    checkout_code,_,checkout=get('https://checkout.weownit.net/health');assert checkout_code==200
    assert json.loads(checkout)['checkout']=='configured'
    report={'checks':checks,'headRequests':5,'fallbackLanguageRequests':3,'stagingWriteRejections':3,'wwwRedirect':'301 path/query preserved','checkoutHealth':'configured','realWrites':0}
    Path(a.output).write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='checks'}))
if __name__=='__main__':main()
