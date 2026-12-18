const SOCIAL_OR_DIRECTORY_DOMAINS = [
  'instagram.com',
  'facebook.com',
  'justdial.com',
  'sulekha.com',
  'indiamart.com',
  'linktr.ee',
  'wa.me',
  'yelp.com',
  'google.com',
  'business.site'
];

function calculateOpportunityScore(rating, reviews, status) {
  let score = 45;
  if (status === 'No Website Found') score += 32;
  else if (status === 'Social / Directory Only') score += 24;
  else if (status === 'Unsecured HTTP') score += 16;

  if (rating >= 4.5) score += 12;
  else if (rating >= 4.0) score += 8;

  if (reviews >= 100) score += 10;
  else if (reviews >= 30) score += 6;

  return Math.min(99, score);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { city = 'Greater Noida', niche = 'Interior Designers' } = req.body || {};
  const apiKey = (process.env.GOOGLE_PLACES_API_KEY || '').trim();

  if (!apiKey) {
    return res.status(200).json({
      source: 'Fallback Dataset (Add GOOGLE_PLACES_API_KEY in Vercel)',
      live: false,
      leads: []
    });
  }

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber'
      },
      body: JSON.stringify({
        textQuery: `${niche} in ${city}`,
        pageSize: 20,
        languageCode: 'en'
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || 'Google Places API error',
        live: false,
        leads: []
      });
    }

    const leads = (data.places || [])
      .map((place) => {
        const rawUrl = (place.websiteUri || '').trim();
        const lowerUrl = rawUrl.toLowerCase();

        const isSocialOnly = SOCIAL_OR_DIRECTORY_DOMAINS.some((domain) =>
          lowerUrl.includes(domain)
        );
        const hasNoWebsite = !rawUrl;
        const isHttpOnly = lowerUrl.startsWith('http://');

        if (!hasNoWebsite && !isSocialOnly && !isHttpOnly) return null;

        const websiteStatus = hasNoWebsite
          ? 'No Website Found'
          : isSocialOnly
          ? 'Social / Directory Only'
          : 'Unsecured HTTP';

        const name = place.displayName?.text || 'Local Business';
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

        const rating = Number(place.rating || 4.5);
        const reviews = Number(place.userRatingCount || 25);

        return {
          id: place.id,
          name,
          slug,
          city,
          niche,
          area: place.formattedAddress || city,
          rating,
          reviews,
          phone: place.nationalPhoneNumber || '+91 98100 00000',
          existingUrl: rawUrl || null,
          websiteStatus,
          score: calculateOpportunityScore(rating, reviews, websiteStatus),
          reason: hasNoWebsite
            ? `${rating}★ rating with ${reviews} reviews, yet zero website link on Google Maps—losing high-intent local search traffic.`
            : isSocialOnly
            ? `Sends Google Maps visitors to a third-party link (${rawUrl}) instead of an owned domain.`
            : `Website loads over unencrypted HTTP without SSL—causing mobile security warnings.`
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    return res.status(200).json({
      source: 'Live Google Places API (New)',
      live: true,
      leads
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Failed to query Google Places API',
      details: err.message
    });
  }
}
