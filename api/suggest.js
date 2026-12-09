import { MONTHS, SUN, suggest } from '../lib/plants.js';

// GET /api/suggest?month=1-12&sun=full|partial|low
export default function handler(req, res) {
  const params = new URL(req.url, 'http://localhost').searchParams;
  const month = Number(params.get('month'));
  const sun = String(params.get('sun') || '');

  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (!Number.isInteger(month) || month < 1 || month > 12 || !SUN[sun]) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Use ?month=1-12&sun=full|partial|low' }));
    return;
  }

  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  res.statusCode = 200;
  res.end(JSON.stringify({
    month: MONTHS[month - 1],
    sun: { id: sun, ...SUN[sun] },
    plants: suggest(month, sun),
  }));
}
