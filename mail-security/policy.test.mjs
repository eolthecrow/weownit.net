import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from './policy.mjs';
const endpoint = 'https://mta-sts.weownit.net/.well-known/mta-sts.txt';
test('exact testing policy with valid MX pattern', async () => {
  const r = await worker.fetch(new Request(endpoint));
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.equal(await r.text(), 'version: STSv1\nmode: testing\nmx: *.mx.cloudflare.net\nmax_age: 86400\n');
});
test('HEAD returns no body', async () => {
  const r = await worker.fetch(new Request(endpoint, {method:'HEAD'}));
  assert.equal(r.status, 200); assert.equal(await r.text(), '');
});
test('unsafe methods denied', async () => {
  const r = await worker.fetch(new Request(endpoint, {method:'POST'}));
  assert.equal(r.status, 405); assert.equal(r.headers.get('allow'), 'GET, HEAD');
});
test('other hosts, paths and non-HTTPS rejected', async () => {
  for (const url of [endpoint+'?x=1', endpoint+'/extra', 'http://mta-sts.weownit.net/.well-known/mta-sts.txt', 'https://weownit.net/.well-known/mta-sts.txt', 'https://mta-sts.weownit.net/']) assert.equal((await worker.fetch(new Request(url))).status,404);
});
