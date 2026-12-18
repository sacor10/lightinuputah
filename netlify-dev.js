const express = require('express');
const fs = require('fs');
const path = require('path');
const compression = require('compression');
const helmet = require('helmet');
const { handler: contactHandler } = require('./netlify/functions/contact');
const { handler: searchHandler } = require('./netlify/functions/search');

const app = express();
const PORT = process.env.PORT || 8888;

const CSP_POLICY =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://www.googletagmanager.com https://www.google-analytics.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self' https://cdn.contentful.com https://api.contentful.com https://images.ctfassets.net https://www.google.com https://www.gstatic.com https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://*.google-analytics.com https://*.analytics.google.com; frame-src 'self' https://www.google.com https://recaptcha.google.com https://www.recaptcha.net; frame-ancestors *; object-src 'none'; base-uri 'self'; form-action 'self';";

function parseAcceptQuality(acceptHeader) {
  if (!acceptHeader) return { md: 0, html: 0 };
  let md = 0;
  let html = 0;
  for (const rawPart of acceptHeader.split(',')) {
    const [rawType, ...params] = rawPart.trim().split(';');
    const mediaType = (rawType || '').trim().toLowerCase();
    let q = 1.0;
    for (const param of params) {
      const [key, val] = param.trim().split('=');
      if (key && key.toLowerCase() === 'q' && val !== undefined) {
        const parsed = Number.parseFloat(val);
        if (!Number.isNaN(parsed)) q = parsed;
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

async function invokeNetlifyFunction(fnHandler, req, res) {
  try {
    const hasBody = ['POST', 'PUT', 'PATCH', 'QUERY'].includes(req.method.toUpperCase());
    const body = hasBody
      ? (typeof req.body === 'string' ? req.body : JSON.stringify(req.body))
      : null;

    const event = {
      httpMethod: req.method,
      path: req.path,
      queryStringParameters: req.query,
      headers: req.headers,
      body,
    };

    const result = await fnHandler(event, {});
    Object.keys(result.headers || {}).forEach((key) => {
      res.setHeader(key, result.headers[key]);
    });

    res.status(result.statusCode).send(result.body);
  } catch (error) {
    console.error('Function error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// Parse JSON and plain text bodies
app.use(express.json());
app.use(express.text({ type: 'text/plain' }));

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Use explicit CSP matching netlify.toml
  xFrameOptions: false, // Allow the site to be embedded in iframes on any origin
}));

// Security headers matching netlify.toml
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', CSP_POLICY);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

// Compression middleware
app.use(compression());

// Serve Netlify Functions
app.all('/.netlify/functions/contact', (req, res) => invokeNetlifyFunction(contactHandler, req, res));
app.all(['/.well-known/search', '/.netlify/functions/search'], (req, res) => invokeNetlifyFunction(searchHandler, req, res));

// Support Accept: text/markdown negotiation on /
app.use('/', (req, res, next) => {
  if (req.path !== '/') return next();
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  res.setHeader('Vary', 'Accept');
  res.setHeader('Link', '</llms.txt>; rel="describedby"; type="text/markdown"');

  const { md, html } = parseAcceptQuality(req.headers.accept || '');
  if (md > 0 && md >= html) {
    const mdPath = path.join(__dirname, 'build', 'index.md');
    if (fs.existsSync(mdPath)) {
      const content = fs.readFileSync(mdPath, 'utf8');
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.setHeader('X-Markdown-Tokens', String(Math.ceil(content.length / 4)));
      return res.status(200).send(req.method === 'HEAD' ? '' : content);
    }
  }
  return next();
});

// Explicit headers for agent discovery files
app.use('/llms.txt', (req, res, next) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  next();
});

app.use('/index.md', (req, res, next) => {
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  next();
});

// Cache static assets
app.use('/static', (req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  next();
});

// Cache images
app.use(/\.(png|jpg|jpeg|gif|svg|ico)$/, (req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=31536000');
  next();
});

// Don't cache HTML files
app.use(/\.html$/, (req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  next();
});

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'build')));

// Return HTTP 404 + noindex for unknown routes (matching netlify.toml)
app.use((req, res) => {
  res.status(404);
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  const notFoundPath = path.join(__dirname, 'build', '404.html');
  if (fs.existsSync(notFoundPath)) {
    return res.sendFile(notFoundPath);
  }
  return res.send('Not Found');
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).send('Internal server error');
});

app.listen(PORT, () => {
  console.log(`Netlify dev server running on port ${PORT}`);
  console.log(`Serving static files from: ${path.join(__dirname, 'build')}`);
  console.log(`Netlify Functions available at: http://localhost:${PORT}/.netlify/functions/contact`);
});