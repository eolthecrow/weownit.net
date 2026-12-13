#!/usr/bin/env python3
"""Build source-attributed static briefings, RSS and the homepage excerpt. No network."""
import argparse
import hashlib
from datetime import date, datetime, timedelta, timezone
from email.utils import format_datetime
from html import escape as e
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]

# Hash-based script CSP for generated pages (see tools/csp_meta.py). Loaded by
# path so the module also works when this file is imported by the test suite.
import importlib.util as _ilu
_csp_spec = _ilu.spec_from_file_location('csp_meta', Path(__file__).resolve().parent / 'csp_meta.py')
csp_meta = _ilu.module_from_spec(_csp_spec)
_csp_spec.loader.exec_module(csp_meta)


def data_cache_key():
    """Content-address the generated client data so caches cannot serve a stale edition."""
    canonical = json.dumps(DATA, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return hashlib.sha256(canonical.encode('utf-8') + Path(__file__).read_bytes()).hexdigest()[:12]


def cinematic_asset_path(ext):
    """Use a new URL path whenever the cinematic asset bytes change."""
    source = ROOT / f'assets/briefing-cinematic.{ext}'
    return f'assets/briefing-cinematic.{hashlib.sha256(source.read_bytes()).hexdigest()[:12]}.{ext}'


LANGUAGES = ('en', 'ro', 'fr')
PUBLIC = 'https://weownit.net/'
ACTION_LABELS = {
    'en': dict(priorities='This week’s priorities', audience='Who should check', firstAction='First action', verifyFix='Verify the fix', verifyControl='Verify the control'),
    'ro': dict(priorities='Prioritățile săptămânii', audience='Cine ar trebui să verifice', firstAction='Prima acțiune', verifyFix='Verifică remedierea', verifyControl='Verifică măsura de protecție'),
    'fr': dict(priorities='Priorités de la semaine', audience='Équipes concernées', firstAction='Première action', verifyFix='Vérifier le correctif', verifyControl='Vérifier la mesure de protection'),
}


def verification_label(article, lang):
    return ACTION_LABELS[lang]['verifyFix' if article['cat'] == 1 else 'verifyControl']


def published_articles(data, today=None):
    today = today or datetime.now(timezone.utc).date()
    selected, seen = [], set()
    for article in data['articles']:
        slug = article['slug']
        if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug) or slug in seen:
            raise ValueError('Invalid or duplicate briefing slug: ' + slug)
        seen.add(slug)
        if article.get('status') not in ('draft', 'published'):
            raise ValueError('Unknown publication status')
        if article['status'] != 'published' or date.fromisoformat(article['publishedAt']) > today:
            continue
        if not article.get('sources'):
            raise ValueError('A published article needs original sources')
        for name, url in article['sources']:
            parts = urlsplit(url)
            if not name or parts.scheme != 'https' or not parts.hostname or parts.username or parts.password:
                raise ValueError('Sources must use public HTTPS links without credentials')
        if date.fromisoformat(article['reviewedAt']) > today:
            raise ValueError('Review date cannot be in the future')
        if article.get('date'):
            date.fromisoformat(article['date'])
        if article['cat'] not in range(1, 5):
            raise ValueError('Invalid category')
        cves = article.get('cves')
        if (not isinstance(cves, list) or len(cves) != len(set(str(cve) for cve in cves))
                or any(not isinstance(cve, str) or not re.fullmatch(r'CVE-\d{4}-\d{4,}', cve) for cve in cves)):
            raise ValueError('Invalid or missing CVE list in ' + slug)
        for lang in LANGUAGES:
            for key in ('title', 'desc', 'facts', 'context', 'checks', 'status', 'tech', 'step', 'take', 'help', 'support'):
                if not article.get(lang, {}).get(key):
                    raise ValueError(f'Missing {lang}.{key} in {slug}')
            for key in ('checks', 'deliverables'):
                if key == 'deliverables' and key not in article[lang]:
                    continue
                values = article[lang].get(key)
                if not isinstance(values, list) or not values or any(not isinstance(v, str) or not v.strip() for v in values):
                    raise ValueError(f'Invalid {lang}.{key} in {slug}')
        selected.append(article)
    return sorted(selected, key=lambda a: a['publishedAt'], reverse=True)


def edition(article):
    day = date.fromisoformat(article['publishedAt'])
    return (day - timedelta(days=day.weekday())).isoformat()


def split_editions(articles):
    eligible = [a for a in articles if not a.get('archive')]
    latest = max((edition(a) for a in eligible), default=None)
    current = [a for a in eligible if edition(a) == latest]
    return latest, current, [a for a in articles if a not in current]


def meta(article, lang):
    t = DATA['ui'][lang]
    source = f"{t['sourceDate']}: {article['date']}" if article.get('date') else f"{t['reviewed']}: {article['reviewedAt']}"
    return f'<p class="sb-meta"><span>{e(t["filters"][article["cat"]])}</span><span>{e(source)}</span></p>'


def source_links(article):
    return ' · '.join(f'<a href="{e(url, quote=True)}" target="_blank" rel="noopener noreferrer">{e(name)} ↗</a>' for name, url in article['sources'])


def card(article, lang='en', prefix='', featured=False, editorial=True):
    t, c = DATA['ui'][lang], article[lang]
    href = f'{prefix}briefing/{article["slug"]}.html?lang={lang}'
    if editorial:
        audience = c.get('audience')
        scope_label = ACTION_LABELS[lang]['audience'] if audience else t['scope']
        guidance = f"""<p class="sb-card-action"><strong>{e(scope_label)}</strong><br>{e(audience or c['tech'])}</p>
    <p class="sb-card-action"><strong>{e(ACTION_LABELS[lang]['firstAction'])}</strong><br>{e(c['checks'][0])}</p>
    <details class="sb-card-action"><summary>{e(verification_label(article, lang))}</summary><p>{e(c['take'])}</p></details>"""
    else:
        guidance = f"""<p class="sb-service"><strong>{e(t['help'])}</strong><br>{e(c['help'])}</p>"""
    return f'''<article class="sb-card{' sb-feature' if featured else ''}"{f' id="story-{article["slug"]}"' if editorial else ''}>
    <div class="sb-card-copy">{meta(article,lang)}<span class="sb-status">{e(c['status'])}</span>
    <h{'2' if featured else '3'}><a href="{href}">{e(c['title'])}</a></h{'2' if featured else '3'}>
    <p class="sb-summary">{e(c['desc'])}</p>{guidance}
    <a class="sb-read" href="{href}">{e(t['read'])} <span aria-hidden="true">→</span></a></div>
    {f'<aside class="sb-feature-aside"><span class="sb-micro">{e(t["source"])}</span><p>{source_links(article)}</p></aside>' if featured else ''}</article>'''


def listing(articles, lang='en'):
    t = DATA['ui'][lang]
    latest, current, archive = split_editions(articles)
    def section(title, group, featured=False):
        if not group: return ''
        first = card(group[0],lang,featured=True) if featured else ''
        rest = group[1:] if featured else group
        return '<section class="sb-edition"><h2 class="sb-edition-title">'+e(title)+'</h2>'+first+'<div class="sb-grid">'+''.join(card(a,lang) for a in rest)+'</div></section>'
    archive_html = ''
    if archive:
        cards = ''.join(card(a,lang) for a in archive)
        archive_html = ('<details class="sb-archive" data-sb-archive>'
                        '<summary class="sb-archive-toggle"><span>'+e(t['archiveTitle'])+'</span>'
                        '<span class="sb-archive-count">'+str(len(archive))+'</span>'
                        '<span class="sb-archive-chevron" aria-hidden="true"></span></summary>'
                        '<div class="sb-grid">'+cards+'</div></details>')
    priorities = ''
    if current:
        items = ''.join(f'<li><a href="#story-{a["slug"]}">{e(a[lang]["title"])}</a></li>' for a in current[:3])
        priorities = f'<section class="sb-priorities"><h2 class="sb-edition-title">{e(ACTION_LABELS[lang]["priorities"])}</h2><ul>{items}</ul></section>'
    return priorities + (section(t['currentEdition']+' · '+latest, current, True) if latest else '')+archive_html



def article_body(article, lang='en'):
    t, c = DATA['ui'][lang], article[lang]
    return f'''<a class="sb-back" href="../briefing.html?lang={lang}">{e(t['back'])}</a>
    <header class="sb-article-head">{meta(article,lang)}<h1>{e(c['title'])}</h1><p class="sb-lead">{e(c['desc'])}</p>
    <p class="sb-byline">{e(t['analysis'])} · {e(t['publishedLabel'])}: <time datetime="{article['publishedAt']}">{article['publishedAt']}</time> · {e(t['reviewed'])}: <time datetime="{article['reviewedAt']}">{article['reviewedAt']}</time></p>
    <div class="sb-facts"><div><span class="sb-micro">{e(t['detail'])}</span><p>{e(c['tech'])}</p></div><div><span class="sb-micro">{e(t['source'])}</span><p>{source_links(article)}</p></div><div><span class="sb-micro">{e(t['feature'])}</span><p>{e(c['status'])}</p></div></div></header>
    <div class="sb-article-layout"><article class="sb-prose"><h2 id="reported">{e(t['problem'])}</h2><p>{e(c['facts'])}</p>
    <h2 id="impact">{e(t['context'])}</h2><p>{e(c['context'])}</p><h2 id="actions">{e(t['checks'])}</h2><ol>{''.join('<li>'+e(s)+'</li>' for s in c['checks'])}</ol>
    {f'<p><a class="sb-read" href="../tools.html?lang={lang}#cve-risk-lens">{e(t["tool"])}</a></p>' if article.get('cves') else ''}
    <div class="sb-takeaway"><span class="sb-micro">{e(verification_label(article, lang))}</span><p>{e(c['take'])}</p></div>
    <section class="sb-support" id="support"><span class="sb-micro">{e(t['help'])}</span><h2>{e(t['supportTitle'])}</h2><p>{e(c['support'])}</p><strong>{e(t['deliverables'])}</strong><ul>{''.join('<li>'+e(s)+'</li>' for s in c.get('deliverables', t['deliverableList']))}</ul><a class="sb-button" href="../contact.html?lang={lang}">{e(t['supportCta'])}</a><p class="sb-small">{e(t['supportNote'])}</p></section>
    <section class="sb-sources" id="sources"><h2>{e(t['references'])}</h2><p>{source_links(article)}</p><p class="sb-small">{e(t['sourceNote'])}</p></section></article>
    <nav class="sb-toc" aria-label="{e(t['article'])}">{''.join(f'<a href="#{anchor}">{e(t[key])}</a>' for anchor,key in [('reported','problem'),('impact','context'),('actions','checks'),('support','help'),('sources','references')])}</nav></div>'''.replace('\n    \n','\n\n')


def shell(path, content, title, description, article=None):
    prefix = '../' if '/' in path else ''
    canonical = PUBLIC + path + '?lang=en'
    header = re.search(r'<header class="global-header">.*?</header>', (ROOT/'tools.html').read_text(), re.S).group()
    header = header.replace(' aria-current="page"', '')
    # The source header already includes the new link when the builder is rerun.
    if 'data-nav-label="briefing"' not in header:
        header = header.replace('<a href="about.html"', '<a href="briefing.html" data-nav-label="briefing">Briefing</a>\n        <a href="about.html"')
    header = header.replace('data-nav-label="briefing"', 'data-nav-label="briefing" aria-current="page"')
    header = re.sub(r'(href|src)="(?!https?:|#)([^"?]+)([^" ]*)"', lambda m:f'{m[1]}="{prefix}{m[2]}{m[3]}"', header)
    schema = {'@context':'https://schema.org','@type':'Article' if article else 'CollectionPage','headline':title,'url':canonical,'inLanguage':'en','publisher':{'@type':'Organization','name':'weownit.net','url':PUBLIC}}
    if article:
        schema.update(datePublished=article['publishedAt'],dateModified=article['reviewedAt'],citation=[s[1] for s in article['sources']])
    alternatives=''.join(f'<link rel="alternate" hreflang="{lang}" href="{PUBLIC+path}?lang={lang}">' for lang in LANGUAGES)
    structured_json = json.dumps(schema,ensure_ascii=False).replace('<','\\u003c')
    # Reserve the first viewport during progressive enhancement. The guard
    # is listing-only, releases for deep links, and expires if scripts fail.
    listing_boot_head = '' if article else '''<link rel="preload" as="image" href="assets/briefing-cinematic/ngfw.webp" fetchpriority="high"><style>.bc-boot{display:none}@supports selector(body:has(*)){@media (scripting:enabled){.bc-boot{display:block;height:100vh;height:100svh;overflow:hidden;background:linear-gradient(90deg,#0a151c 0%,#0a151ce0 26%,#0a151c38 70%),url("assets/briefing-cinematic/ngfw.webp") center/cover no-repeat #0a151c;animation:bc-boot-expire 4s step-end forwards}.briefing-page:has(#bc-journey:not([hidden])) .bc-boot,.briefing-page:has(:target) .bc-boot,.briefing-page:has(#main:focus-within) .bc-boot{display:none}@keyframes bc-boot-expire{to{height:0;visibility:hidden}}@media(max-width:780px){.bc-boot{background-image:linear-gradient(180deg,#0a151cfa 0%,#0a151ce0 28%,#0a151c38 55%,#0a151cf5 92%),url("assets/briefing-cinematic/ngfw.webp")}}}}</style>'''
    listing_boot_body = '' if article else '<div class="bc-boot" aria-hidden="true"></div>'
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0a151c"><title>{e(title)}</title><meta name="description" content="{e(description,quote=True)}"><link rel="icon" href="{prefix}assets/va-symbol.svg" type="image/svg+xml"><link rel="canonical" href="{canonical}">{alternatives}<link rel="alternate" hreflang="x-default" href="{canonical}"><meta property="og:type" content="{'article' if article else 'website'}"><meta property="og:site_name" content="weownit.net"><meta property="og:title" content="{e(title,quote=True)}"><meta property="og:description" content="{e(description,quote=True)}"><meta property="og:url" content="{canonical}"><meta property="og:image" content="https://weownit.net/assets/og-card.png?v=2"><meta property="og:image:alt" content="weownit.net"><meta name="twitter:card" content="summary_large_image"><link rel="alternate" type="application/rss+xml" title="Security Briefing — weownit.net" href="{prefix}briefing/feed-en.xml" id="sb-feed"><link rel="stylesheet" href="{prefix}assets/security-briefing.css?v=4"><link rel="stylesheet" href="{prefix}assets/site.css?v=26"><link rel="stylesheet" href="{prefix}assets/mobile-navigation.3572eac69606.css"><link rel="stylesheet" href="{prefix}assets/chatbox.css?v=11">{'' if article else '<link rel="stylesheet" href="' + cinematic_asset_path('css') + '">'}<script src="{prefix}assets/i18n.js?v=13"></script><script type="application/ld+json">{structured_json}</script>{listing_boot_head}</head>
<body class="briefing-page" data-sb-view="{'article' if article else 'listing'}" data-sb-slug="{article['slug'] if article else ''}"><a class="site-skip" href="#main">Skip to content</a>{header}{listing_boot_body}<noscript><style>.briefing-page .global-nav-panel{{display:block}}.briefing-page .global-nav-toggle,.briefing-page .global-nav-actions,.briefing-page .sb-toolbar{{display:none}}</style></noscript><main class="sb-wrap" id="main" tabindex="-1">{content}</main><footer class="sb-footer sb-wrap"><span>© 2026 Vladimir Arjoca · weownit.net</span><a data-privacy-link href="{prefix}privacy.html">Privacy notice</a></footer><script src="{prefix}assets/security-briefing-data.js?v={data_cache_key()}" defer></script><script src="{prefix}assets/security-briefing.js?v=5" defer></script>{'' if article else '<script src="' + cinematic_asset_path('js') + '" defer></script>'}<script>window.NETWORK_SECURITY_CHAT_ENDPOINT="https://network-security-assistant.vlad-network-security.workers.dev/chat";</script><script src="{prefix}assets/site-assistant-facts.js?v=1" defer></script><script src="{prefix}assets/chatbox.js?v=26" defer></script></body></html>
'''


def outputs(data, today=None):
    global DATA
    DATA = data
    articles = published_articles(data, today)
    latest, current, archive = split_editions(articles)
    t = data['ui']['en']
    heading = t['title'].replace('<br>',' ').replace('<em>','').replace('</em>','')
    content = f'''<header class="sb-heading"><p class="sb-eyebrow">{e(t['eyebrow'])}</p><h1>{e(heading)}</h1><p class="sb-lead">{e(t['intro'])}</p></header><div class="sb-toolbar"><div class="sb-filters" role="group" aria-label="Topics">{''.join(f'<button type="button" data-sb-cat="{i}" aria-pressed="{str(i==0).lower()}">{e(name)}</button>' for i,name in enumerate(t['filters']))}</div><label class="sb-search-label"><span class="sb-sr-only" id="sb-search-label">{e(t['search'])}</span><input type="search" id="sb-search" aria-labelledby="sb-search-label" placeholder="{e(t['search'],quote=True)}" maxlength="120"></label></div><p class="sb-result-count" id="sb-result-count" role="status"></p><div id="sb-results">{listing(articles)}</div><noscript><p>{e(t['noJS'])}</p></noscript><div class="sb-editorial"><p>{e(t['bottom'])}</p><a id="sb-rss" href="briefing/feed-en.xml">RSS ↗</a></div>'''
    out = {'briefing.html':shell('briefing.html',content,t['listTitle'],t['intro'])}
    for ext in ('css', 'js'):
        out[cinematic_asset_path(ext)] = (ROOT / f'assets/briefing-cinematic.{ext}').read_text()
    for article in articles:
        path = 'briefing/'+article['slug']+'.html'
        out[path] = shell(path,'<div id="sb-article">'+article_body(article)+'</div>',article['en']['title']+' — weownit.net',article['en']['desc'],article)
    public_data = {'ui':{lang: {**data['ui'][lang], **ACTION_LABELS[lang]} for lang in LANGUAGES},'articles':articles,'currentEdition':latest,'markup':{a['slug']:{lang:{'card':card(a,lang,editorial=False),'listing':card(a,lang),'featured':card(a,lang,featured=True),'article':article_body(a,lang)} for lang in LANGUAGES} for a in articles}}
    out['assets/security-briefing-data.js'] = '/* Generated from content/security-briefing.json; published records only. */\nwindow.SecurityBriefingData='+json.dumps(public_data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'
    for lang in LANGUAGES:
        rss=ET.Element('rss',version='2.0');channel=ET.SubElement(rss,'channel')
        for k,v in [('title','Security Briefing — weownit.net'),('link',PUBLIC+'briefing.html?lang='+lang),('description',data['ui'][lang]['intro']),('language',lang)]:ET.SubElement(channel,k).text=v
        for article in articles:
            item=ET.SubElement(channel,'item');url=PUBLIC+'briefing/'+article['slug']+'.html?lang='+lang
            for k,v in [('title',article[lang]['title']),('link',url),('guid',url),('description',article[lang]['desc']),('pubDate',format_datetime(datetime.fromisoformat(article['publishedAt']).replace(tzinfo=timezone.utc)))]:ET.SubElement(item,k).text=v
        out[f'briefing/feed-{lang}.xml']='<?xml version="1.0" encoding="UTF-8"?>\n'+ET.tostring(rss,encoding='unicode')+'\n'
    # An English, crawlable fallback also works before any client script loads.
    home='''<!-- security-briefing:start -->
      <section id="security-briefing" class="section sb-home" aria-labelledby="sb-home-title"><div class="section-head"><div><span class="micro">Security Briefing</span><h2 id="sb-home-title">What deserves your attention.</h2></div><p id="sb-home-intro">'''+e(t['homeNewsIntro'])+'''</p></div><div class="sb-grid" id="sb-home-cards">'''+'''</div><p class="sb-home-all"><a id="sb-home-all" href="briefing.html?lang=en">All briefings →</a></p></section>
      <!-- security-briefing:end -->'''
    home=home.replace('<div class="sb-grid" id="sb-home-cards"></div>','<div class="sb-grid" id="sb-home-cards">'+''.join(card(a,editorial=False) for a in current[:3])+'</div>')
    index=(ROOT/'index.html').read_text()
    if '<!-- security-briefing:start -->' in index:
        index=re.sub(r'<!-- security-briefing:start -->.*?<!-- security-briefing:end -->',lambda _:home,index,flags=re.S)
    else:
        index=index.replace('<section id="about"',home+'\n      <section id="about"',1)
    # Keep the homepage banner and listing on the same content-addressed edition.
    index=re.sub(r'(assets/security-briefing-data\.js\?v=)[^"\s]+', lambda m:m[1]+data_cache_key(), index)
    out['index.html']=index
    # Preserve unrelated sitemap entries verbatim.
    sitemap=(ROOT/'sitemap.xml').read_text()
    sitemap=re.sub(r'\s*<!-- security-briefing:sitemap -->.*?<!-- /security-briefing:sitemap -->','',sitemap,flags=re.S)
    urls=[]
    for path in ['briefing.html']+['briefing/'+a['slug']+'.html' for a in articles]:
        links=''.join(f'<xhtml:link rel="alternate" hreflang="{lang}" href="{PUBLIC+path}?lang={lang}"/>' for lang in LANGUAGES)
        links+=f'<xhtml:link rel="alternate" hreflang="x-default" href="{PUBLIC+path}?lang=en"/>'
        for lang in LANGUAGES:urls.append(f'  <url><loc>{PUBLIC+path}?lang={lang}</loc>{links}</url>')
    out['sitemap.xml']=sitemap.replace('</urlset>','  <!-- security-briefing:sitemap -->\n'+'\n'.join(urls)+'\n  <!-- /security-briefing:sitemap -->\n</urlset>')
    # Every generated page carries hashes for its own inline scripts.
    return {name:(csp_meta.apply(content) if name.endswith('.html') else content) for name,content in out.items()}


def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    data=json.loads((ROOT/'content/security-briefing.json').read_text())
    generated=outputs(data);changed=[]
    for name,content in generated.items():
        path=ROOT/name
        if not path.exists() or path.read_text()!=content:
            changed.append(name)
            if not args.check:path.parent.mkdir(parents=True,exist_ok=True);path.write_text(content)
    if args.check and changed:raise SystemExit('Regenerate briefing files: '+', '.join(changed))
    print(f'{len(generated)} briefing outputs checked' if args.check else f'Generated {len(generated)} briefing outputs ({len(changed)} changed)')


if __name__=='__main__':main()
