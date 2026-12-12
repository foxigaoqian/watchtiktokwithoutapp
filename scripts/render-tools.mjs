import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const origin = 'https://watchtiktokwithoutapp.com';
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function renderTools(out, copy) {
  const routes = Object.entries(copy).map(([key, page]) =>
    ['/tools/' + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), page]);
  const home = path.join(out, 'index.html');
  const html = fs.readFileSync(home, 'utf8');
  const sitemap = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
  assert.equal(routes.length, 4);
  const nav = current => '<nav aria-label="Related tools"><ul>' +
    routes.filter(([route]) => route !== current).map(([route, p]) =>
    '<li><a href="' + route + '">' + escape(p.h1) + '</a></li>').join('') + '</ul></nav>';
  assert.ok(html.includes('</main>'));
  fs.writeFileSync(home, html.replace('</main>', nav('') + '</main>'));
  fs.mkdirSync(path.join(out, 'tools'), {recursive:true});

  for (const [route, p] of routes) {
    const url = origin + route;
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'), 'Missing ' + url);
    const app = {
      '@context': 'https://schema.org', '@type': 'WebApplication',
      name: p.h1, description: p.description, url, applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    };
    const body = '<a href="/">TikTok Link Expander</a><h1>' + escape(p.h1) + '</h1><p>' +
      escape(p.subtitle) + '</p><noscript>Enable JavaScript to run this tool.</noscript><h2>' +
      escape(p.howTitle) + '</h2><ol>' + p.howSteps.map(step => '<li>' + escape(step) + '</li>').join('') +
      '</ol><h2>FAQ</h2>' + p.faqItems.map(({q,a}) => '<h3>' + escape(q) + '</h3><p>' + escape(a) + '</p>').join('');
    // Keep Vite's asset hashes and analytics. Replace homepage-only metadata and fallback content.
    const page = html
      .replace(/<title>[^<]*<\/title>/, '<title>' + escape(p.title) + '</title>')
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g, '$1' + escape(p.description) + '"')
      .replace(/(<meta property="og:title" content=")[^"]*"/, '$1' + escape(p.title) + '"')
      .replaceAll(origin + '/"', url + '"')
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
      .replace('</head>', '<script type="application/ld+json">' + JSON.stringify(app).replaceAll('<', '\\u003c') + '</script></head>')
      .replace(/(<main[^>]*>)[\s\S]*?<\/main>/, '$1' + body + nav(route) + '</main>');
    assert.equal(page.match(/rel="canonical"/g)?.length, 1);
    assert.ok(page.includes('rel="canonical" href="' + url + '"'));
    assert.ok(page.includes('<h1>' + escape(p.h1) + '</h1>'));
    assert.ok(page.includes('<title>' + escape(p.title) + '</title>'));
    assert.ok(page.includes('name="description" content="' + escape(p.description) + '"'));
    assert.ok(page.includes('type="module"') && !page.includes('FAQPage'));
    for (const [other] of routes) {
      const links = page.split('<a href="' + other + '">').length - 1;
      assert.equal(links, other === route ? 0 : 1, route + ' → ' + other);
    }
    fs.writeFileSync(path.join(out, route.slice(1) + '.html'), page);
  }
}
