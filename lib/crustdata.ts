const BASE = 'https://api.crustdata.com';
const KEY = process.env.CRUSTDATA_API_KEY!;

async function call(path: string, body: unknown) {
  const r = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Token ${KEY}` },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

export const companySearch = (q: Record<string, unknown>) =>
  call('/company/search', q);
export const companyEnrich = (domains: string[]) =>
  call('/company/enrich', { domains });
export const personSearch = (q: Record<string, unknown>) =>
  call('/person/search', q);
export const webSearch = (query: string) =>
  call('/web/search', { query });
