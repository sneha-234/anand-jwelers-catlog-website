import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendDirectory = path.join(rootDirectory, 'dist', 'anand-jewels', 'browser');
const port = Number(process.env.PORT || 3000);
const app = express();

app.disable('x-powered-by');

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

const cmsOrigin = process.env.CMS_ORIGIN || 'http://localhost:4300';

async function publishedCollection(collection) {
  const result = await fetch(new URL(`/api/published/${collection}`, cmsOrigin), {
    signal: AbortSignal.timeout(4000)
  });
  if (!result.ok) throw new Error(`CMS returned ${result.status} for ${collection}.`);
  const entries = await result.json();
  if (!Array.isArray(entries)) throw new Error(`Invalid CMS response for ${collection}.`);
  return entries;
}

app.get('/api/homepage', async (_request, response) => {
  try {
    const [pages, banners, products, insights] = await Promise.all(
      ['homepage', 'banners', 'products', 'insights'].map(publishedCollection)
    );
    const page = pages[0];
    if (!page) return response.status(404).json({ error: 'The homepage has not been published.' });
    const productsBySlug = new Map(products.map((product) => [product.slug, product]));
    const picks = [...new Set(page.featuredSlugs.split(/\s*,\s*/).filter(Boolean))];
    response.set('Cache-Control', 'no-store').json({
      page,
      banners,
      featured: picks.map((slug) => productsBySlug.get(slug)).filter(Boolean),
      insight: insights.find((article) => article.slug === page.insightSlug) ?? null
    });
  } catch (error) {
    console.error('Could not load homepage content.', error);
    response.status(502).json({ error: 'Homepage content is temporarily unavailable.' });
  }
});

app.get('/api/about', async (_request, response) => {
  try {
    const [headings, intro, milestones, stories] = await Promise.all(
      ['aboutheadings', 'aboutintro', 'aboutgrowth', 'aboutstories'].map(publishedCollection)
    );
    if (!headings[0] || !intro[0]) return response.status(404).json({ error: 'The About page has not been published.' });
    response.set('Cache-Control', 'no-store').json({ headings: headings[0], intro: intro[0], milestones, stories });
  } catch (error) {
    console.error('Could not load About page content.', error);
    response.status(502).json({ error: 'About page content is temporarily unavailable.' });
  }
});

app.get('/api/catalogue', async (_request, response) => {
  try {
    const [pages, products] = await Promise.all(['collectionpages', 'products'].map(publishedCollection));
    const specificationFields = ['metal', 'purity', 'grossWeight', 'netWeight', 'stoneDetails'];
    response.set('Cache-Control', 'no-store').json({
      pages,
      products: products.map((product) => ({
        ...product,
        subcategory: product.subcategory || undefined,
        specifications: Object.fromEntries(specificationFields.map((field) => [
          field, product[field] || product.specifications?.[field]
        ]))
      }))
    });
  } catch (error) {
    console.error('Could not load catalogue content.', error);
    response.status(502).json({ error: 'Catalogue content is temporarily unavailable.' });
  }
});

app.get('/api/contact', async (_request, response) => {
  try {
    const [intro, details, enquiries, departments, showroomSettings, showrooms] = await Promise.all(
      ['contactintro', 'contactdetails', 'contactenquiries', 'contactdepartments', 'contactshowroom', 'showrooms']
        .map(publishedCollection)
    );
    if (!intro[0] || !details[0] || !enquiries[0] || !showroomSettings[0]) {
      return response.status(404).json({ error: 'The Contact page has not been published.' });
    }
    const showroom = showrooms.find((item) => item.id === showroomSettings[0].showroomId) ?? showrooms[0] ?? null;
    response.set('Cache-Control', 'no-store').json({
      intro: intro[0], details: details[0], enquiries: enquiries[0], departments, showroomSettings: showroomSettings[0], showroom
    });
  } catch (error) {
    console.error('Could not load Contact page content.', error);
    response.status(502).json({ error: 'Contact page content is temporarily unavailable.' });
  }
});

app.get('/api/live-rates/:metal', async (request, response) => {
  const upstreamPaths = {
    gold: 'gold-rates/latest',
    silver: 'silver-rates/latest'
  };
  const upstreamPath = upstreamPaths[request.params.metal];

  if (!upstreamPath) {
    response.status(404).json({ error: 'Unknown live-rate type.' });
    return;
  }

  const upstream = await fetch(`https://proxy-server-beige-eta.vercel.app/api/${upstreamPath}`, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(12000)
  });
  const body = await upstream.text();
  response.status(upstream.status).type(upstream.headers.get('content-type') || 'application/json').send(body);
});

app.use(express.static(frontendDirectory));
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) {
    next();
    return;
  }

  response.sendFile(path.join(frontendDirectory, 'index.html'), (error) => {
    if (error) {
      next(error);
    }
  });
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Anand Jewels backend listening on port ${server.address().port}.`);
});

function closeServer() {
  server.close(() => process.exit(0));
}

process.on('SIGINT', closeServer);
process.on('SIGTERM', closeServer);
