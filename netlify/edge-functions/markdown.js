const HOMEPAGE_MARKDOWN = `---
title: "Lightin Up Utah - Professional LED Car Lighting Installation"
description: "Professional LED car lighting installation services in Salt Lake City, Utah. Custom LED systems, headlights, interior lighting, and underglow installations."
url: https://lightinuputah.com/
---

# Professional LED Car Lighting Installation in Salt Lake City, Utah

Lightin' Up Utah installs custom automotive LED lighting—including starlight headliners, custom headlights, interior ambient lighting, full LED systems, and legal underglow—for cars, trucks, and SUVs across Salt Lake City and the Wasatch Front, with 4 custom service packages and free quotes in 2026.

Offering 4 custom LED service packages—installed to 2026 Utah Code §41-6a-1616 road-legal guidelines—with free quotes in Salt Lake City.

## About Lightin' Up Utah

We are Lightin' Up Utah! Vehicle lighting installers in Salt Lake City, Utah specializing in full LED systems, headlights, interior lighting, underglow, and everything in between.

- [Services](https://lightinuputah.com/#services)
- [Gallery](https://lightinuputah.com/#gallery)
- [Contact](https://lightinuputah.com/#contact)
- [Utah LED Legality Disclaimer](https://lightinuputah.com/#legality)

## Our Services

### [Full LED Systems](https://lightinuputah.com/full-led-systems/)

Complete LED lighting system installations for your vehicle.

### [Headlights](https://lightinuputah.com/custom-headlights/)

Custom headlight modifications and LED upgrades.

### [Starlights/Interior Lights](https://lightinuputah.com/starlight-headliners/)

Interior lighting solutions including starlight headliners and ambient cabin lighting.

### [Underglow/Exterior Lights](https://lightinuputah.com/underglow-exterior-lights/)

Exterior lighting including underglow and accent lighting.

## Gallery

Check out our latest custom automotive LED lighting installations across Salt Lake City, Utah, including fiber-optic starlight headliners, custom RGB headlights, interior ambient lighting kits, full vehicle LED systems, and exterior underglow at [lightinuputah.com/#gallery](https://lightinuputah.com/#gallery).

## Get In Touch

Ready to light up your ride? Send us a message or request a quote.

- **Location:** Salt Lake City, Utah
- **Email:** info@lightinuputah.com
- **Instagram:** [@lightinuputah](https://www.instagram.com/lightinuputah/)
- **Website:** [https://lightinuputah.com/#contact](https://lightinuputah.com/#contact)

## Is underglow or LED lighting on my vehicle legal?

LED underglow, accent lights, and interior lighting on your vehicle are **not specifically banned** in Utah. Under [Utah Code §41-6a-1616](https://le.utah.gov/xcode/Title41/Chapter6A/41-6a-S1616.html), the law prohibits certain colors and flashing lights on non-emergency vehicles, but there is no specific prohibition against underglow or LED accent lighting on cars and trucks. See the full [Utah LED Lighting Laws](https://lightinuputah.com/utah-led-lighting-laws/) guide for more details.

### Restricted on Non-Emergency Vehicles

- **Red and blue lights** — reserved for emergency vehicles.
- **Flashing, rotating, or strobing lights** — not permitted while driving on public roads.
- **Lights that impersonate emergency vehicles** — any configuration that could be mistaken for law enforcement or emergency services.

### Tips for Staying Legal

- Avoid **red and blue** colors on exterior lighting.
- Turn off any **flashing or strobing modes** while driving on public roads.
- Keep underglow and accent lights in **legal colors** like green, white, amber, or purple.
- Make sure your lighting **does not obstruct** required vehicle lights (headlights, brake lights, turn signals).

*Disclaimer: This information is provided for general reference only and does not constitute legal advice. Laws can change — always verify current regulations with local authorities.*

## Service & Guide Pages

- [Full LED Systems](https://lightinuputah.com/full-led-systems/)
- [Custom Headlights](https://lightinuputah.com/custom-headlights/)
- [Starlight Headliners](https://lightinuputah.com/starlight-headliners/)
- [Underglow & Exterior Lights](https://lightinuputah.com/underglow-exterior-lights/)
- [Utah LED Lighting Laws](https://lightinuputah.com/utah-led-lighting-laws/)
`;

function parseAcceptQuality(acceptHeader) {
  if (!acceptHeader) {
    return { md: 0, html: 0 };
  }

  let md = 0;
  let html = 0;
  const parts = acceptHeader.split(',');

  for (const rawPart of parts) {
    const [rawType, ...params] = rawPart.trim().split(';');
    const mediaType = (rawType || '').trim().toLowerCase();
    let q = 1.0;

    for (const param of params) {
      const [key, val] = param.trim().split('=');
      if (key && key.toLowerCase() === 'q' && val !== undefined) {
        const parsed = Number.parseFloat(val);
        if (!Number.isNaN(parsed)) {
          q = parsed;
        }
      }
    }

    if (mediaType === 'text/markdown' || mediaType === 'text/x-markdown') {
      md = Math.max(md, q);
    } else if (mediaType === 'text/html' || mediaType === 'application/xhtml+xml') {
      html = Math.max(html, q);
    }
  }

  return { md, html };
}

export default async function handler(request, context) {
  const method = request.method ? request.method.toUpperCase() : 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    return context.next();
  }

  const acceptHeader = request.headers.get('accept') || '';
  const { md, html } = parseAcceptQuality(acceptHeader);

  if (md > 0 && md >= html) {
    const estimatedTokens = Math.ceil(HOMEPAGE_MARKDOWN.length / 4);
    return new Response(method === 'HEAD' ? null : HOMEPAGE_MARKDOWN, {
      status: 200,
      headers: {
        'content-type': 'text/markdown; charset=utf-8',
        'vary': 'Accept',
        'cache-control': 'public, max-age=0, must-revalidate',
        'x-markdown-tokens': String(estimatedTokens),
        'link': '</llms.txt>; rel="describedby"; type="text/markdown"',
      },
    });
  }

  return context.next();
}
