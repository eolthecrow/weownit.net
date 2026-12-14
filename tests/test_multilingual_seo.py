import sys, unittest
from contextlib import contextmanager
from types import SimpleNamespace
from unittest.mock import patch
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from multilingual_seo import validate_html, audit

URL='https://weownit.net/briefing/example.html?lang=ro'
HTML='''<!doctype html><html lang="ro"><head><title>Titlu în română</title><meta name="description" content="Descriere în română"><link rel="canonical" href="https://weownit.net/briefing/example.html?lang=ro">'''+''.join(f'<link rel="alternate" hreflang="{lang}" href="https://weownit.net/briefing/example.html?lang={target}">' for lang,target in [('en','en'),('ro','ro'),('fr','fr'),('x-default','en')])+'''<meta property="og:url" content="https://weownit.net/briefing/example.html?lang=ro"><meta property="og:locale" content="ro_RO"><meta property="og:title" content="Titlu în română"><meta property="og:description" content="Descriere în română"></head><body><main><h1>Titlu în română</h1><p>Conținut tradus.</p></main></body></html>'''
class SEOTests(unittest.TestCase):
    def test_correct_initial_html_passes_without_javascript(self):
        self.assertTrue(all(validate_html(HTML,URL)['checks'].values()))
    def test_public_page_indexing_restrictions_fail(self):
        for name,value in [('robots','noindex, nofollow'),('ROBOTS','NONE'),('googlebot','NOINDEX'),('bingbot','nofollow')]:
            with self.subTest(name=name,value=value):
                html=HTML.replace('</head>',f'<meta name="{name}" content="{value}"></head>')
                self.assertFalse(validate_html(html,URL)['checks']['indexable_html'])
        self.assertTrue(validate_html(HTML.replace('</head>','<meta name="robots" content="index, follow"></head>'),URL)['checks']['indexable_html'])
    def test_embedded_verification_metadata_does_not_block_parent(self):
        html=HTML.replace('</body>','<iframe srcdoc="&lt;meta name=&quot;robots&quot; content=&quot;noindex, nofollow&quot;&gt;"></iframe></body>')
        self.assertTrue(validate_html(html,URL)['checks']['indexable_html'])
    def test_public_robots_header_fails_but_authenticated_staging_is_allowed(self):
        @contextmanager
        def response():
            yield SimpleNamespace(status=200,geturl=lambda:URL,read=lambda:HTML.encode(),headers={'X-Robots-Tag':'googlebot: NOINDEX, nofollow'})
        with patch('multilingual_seo.urllib.request.urlopen',side_effect=[response(),response()]):
            public=audit(URL,'https://weownit.net')
            private=audit(URL,'https://weownit.net',authorization='Basic test')
        self.assertFalse(public['checks']['indexable_headers'])
        self.assertNotIn('indexable_headers',private['checks'])
        self.assertTrue(private['checks']['indexable_html'])
    def test_english_canonical_on_romanian_response_fails(self):
        result=validate_html(HTML.replace('rel="canonical" href="'+URL,'rel="canonical" href="https://weownit.net/briefing/example.html?lang=en'),URL)
        self.assertFalse(result['checks']['canonical'])
    def test_duplicate_canonical_or_locale_fails(self):
        for extra,key in [('<link rel="canonical" href="'+URL+'">','canonical'),('<meta property="og:locale" content="en_GB">','og_locale')]:
            self.assertFalse(validate_html(HTML.replace('</head>',extra+'</head>'),URL)['checks'][key])
    def test_missing_reciprocal_alternate_fails(self):
        self.assertFalse(validate_html(HTML.replace('hreflang="fr"','hreflang="de"'),URL)['checks']['hreflang'])
    def test_english_language_attribute_fails(self):
        self.assertFalse(validate_html(HTML.replace('<html lang="ro">','<html lang="en">'),URL)['checks']['html_lang'])
    def test_script_text_cannot_satisfy_translated_content_check(self):
        result=validate_html(HTML.replace('<main><h1>Titlu în română</h1><p>Conținut tradus.</p></main>','<script>"<h1>Titlu în română</h1>"</script>'),URL)
        self.assertFalse(result['checks']['content'])
    def test_audit_waits_for_expected_deployment_revision(self):
        @contextmanager
        def response(revision):
            yield SimpleNamespace(status=200,geturl=lambda:URL,read=lambda:HTML.encode(),headers={'X-SEO-Revision':revision})
        with patch('multilingual_seo.urllib.request.urlopen',side_effect=[response('previous'),response('current')]),patch('multilingual_seo.time.sleep'):
            result=audit(URL,'https://weownit.net',expected_revision='current')
        self.assertEqual(result['attempts'],2)
        self.assertTrue(all(result['checks'].values()))
    def test_route_propagation_can_outlast_three_initial_responses(self):
        @contextmanager
        def response(revision):
            yield SimpleNamespace(status=200,geturl=lambda:URL,read=lambda:HTML.encode(),headers={'X-SEO-Revision':revision})
        with patch('multilingual_seo.urllib.request.urlopen',side_effect=[response('previous') for _ in range(5)]+[response('current')]),patch('multilingual_seo.time.sleep'):
            result=audit(URL,'https://weownit.net',expected_revision='current')
        self.assertEqual(result['attempts'],6)
        self.assertTrue(all(result['checks'].values()))
    def test_current_revision_with_wrong_canonical_fails_without_readiness_retries(self):
        @contextmanager
        def response():
            yield SimpleNamespace(status=200,geturl=lambda:URL,read=lambda:HTML.replace('rel="canonical"','rel="wrong"').encode(),headers={'X-SEO-Revision':'current'})
        with patch('multilingual_seo.urllib.request.urlopen',return_value=response()) as fetch,patch('multilingual_seo.time.sleep') as sleep:
            result=audit(URL,'https://weownit.net',expected_revision='current')
        self.assertFalse(result['checks']['canonical'])
        self.assertEqual(fetch.call_count,1)
        sleep.assert_not_called()
    def test_revision_deadline_is_shared_and_does_not_restart_for_later_urls(self):
        @contextmanager
        def response():
            yield SimpleNamespace(status=200,geturl=lambda:URL,read=lambda:HTML.encode(),headers={})
        with patch('multilingual_seo.urllib.request.urlopen',return_value=response()),patch('multilingual_seo.time.sleep') as sleep:
            result=audit(URL,'https://weownit.net',expected_revision='current',revision_deadline=0)
        self.assertFalse(result['checks']['fetch'])
        self.assertIn('revision',result['error'].lower())
        sleep.assert_not_called()
    def test_origin_asset_fallback_is_not_mistaken_for_route_propagation(self):
        @contextmanager
        def response():
            yield SimpleNamespace(status=200,geturl=lambda:URL,read=lambda:HTML.encode(),headers={'X-SEO-Fallback':'origin'})
        with patch('multilingual_seo.urllib.request.urlopen',return_value=response()) as fetch,patch('multilingual_seo.time.sleep') as sleep:
            result=audit(URL,'https://weownit.net',expected_revision='current')
        self.assertFalse(result['checks']['fetch'])
        self.assertIn('fallback',result['error'].lower())
        self.assertEqual(fetch.call_count,1)
        sleep.assert_not_called()
if __name__=='__main__':unittest.main()
