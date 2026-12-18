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

async function fetchPlacesBatch({ textQuery, apiKey, maxCount = 20, pageToken = null }) {
  const body = {
    textQuery,
    pageSize: Math.min(20, maxCount),
    languageCode: 'en'
  };
  if (pageToken) body.pageToken = pageToken;

  const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask':
        'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.internationalPhoneNumber,nextPageToken'
    },
    body: JSON.stringify(body)
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || `Google Places API error (${response.status})`);
  }
  return data;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { city = '', niche = '', targetCount = 20, includeAll = false } = req.body || {};
  const apiKey = (process.env.GOOGLE_PLACES_API_KEY || '').trim();

  if (!apiKey) {
    return res.status(400).json({
      error: 'GOOGLE_PLACES_API_KEY is missing in Vercel Environment Variables.',
      live: false,
      leads: []
    });
  }

  if (!city.trim() || !niche.trim()) {
    return res.status(400).json({
      error: 'Please enter both a business category and a city/state/country.',
      live: false,
      leads: []
    });
  }

  const desiredTotal = Math.min(100, Math.max(10, Number(targetCount) || 20));
  const seenIds = new Set();
  const rawPlaces = [];

  try {
    // Queries used to bypass Google's 60-result per-query ceiling when user picks 100
    const queries =
      desiredTotal > 60
        ? [
            `${niche.trim()} in ${city.trim()}`,
            `best ${niche.trim()} in ${city.trim()}`,
            `top rated ${niche.trim()} in ${city.trim()}`
          ]
        : [`${niche.trim()} in ${city.trim()}`];

    for (const q of queries) {
      if (rawPlaces.length >= desiredTotal) break;

      let nextToken = null;
      let page = 0;

      while (page < 3 && rawPlaces.length < desiredTotal) {
        const remaining = desiredTotal - rawPlaces.length;
        const data = await fetchPlacesBatch({
          textQuery: q,
          apiKey,
          maxCount: remaining,
          pageToken: nextToken
        });

        const places = data.places || [];
        for (const p of places) {
          if (p.id && !seenIds.has(p.id)) {
            seenIds.add(p.id);
            rawPlaces.push(p);
          }
        }

        nextToken = data.nextPageToken || null;
        page += 1;
        if (!nextToken) break;
      }
    }

    const leads = rawPlaces
      .map((place) => {
        const rawUrl = (place.websiteUri || '').trim();
        const lowerUrl = rawUrl.toLowerCase();

        const isSocialOnly = SOCIAL_OR_DIRECTORY_DOMAINS.some((domain) =>
          lowerUrl.includes(domain)
        );
        const hasNoWebsite = !rawUrl;
        const isHttpOnly = lowerUrl.startsWith('http://');

        if (!includeAll && !hasNoWebsite && !isSocialOnly && !isHttpOnly) return null;

        const websiteStatus = hasNoWebsite
          ? 'No Website Found'
          : isSocialOnly
          ? 'Social / Directory Only'
          : isHttpOnly
          ? 'Unsecured HTTP'
          : 'Active Website';

        const name = place.displayName?.text || 'Local Business';
        const slug = name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

        const rating = Number(place.rating || 0);
        const reviews = Number(place.userRatingCount || 0);
        const phone = place.internationalPhoneNumber || place.nationalPhoneNumber || '';

        return {
          id: place.id,
          name,
          slug,
          city: city.trim(),
          niche: niche.trim(),
          area: place.formattedAddress || city.trim(),
          rating,
          reviews,
          phone,
          existingUrl: rawUrl || null,
          websiteStatus,
          score: calculateOpportunityScore(rating, reviews, websiteStatus),
          reason: hasNoWebsite
            ? `${rating || 'Unrated'}★ rating with ${reviews} reviews, yet no website link on Google Maps—losing high-intent search traffic.`
            : isSocialOnly
            ? `Sends Google Maps visitors to a third-party link (${rawUrl}) instead of an owned domain.`
            : isHttpOnly
            ? `Website loads over unencrypted HTTP without SSL—causing mobile security warnings.`
            : `Has an active website (${rawUrl}). Audit it for speed, SSL, and mobile conversion.`
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    return res.status(200).json({
      source: 'Live Google Places API (New)',
      live: true,
      targetCount: desiredTotal,
      totalScanned: rawPlaces.length,
      leads
    });
  } catch (err) {
    return res.status(500).json({
      error: `Failed to query Google Places API: ${err.message}`,
      live: false,
      leads: []
    });
  }
}
