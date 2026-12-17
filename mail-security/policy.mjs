const HOST = 'mta-sts.weownit.net';
const PATH = '/.well-known/mta-sts.txt';
export const POLICY = 'version: STSv1\nmode: testing\nmx: *.mx.cloudflare.net\nmax_age: 86400\n';
export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.protocol !== 'https:' || url.hostname !== HOST || url.pathname !== PATH || url.search) return new Response('Not found', { status: 404 });
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    return new Response(request.method === 'HEAD' ? null : POLICY, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
  },
};
