const fs = require('node:fs');
const path = require('node:path');

const configPath = path.resolve('site.config.json');
if (!fs.existsSync(configPath)) {
  throw new Error('site.config.json not found. Run npm run setup or restore site.config.json.example.');
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
for (const field of ['name', 'phone', 'phoneLink', 'whatsapp', 'email', 'address', 'city']) {
  if (typeof config.clinic?.[field] !== 'string' || !config.clinic[field].trim()) {
    throw new Error(`Invalid site.config.json: clinic.${field} is required.`);
  }
}

const out = path.resolve('dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of ['index.html', 'style.css', 'app.js', 'site.config.json']) {
  fs.copyFileSync(file, path.join(out, file));
}

fs.mkdirSync(path.join(out, 'assets', 'images'), { recursive: true });
if (fs.existsSync('assets/favicon.svg')) {
  fs.copyFileSync('assets/favicon.svg', path.join(out, 'assets', 'favicon.svg'));
}
if (fs.existsSync('assets/images')) {
  fs.cpSync('assets/images', path.join(out, 'assets', 'images'), { recursive: true });
}

console.log('Static site built in dist/. Serve that directory with any static web server.');
