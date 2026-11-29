import { createHmac, randomBytes } from 'node:crypto';
import { forX } from '../compose.mjs';

const ENDPOINT = 'https://api.x.com/2/tweets';

const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

/** OAuth 1.0a header (user context). JSON bodies are not part of the signature. */
function oauthHeader(method, url, env) {
  const oauth = {
    oauth_consumer_key: env.X_API_KEY,
    oauth_nonce: randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: env.X_ACCESS_TOKEN,
    oauth_version: '1.0',
  };
  const params = Object.keys(oauth)
    .sort()
    .map((k) => `${enc(k)}=${enc(oauth[k])}`)
    .join('&');
  const base = [method.toUpperCase(), enc(url), enc(params)].join('&');
  const key = `${enc(env.X_API_SECRET)}&${enc(env.X_ACCESS_SECRET)}`;
  oauth.oauth_signature = createHmac('sha1', key).update(base).digest('base64');
  return 'OAuth ' + Object.keys(oauth).map((k) => `${enc(k)}="${enc(oauth[k])}"`).join(', ');
}

/** Posts to X (Twitter) with the v2 API. Needs a developer app with write access. */
export default {
  id: 'x',
  label: 'X',
  secrets: ['X_API_KEY', 'X_API_SECRET', 'X_ACCESS_TOKEN', 'X_ACCESS_SECRET'],
  preview: (post) => forX(post),
  async send(post, env) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { Authorization: oauthHeader('POST', ENDPOINT, env), 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: forX(post) }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`X: ${res.status} ${JSON.stringify(json)}`);
    return { id: json.data?.id };
  },
};
