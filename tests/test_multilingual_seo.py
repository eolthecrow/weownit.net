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
if __name__=='__main__':unittest.main()
