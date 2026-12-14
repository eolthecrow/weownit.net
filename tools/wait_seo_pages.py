"""Wait for the exact release commit's existing GitHub Pages build/deploy."""
import json
import subprocess
import sys
import time

def wait(sha,repo='eolthecrow/weownit.net',timeout=600):
    deadline=time.monotonic()+timeout
    while time.monotonic()<deadline:
        runs=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/actions/runs?head_sha={sha}&per_page=100'],text=True))['workflow_runs']
        for run in runs:
            if run['head_sha']!=sha or run.get('path')!='dynamic/pages/pages-build-deployment':continue
            if run['status']!='completed':continue
            if run['conclusion']!='success':raise RuntimeError('Exact-commit GitHub Pages deployment failed')
            jobs=json.loads(subprocess.check_output(['gh','api',f'repos/{repo}/actions/runs/{run["id"]}/jobs'],text=True))['jobs']
            passed={job['name'] for job in jobs if job['conclusion']=='success'}
            if {'build','deploy'}<=passed:return
        time.sleep(10)
    raise TimeoutError('No successful exact-commit GitHub Pages deployment')
if __name__=='__main__':wait(sys.argv[1])
