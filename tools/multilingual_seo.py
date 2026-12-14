"""Independent raw-HTML validator and HTTP audit. Never executes JavaScript."""
import argparse
import concurrent.futures
import datetime
import hashlib
from html.parser import HTMLParser
import json
import re
import time
from pathlib import Path
import urllib.request
from urllib.parse import urlsplit, parse_qs
import xml.etree.ElementTree as ET

class Document(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang=None; self.metas={}; self.links=[]; self.title=''; self.h1=''; self.text=[]
        self.skip=0; self.in_title=False; self.in_h1=False; self.schemas=[]; self.schema=None
        self.in_head=False; self.robots=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='html':self.lang=a.get('lang')
        if tag=='head':self.in_head=True
        if tag=='meta' and self.in_head and a.get('name','').lower() in ('robots','googlebot','bingbot'):
            self.robots.append(a.get('content',''))
        if tag=='link':self.links.append(a)
        if tag=='meta':self.metas.setdefault(a.get('property',a.get('name','')),[]).append(a.get('content',''))
        if tag=='title':self.in_title=True
        if tag=='h1':self.in_h1=True
        if tag in ('script','style'):self.skip+=1
        if tag=='script' and a.get('type')=='application/ld+json':self.schema=''
    def handle_endtag(self,tag):
        if tag=='head':self.in_head=False
        if tag=='title':self.in_title=False
        if tag=='h1':self.in_h1=False
        if tag in ('script','style'):self.skip=max(0,self.skip-1)
        if tag=='script' and self.schema is not None:self.schemas.append(self.schema);self.schema=None
    def handle_data(self,data):
        if self.schema is not None:self.schema+=data
        if self.skip:return
        if self.in_title:self.title+=data
        if self.in_h1:self.h1+=data
        if data.strip():self.text.append(data.strip())

def permits_indexing(directives):
    # Reject indexing restrictions on public documents, not in iframe markup.
    return not any(re.search(r'\b(?:noindex|nofollow|none)\b', value, re.I) for value in directives)

def validate_html(html,url):
    d=Document();d.feed(html)
    parsed=urlsplit(url);language=parse_qs(parsed.query).get('lang',['en'])[0]
    base='https://weownit.net'+parsed.path
    canonical=[a.get('href') for a in d.links if a.get('rel')=='canonical']
    alternatives=[(a.get('hreflang'),a.get('href')) for a in d.links if a.get('rel')=='alternate' and a.get('hreflang')]
    expected=[(lang,base+'?lang='+lang) for lang in ('en','ro','fr')]+[('x-default',base+'?lang=en')]
    schema_valid=True
    try:
        for raw in d.schemas:
            data=json.loads(raw)
            if data.get('@type') in ('Article','CollectionPage','WebPage'):
                schema_valid &= data.get('url')==url and data.get('inLanguage')==language
    except (ValueError,TypeError,AttributeError):schema_valid=False
    checks={'indexable_html':permits_indexing(d.robots), 'canonical':canonical==[url], 'html_lang':d.lang==language,
            'hreflang':sorted(alternatives)==sorted(expected),
            'og_url':d.metas.get('og:url')==[url],
            'og_locale':d.metas.get('og:locale')==[{'en':'en_GB','ro':'ro_RO','fr':'fr_FR'}.get(language)],
            'title':bool(d.title.strip()), 'description':bool(d.metas.get('description',[''])[0]),
            'og_title':d.metas.get('og:title')==[d.title],
            'og_description':d.metas.get('og:description')==d.metas.get('description'),
            'content':bool(d.h1.strip()), 'structured_data':bool(schema_valid)}
    return {'checks':checks,'canonical':canonical,'html_lang':d.lang,'title':d.title,'h1':d.h1,
            'robots':d.robots,'description':d.metas.get('description'),'hreflang':dict(alternatives),'og_locale':d.metas.get('og:locale'),
            'visible_text_sha256':hashlib.sha256(' '.join(d.text).encode()).hexdigest()}

def audit(url,base,authorization=None,expected_revision=None,revision_deadline=None):
    target=base.rstrip('/')+url.removeprefix('https://weownit.net')
    headers={'User-Agent':'weownit-SEO-validation/1.0'}
    if authorization:headers['Authorization']=authorization
    deadline=time.monotonic()+60 if revision_deadline is None else revision_deadline
    attempt=0;fetch_failures=0
    while True:
        attempt+=1
        try:
            with urllib.request.urlopen(urllib.request.Request(target,headers=headers),timeout=45) as r:
                if r.headers.get('X-SEO-Fallback'):
                    return {'url':url,'checks':{'fetch':False},'attempts':attempt,'error':'Worker asset fallback: '+r.headers['X-SEO-Fallback']}
                if expected_revision and r.headers.get('X-SEO-Revision') != expected_revision:
                    if time.monotonic()>=deadline:
                        return {'url':url,'checks':{'fetch':False},'attempts':attempt,'error':f'Deployment revision did not propagate before deadline: expected {expected_revision}, observed {r.headers.get("X-SEO-Revision")}, ray {r.headers.get("CF-Ray")}'}
                    time.sleep(2)
                    continue
                result=validate_html(r.read().decode(),url)
                result['checks']['fetch']=True
                result['checks']['http_200']=r.status==200
                result['checks']['no_redirect']=r.geturl()==target
                # Authenticated private staging intentionally uses X-Robots-Tag.
                if not authorization:
                    directives=r.headers.get_all('X-Robots-Tag',[]) if hasattr(r.headers,'get_all') else [r.headers.get('X-Robots-Tag','')]
                    result['checks']['indexable_headers']=permits_indexing(directives)
                result['response_headers']={k:r.headers.get(k) for k in ('Content-Language','Cache-Control','X-SEO-Revision','X-Robots-Tag','CF-Cache-Status')}
                result['url']=url
                result['attempts']=attempt
                return result
        except Exception as e:
            fetch_failures+=1
            if fetch_failures == 3:return {'url':url,'checks':{'fetch':False},'attempts':attempt,'error':str(e)}
            time.sleep(1)

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--base',required=True);p.add_argument('--sitemap',default='sitemap.xml');p.add_argument('--auth-file');p.add_argument('--expected-revision');p.add_argument('--output',required=True);args=p.parse_args()
    urls=[e.text for e in ET.parse(args.sitemap).findall('.//{*}loc')]
    auth=Path(args.auth_file).read_text().strip() if args.auth_file else None
    # One readiness deadline for the entire rollout, including queued URLs.
    # Never retry incorrect SEO once the requested revision is being served.
    deadline=time.monotonic()+60
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(lambda u:audit(u,args.base,auth,args.expected_revision,deadline),urls))
    keys=sorted({key for row in rows for key in row['checks']})
    summary={key:{'pass':sum(row['checks'].get(key,False) for row in rows),'fail':sum(not row['checks'].get(key,False) for row in rows)} for key in keys}
    report={'timestamp':datetime.datetime.now(datetime.timezone.utc).isoformat(),'base':args.base,'url_count':len(rows),'summary':summary,'rows':rows}
    Path(args.output).write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps({key:value for key,value in report.items() if key!='rows'},indent=2))
    if any(v['fail'] for v in summary.values()):
        print(json.dumps({'failures':[{'url':row['url'],'error':row.get('error'),'failed_checks':[key for key in keys if not row['checks'].get(key,False)]} for row in rows if not all(row['checks'].values())]},ensure_ascii=False))
        raise SystemExit(1)
if __name__=='__main__':main()
