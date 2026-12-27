# weownit.net DNS and email security rollout

Status: prepared only; no production DNS records or Worker routes changed by this PR. Baseline: assets/webcheck-weownit-snapshot.json, 17 Dec 2026 08:34 UTC. Cloudflare Email Routing MX, SPF softfail, DMARC quarantine, DNSSEC validated. Resend newsletter configuration is documented; actual senders and routing rules require owner verification.

## Preflight (owner/operator)
- Export Cloudflare DNS records privately; record existing certificate orders, custom hostnames, Worker routes and DNS records. Do not publish the backup or secrets.
- Verify the live MX set is exclusively Cloudflare Email Routing and that mta-sts.weownit.net has no existing DNS or Worker binding; verify no existing Worker named weownit-mta-sts-testing. Stop on conflicts or non-Cloudflare MX.
- Verify the routing destination for tlsrpt@weownit.net is monitored and accepts JSON/gzip reports. Create a dedicated Email Routing rule if necessary and send an inbound test. Never change MX.
- Verify certificate issuers and renewal requirements for apex, www, checkout, ServiceWatch and other subdomains, including any external SaaS CNAMEs and wildcard certificates.

## CAA
After the CA inventory is complete, add apex CAA flag 0 for each required CA and for issue / issuewild where required. Candidate set for Cloudflare and GitHub Pages:
- letsencrypt.org
- pki.goog; cansignhttpexchanges=yes
- ssl.com
- sectigo.com

Cloudflare automatically supplements CAA for Universal SSL when any CAA is configured; do not assume the same for advanced or third-party certificates. Include other verified issuers or defer. Check DNS answers and certificate status after each change. Preserve other existing DNS records. Roll back only the CAA records created for this change if certificate eligibility or renewal fails.

## TLS-RPT and MTA-STS testing
Once tlsrpt@weownit.net is verified, create TXT _smtp._tls with value:
`v=TLSRPTv1; rua=mailto:tlsrpt@weownit.net` (TTL Auto).
Do not publish if the destination is unverified.

The Worker is isolated: no bindings, secrets, fetches to third parties or apex routes. Test locally from repository root:
```sh
node --test mail-security/policy.test.mjs
```
After the preflight, deploy from an authenticated Cloudflare CLI session:
```sh
npm ci --prefix payments
payments/node_modules/.bin/wrangler deploy --config mail-security/wrangler.json
```
Verify HTTPS without ignoring certificate errors or following redirects:
```sh
curl -fsS https://mta-sts.weownit.net/.well-known/mta-sts.txt
```
Confirm HTTP 200, text/plain, exact testing policy, valid certificate, no redirects and no challenge. If endpoint is not ready, do not publish the DNS marker. Once ready, add TXT _mta-sts with value `v=STSv1; id=20261217T01` (use a unique alphanumeric ID; TTL Auto). Do not use the Cloudflare-managed CNAME during testing, because it advertises enforcement.
Verify using authoritative DNS and public validating resolvers; send inbound mail and check the report mailbox. Monitor TLS-RPT for a few weeks with representative traffic; no reports is not evidence of success. Only then change mode to enforce and publish a fresh policy ID. Keep max_age 86400 for initial rollout. If rollback is needed after enforcement, serve mode:none and publish a new ID; retain the HTTPS endpoint until the previous policy cache lifetime expires. During testing, revert only the new marker, reporting record/rule and dedicated Worker if needed.

## SPF
Keep the existing `v=spf1 include:_spf.mx.cloudflare.net ~all` until the sender inventory is verified, including envelope-from names used by Cloudflare, Resend, contact, newsletter, and purchase emails. Check actual message Authentication-Results and recursive SPF DNS lookup count (max 10). Cloudflare's default softfail is supported; hardfail is not mandatory. If every authorized sender is covered and test messages pass SPF/DKIM/DMARC, change only the existing record's final mechanism to -all, where appropriate and not provider-managed/locked. Restore the exact previous TXT on regressions. Do not add a second SPF record or change provider-managed records without understanding routing implications.

## Acceptance
Recheck CAA (including inheritance and CNAMEs), DNSSEC, apex and production HTTPS, actual mail delivery, SPF/DKIM/DMARC alignment, policy HTTPS, TXT markers and reporting delivery. Run the existing Web-Check refresh only after real public DNS updates. MTA-STS testing and SPF softfail may legitimately still be review items. Never edit the snapshot to fabricate a pass.

References:
- https://developers.cloudflare.com/email-service/configuration/mta-sts/
- https://developers.cloudflare.com/ssl/edge-certificates/caa-records/
- https://developers.cloudflare.com/email-service/reference/troubleshooting/
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages

## GitHub Actions option
After merge, open Actions → Mail security rollout → Run workflow on main. Choose inventory first (read-only; no private DNS values printed). Existing protected Cloudflare credentials must have zone/DNS read and Worker read access. For deploy-testing, confirm the owner preflight after privately backing up DNS, reviewing certificate/hostname inventory and verifying that the host is unused. The action fails closed on detected conflicts and deploys only the dedicated testing Worker, without publishing any TXT marker, modifying SPF/CAA or creating report routing. If deployment succeeds but HTTPS validation fails, stop and inspect the new dedicated Worker; do not publish the marker until verified. The token must also have the required Worker/custom-domain write permissions. No new credential values should be pasted into a chat or public log.
