const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('site.config.json and example are valid JSON and identical', () => {
  const cfg = JSON.parse(read('site.config.json'));
  const ex = JSON.parse(read('site.config.json.example'));
  assert.deepEqual(cfg, ex);
  assert.match(cfg.clinic.email, /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/);
  assert.match(cfg.clinic.whatsapp, /^\d{8,15}$/);
  assert.ok(cfg.clinic.registration.includes('CRO-BA'));
  assert.ok(cfg.clinic.location.landmarks.length >= 3);
});

test('all referenced images exist and there are no orphan assets in assets/images', () => {
  const html = read('index.html');
  const cfg = read('site.config.json');
  const diskImages = fs.readdirSync(path.join(root, 'assets/images')).sort();
  assert.ok(diskImages.length >= 9);
  for (const img of diskImages) {
    assert.ok(
      html.includes(`assets/images/${img}`) && cfg.includes(`assets/images/${img}`),
      `Orphan or unreferenced image in assets/images: ${img}`
    );
  }
  const refs = [...html.matchAll(/assets\/images\/([a-zA-Z0-9._-]+)/g)].map(m => m[1]);
  for (const ref of refs) {
    assert.ok(diskImages.includes(ref), `Missing image referenced in index.html: ${ref}`);
  }
});

test('no legacy bugs, English aria-labels, typos or prohibited dental claims remain', () => {
  const html = read('index.html');
  const css = read('style.css');
  const js = read('app.js');
  const cfg = read('site.config.json');
  const combined = `${html}\n${cfg}`;

  const forbiddenCopy = [
    'Orodontia',
    'CROp',
    'Harvard',
    'avaliação gratuita',
    'Avaliação gratuita',
    'garantia vitalícia',
    'Garantia vitalícia',
    'zero sensibilidade',
    'Zero sensibilidade',
    'posts de titânio',
    'Site footer',
    'Close dialog',
    '5575992738917',
    '🦷'
  ];
  for (const phrase of forbiddenCopy) {
    assert.ok(!combined.includes(phrase), `Forbidden/legacy text found: ${phrase}`);
  }

  assert.ok(!js.includes('--accent-gold'), 'Undefined --accent-gold still in app.js');
  assert.ok(!js.includes("innerHTML = ''"), 'Empty innerHTML assignment found in app.js');
  assert.ok(!css.includes('Playfair'), 'Stale Playfair comment found in style.css');
  const parsedCfg = JSON.parse(cfg);
  for (const badSel of ['img', '.footer-link', '.social-link']) {
    assert.equal(parsedCfg.attributes?.[badSel], undefined, `Ambiguous selector in attributes: ${badSel}`);
  }
});

test('index.html exposes SEO metadata, Dentist JSON-LD, native dialog, map and root footer', () => {
  const html = read('index.html');
  assert.match(html, /<meta name="description" content="[^"]{40,}">/);
  assert.match(html, /"@type":\s*"Dentist"/);
  assert.match(html, /<dialog\s+class="modal"\s+id="clinic-dialog"/);
  assert.match(html, /id="localizacao"/);
  assert.match(html, /<\/main>\s*(?:<!--[\s\S]*?-->\s*)*<footer/);
  assert.ok(!html.includes('config-loading'), 'Blocking config-loading class should be removed');
});

test('npm run build produces dist/ with required files and zero orphan assets', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/build.js')], { cwd: root });
  for (const rel of ['dist/index.html', 'dist/style.css', 'dist/app.js', 'dist/site.config.json', 'dist/assets/favicon.svg', 'dist/assets/images/hero.webp']) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing built file: ${rel}`);
  }
  assert.ok(!fs.existsSync(path.join(root, 'dist/assets/images/stitch-hero.jpg')));
  assert.ok(!fs.existsSync(path.join(root, 'dist/assets/logo.svg')));
});
