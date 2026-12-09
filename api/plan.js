import { parsePlanQuery, plan } from '../lib/plan.js';

// GET /api/plan?month=1-12&sun=full|partial|low&space=roof|balcony&area=m²&garden=m²&goal=food|cool|both
export default function handler(req, res) {
  const input = parsePlanQuery(new URL(req.url, 'http://localhost').searchParams);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (!input) {
    res.statusCode = 400;
    res.end(JSON.stringify({
      error: 'Use ?month=1-12&sun=full|partial|low&space=roof|balcony&area=1-1000&garden=m²&goal=food|cool|both',
    }));
    return;
  }

  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
  res.statusCode = 200;
  res.end(JSON.stringify(plan(input)));
}
