const PASSAGES = [
  {
    url: 'https://lightinuputah.com/',
    title: "Lightin' Up Utah — Custom LED Car Lighting Installation in Salt Lake City, Utah",
    keywords: ['lightin up utah', 'lightinuputah', 'led', 'car', 'vehicle', 'automotive', 'salt lake city', 'utah', 'wasatch front', 'installation', 'installer', 'cars', 'trucks', 'suvs', 'custom', 'overview'],
    body: [
      "### Professional LED Car Lighting Installation in Salt Lake City, Utah",
      "",
      "Lightin' Up Utah installs custom automotive LED lighting—including starlight headliners, custom headlights, interior ambient lighting, full LED systems, and legal underglow—for cars, trucks, and SUVs across Salt Lake City and the Wasatch Front, with 4 custom service packages and free quotes in 2026.",
      "",
      "We are vehicle lighting installers specializing in full LED systems, headlights, interior lighting, underglow, and everything in between."
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/#services',
    title: 'Our Services — Full LED Systems, Headlights, Starlights & Underglow',
    keywords: ['services', 'full led systems', 'headlights', 'starlights', 'starlight headliner', 'interior lights', 'underglow', 'exterior lights', 'custom', 'upgrades', 'installations'],
    body: [
      '### Our Services',
      '',
      '- **Full LED Systems**: Complete LED lighting system installations for your vehicle.',
      '- **Headlights**: Custom headlight modifications and LED upgrades.',
      '- **Starlights/Interior Lights**: Interior lighting solutions including starlight headliners and ambient cabin lighting.',
      '- **Underglow/Exterior Lights**: Exterior lighting including underglow and accent lighting.'
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/starlight-headliners/',
    title: 'Starlight Headliners & Interior Ambient LED Lighting',
    keywords: ['starlight', 'starlights', 'headliner', 'headliners', 'interior', 'cabin', 'ambient', 'fiber optic', 'stars', 'roof', 'footwell'],
    body: [
      '### Starlights & Interior Lights',
      '',
      "Lightin' Up Utah installs custom interior lighting solutions in Salt Lake City, Utah, including fiber-optic starlight headliners and interior ambient LED lighting packages tailored to cars, trucks, and SUVs."
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/full-led-systems/',
    title: 'Full LED System Installations',
    keywords: ['full led', 'led systems', 'complete led', 'full vehicle', 'package', 'interior', 'exterior'],
    body: [
      '### Full LED Systems',
      '',
      "We install complete vehicle LED lighting systems combining interior ambient lighting, headlights, and exterior accents across Salt Lake City and the Wasatch Front."
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/custom-headlights/',
    title: 'Custom Headlights & LED Upgrades',
    keywords: ['headlight', 'headlights', 'retrofits', 'halos', 'rgb', 'drl', 'beam', 'upgrade'],
    body: [
      '### Custom Headlights',
      '',
      "We perform custom headlight modifications and LED upgrades for cars, trucks, and SUVs in Salt Lake City and across the Wasatch Front."
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/underglow-exterior-lights/',
    title: 'Underglow & Exterior Accent Lighting Installation',
    keywords: ['underglow', 'exterior', 'accent', 'underbody', 'chassis', 'wheel well', 'rock lights', 'rgbw'],
    body: [
      '### Underglow & Exterior Lights',
      '',
      "Custom exterior LED lighting installations including underbody underglow kits and exterior accent lighting configured for clean mounting, weather resistance, and compliance with Utah road laws."
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/utah-led-lighting-laws/',
    title: 'Is underglow or LED lighting on my vehicle legal in Utah? (Utah Code §41-6a-1616)',
    keywords: ['legal', 'legality', 'law', 'utah code', '41-6a-1616', 'underglow', 'red', 'blue', 'flashing', 'strobing', 'emergency', 'colors', 'green', 'white', 'amber', 'purple', 'disclaimer', 'statute', 'banned', 'allowed'],
    body: [
      '### Is underglow or LED lighting on my vehicle legal?',
      '',
      'LED underglow, accent lights, and interior lighting on your vehicle are **not specifically banned** in Utah. Under **Utah Code §41-6a-1616** (https://le.utah.gov/xcode/Title41/Chapter6A/41-6a-S1616.html), the law prohibits certain colors and flashing lights on non-emergency vehicles, but there is no specific prohibition against underglow or LED accent lighting on cars and trucks.',
      '',
      '**Restricted on Non-Emergency Vehicles:**',
      '- Red and blue lights — reserved for emergency vehicles',
      '- Flashing, rotating, or strobing lights — not permitted while driving on public roads',
      '- Lights that impersonate emergency vehicles',
      '',
      '**Tips for Staying Legal:**',
      '- Avoid red and blue colors on exterior lighting',
      '- Turn off any flashing or strobing modes while driving on public roads',
      '- Keep underglow and accent lights in legal colors like green, white, amber, or purple',
      '- Make sure your lighting does not obstruct required vehicle lights (headlights, brake lights, turn signals)'
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/#gallery',
    title: 'Installation Gallery',
    keywords: ['gallery', 'photos', 'pictures', 'examples', 'work', 'portfolio', 'builds', 'projects'],
    body: [
      '### Gallery',
      '',
      'View completed custom automotive LED lighting projects from Salt Lake City, Utah at https://lightinuputah.com/#gallery, filterable by Full LED Systems, Headlights, Starlights/Interior Lights, and Underglow/Exterior Lights.'
    ].join('\n'),
  },
  {
    url: 'https://lightinuputah.com/#contact',
    title: "Contact Information & Free Quotes — Lightin' Up Utah",
    keywords: ['contact', 'quote', 'estimate', 'price', 'pricing', 'cost', 'email', 'instagram', 'dm', 'message', 'location', 'salt lake city', 'utah', 'book', 'appointment'],
    body: [
      '### Get In Touch',
      '',
      'Ready to light up your ride? Request an estimate via the quote form at https://lightinuputah.com/#contact or reach us directly:',
      '- **Location:** Salt Lake City, Utah',
      '- **Email:** info@lightinuputah.com',
      '- **Instagram:** @lightinuputah (https://www.instagram.com/lightinuputah/)'
    ].join('\n'),
  },
];

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'do', 'does',
  'for', 'from', 'how', 'i', 'in', 'is', 'it', 'me', 'my', 'of', 'on',
  'or', 'that', 'the', 'to', 'what', 'where', 'which', 'who', 'why', 'with', 'you', 'your',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function scorePassages(rawQuery) {
  const query = String(rawQuery || '').trim();
  if (!query) {
    return PASSAGES.slice(0, 3).map((passage, idx) => ({
      passage,
      score: Number((1 - idx * 0.1).toFixed(3)),
    }));
  }

  const allTokens = tokenize(query);
  const meaningful = allTokens.filter((t) => !STOP_WORDS.has(t));
  const tokens = meaningful.length > 0 ? meaningful : allTokens;
  const normalizedQuery = tokens.join(' ');

  const scored = PASSAGES.map((passage) => {
    const titleLower = passage.title.toLowerCase();
    const bodyLower = passage.body.toLowerCase();
    const keywordsLower = passage.keywords.join(' ').toLowerCase();

    let points = 0;

    if (normalizedQuery && (titleLower.includes(normalizedQuery) || bodyLower.includes(normalizedQuery))) {
      points += 5;
    }

    for (const token of tokens) {
      if (titleLower.includes(token)) points += 3;
      if (keywordsLower.includes(token)) points += 2.5;
      if (bodyLower.includes(token)) points += 1.5;
    }

    return { passage, points };
  }).filter((entry) => entry.points > 0);

  if (scored.length === 0) {
    return [];
  }

  const maxPoints = Math.max(...scored.map((entry) => entry.points));
  return scored
    .sort((a, b) => b.points - a.points)
    .slice(0, 5)
    .map((entry) => ({
      passage: entry.passage,
      score: Number((entry.points / maxPoints).toFixed(3)),
    }));
}

function extractQuery(event) {
  const params = event.queryStringParameters || {};
  if (typeof params.q === 'string' && params.q.trim()) {
    return params.q;
  }
  if (typeof params.query === 'string' && params.query.trim()) {
    return params.query;
  }

  if (event.body) {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : String(event.body);
    const trimmed = rawBody.trim();
    if (!trimmed) return '';

    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed.q === 'string') return parsed.q;
      if (typeof parsed.query === 'string') return parsed.query;
    } catch (_) {
      return trimmed;
    }
  }

  return '';
}

exports.handler = async (event) => {
  const method = (event.httpMethod || 'GET').toUpperCase();
  const baseHeaders = {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Allow': 'GET, HEAD, QUERY',
    'Accept-Query': 'text/plain, application/json',
    'Cache-Control': 'public, max-age=300',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, QUERY, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
  };

  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: baseHeaders, body: '' };
  }

  if (!['GET', 'HEAD', 'QUERY', 'POST'].includes(method)) {
    return {
      statusCode: 405,
      headers: baseHeaders,
      body: '# Method Not Allowed\n\nUse GET, HEAD, or QUERY with `?q={query}`.\n',
    };
  }

  const query = extractQuery(event);
  const results = scorePassages(query);

  let markdown;
  if (results.length === 0) {
    markdown = [
      '# Search results',
      '',
      `No matching passages found for \`${query.replace(/`/g, '')}\`.`,
      '',
      'Try searching for `services`, `starlight headliners`, `headlights`, `underglow`, `legal`, `gallery`, or `contact`, or read [llms.txt](https://lightinuputah.com/llms.txt).',
      '',
    ].join('\n');
  } else {
    const sections = results.map(
      ({ passage, score }) =>
        `## ${passage.url} (score: ${score.toFixed(3)})\n\n${passage.body}`
    );
    markdown = `# Search results\n\n${sections.join('\n\n')}\n`;
  }

  return {
    statusCode: 200,
    headers: baseHeaders,
    body: method === 'HEAD' ? '' : markdown,
  };
};
