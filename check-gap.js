const SOCIAL_DOMAINS = [
  'instagram.com',
  'facebook.com',
  'justdial.com',
  'sulekha.com',
  'indiamart.com',
  'linktr.ee',
  'wa.me',
  'business.site'
];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const rawInput = ((req.body && req.body.url) || '').trim();

  if (!rawInput) {
    return res.status(200).json({
      score: 96,
      grade: 'CRITICAL GAP',
      hasSsl: false,
      isSocial: false,
      isReachable: false,
      responseMs: 0,
      hasMobileViewport: false,
      summary: 'No website URL found. This business is completely invisible to direct Google organic searches.',
      pitchAngle: 'Pitch a clean 5-page portfolio with Google Maps integration and direct WhatsApp booking.'
    });
  }

  const normalized = /^https?:\/\//i.test(rawInput) ? rawInput : `https://${rawInput}`;
  const lower = normalized.toLowerCase();
  const isSocial = SOCIAL_DOMAINS.some((d) => lower.includes(d));

  if (isSocial) {
    return res.status(200).json({
      score: 90,
      grade: 'SOCIAL REDIRECT ONLY',
      hasSsl: true,
      isSocial: true,
      isReachable: true,
      responseMs: 0,
      hasMobileViewport: true,
      summary: 'Google Maps redirects customers to a third-party social or directory profile instead of an owned domain.',
      pitchAngle: 'Show how an owned domain (.in / .com) ranks higher on Google and keeps competitors off their listing.'
    });
  }

  const hasSsl = lower.startsWith('https://');
  const start = Date.now();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const response = await fetch(normalized, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'LocalScout-GapAuditor/2.0' }
    });
    clearTimeout(timer);

    const responseMs = Date.now() - start;
    const html = (await response.text()).slice(0, 12000).toLowerCase();
    const hasMobileViewport = html.includes('name="viewport"') || html.includes("name='viewport'");
    const isOk = response.status >= 200 && response.status < 400;

    let score = 20;
    if (!isOk) score += 60;
    if (!hasSsl) score += 30;
    if (!hasMobileViewport) score += 20;
    if (responseMs > 2000) score += 15;
    score = Math.min(98, score);

    const grade = !isOk
      ? 'BROKEN WEBSITE'
      : score >= 70
      ? 'HIGH OPPORTUNITY'
      : score >= 45
      ? 'NEEDS UPGRADE'
      : 'STRONG SITE';

    return res.status(200).json({
      score,
      grade,
      statusCode: response.status,
      hasSsl,
      isSocial: false,
      isReachable: isOk,
      responseMs,
      hasMobileViewport,
      summary: !isOk
        ? `Returned HTTP ${response.status}. Visitors see an error page instead of the business.`
        : !hasSsl
        ? 'Loads over unencrypted HTTP without SSL—mobile browsers show a "Not Secure" warning.'
        : !hasMobileViewport
        ? `Reachable (${responseMs}ms), but missing mobile viewport meta tag—looks broken on phones.`
        : `Active site responded in ${responseMs}ms with HTTPS${hasMobileViewport ? ' and mobile viewport' : ''}.`,
      pitchAngle: !isOk
        ? 'Send a live 4-second preview replacing their broken link.'
        : !hasSsl || !hasMobileViewport
        ? 'Pitch a modern mobile-first redesign with SSL and WhatsApp booking.'
        : 'Skip cold outreach or pitch SEO & speed optimization instead.'
    });
  } catch {
    return res.status(200).json({
      score: 94,
      grade: 'UNREACHABLE / DEAD',
      hasSsl,
      isSocial: false,
      isReachable: false,
      responseMs: Date.now() - start,
      hasMobileViewport: false,
      summary: 'Domain timed out or failed to connect. Customers clicking their Google Maps website button hit a dead link.',
      pitchAngle: 'High-urgency pitch: show them the broken link screenshot alongside your 4-second demo.'
    });
  }
}
