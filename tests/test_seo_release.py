import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
from seo_release import rollback

class RollbackTests(unittest.TestCase):
    def test_first_activation_removes_only_the_new_apex_seo_route(self):
        routes=[{'id':'seo-id','pattern':'weownit.net/*','script':'weownit-seo'},{'id':'other-id','pattern':'other.weownit.net/*','script':'other'}]
        def request(method,path,body=None):
            if method=='GET':return routes[:]
            if method=='DELETE':routes[:]=[r for r in routes if not path.endswith('/'+r['id'])];return {}
            raise AssertionError('unexpected mutation')
        result=rollback({'schema':1,'zone':'zone','account':'account','routes':[],'versions':[]},request)
        self.assertEqual(routes,[{'id':'other-id','pattern':'other.weownit.net/*','script':'other'}])
        self.assertEqual(result['action'],'removed-new-route')
    def test_existing_release_restores_its_matching_worker_and_assets_version(self):
        routes=[{'id':'seo-id','pattern':'weownit.net/*','script':'weownit-seo'}]
        state={'versions':[{'version_id':'bad','percentage':100}]}
        def request(method,path,body=None):
            if method=='GET':return routes
            if method=='POST':state['versions']=body['versions'];return {}
            raise AssertionError('existing route must remain')
        old=[{'version_id':'good','percentage':100}]
        result=rollback({'schema':1,'zone':'zone','account':'account','routes':routes[:],'versions':old},request)
        self.assertEqual(state['versions'],old)
        self.assertEqual(result['action'],'restored-previous-version')
    def test_refuses_to_delete_an_unrelated_apex_worker(self):
        routes=[{'id':'other','pattern':'weownit.net/*','script':'another-worker'}]
        def request(method,path,body=None):
            self.assertEqual(method,'GET');return routes
        result=rollback({'schema':1,'zone':'zone','account':'account','routes':[],'versions':[]},request)
        self.assertEqual(result['removed'],[])
        self.assertEqual(routes[0]['script'],'another-worker')
    def test_prior_route_without_a_recoverable_version_fails_closed(self):
        with self.assertRaises(RuntimeError):rollback({'schema':1,'zone':'zone','account':'account','routes':[{'script':'weownit-seo','pattern':'weownit.net/*'}],'versions':[]},lambda *args:[])
if __name__=='__main__':unittest.main()
