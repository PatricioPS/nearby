const ALLOWED_RADII = new Set([5, 10, 25]);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to search nearby events.' });
  }

  const { latitude, longitude, radius } = req.body || {};
  if (
    !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
    !Number.isFinite(longitude) || longitude < -180 || longitude > 180 ||
    !ALLOWED_RADII.has(radius)
  ) {
    return res.status(400).json({ error: 'Location or search radius is invalid.' });
  }

  const apiKey = process.env.TICKETMASTER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Live events are not configured yet.' });
  }

  const params = new URLSearchParams({
    apikey: apiKey,
    latlong: `${latitude},${longitude}`,
    radius: String(radius),
    unit: 'km',
    sort: 'date,asc',
    size: '50'
  });

  let upstream;
  try {
    upstream = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`, {
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    return res.status(502).json({ error: 'The events provider could not be reached. Try again.' });
  }

  if (!upstream.ok) {
    return res.status(upstream.status === 429 ? 503 : 502)
      .json({ error: 'The events provider is temporarily unavailable. Try again.' });
  }

  let payload;
  try {
    payload = await upstream.json();
  } catch {
    return res.status(502).json({ error: 'The events provider returned an invalid response.' });
  }

  const events = (payload._embedded?.events || []).flatMap(event => {
    const venue = event._embedded?.venues?.[0];
    const rawLatitude = venue?.location?.latitude;
    const rawLongitude = venue?.location?.longitude;
    if (event.id == null || rawLatitude == null || rawLongitude == null) return [];
    const latitude = Number(rawLatitude);
    const longitude = Number(rawLongitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];

    const eventUrl = typeof event.url === 'string' ? event.url : '';
    let safeUrl = '';
    try {
      if (new URL(eventUrl).protocol === 'https:') safeUrl = eventUrl;
    } catch {}

    const start = event.dates?.start;
    const dateLabel = start?.dateTime ||
      [start?.localDate, start?.localTime].filter(Boolean).join(' · ') ||
      'Date to be announced';
    const range = event.priceRanges?.[0];
    const price = range && Number.isFinite(range.min)
      ? `From ${range.min}${Number.isFinite(range.max) && range.max !== range.min ? `–${range.max}` : ''} ${range.currency || ''}`.trim()
      : '';

    return [{
      id: String(event.id),
      name: String(event.name || 'Untitled event'),
      url: safeUrl,
      venue: String(venue.name || 'Venue'),
      city: String(venue.city?.name || ''),
      dateLabel,
      price,
      latitude,
      longitude
    }];
  });

  return res.status(200).json({ events });
};
