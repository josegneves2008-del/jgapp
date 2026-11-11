#!/usr/bin/env node
// Copia para vendor/ as dependências servidas pela própria app (sem CDN):
//   - Leaflet 1.9.4 (mapa da reciclagem)
//   - Manrope (letra da app) e Material Icons (ícones)
// As versões estão fixadas em package.json (devDependencies). Correr: npm run build:vendor
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const NM = path.join(ROOT, 'node_modules');
const OUT = path.join(ROOT, 'vendor');
const WEIGHTS = [400, 500, 600, 700, 800];
const SUBSETS = ['latin', 'latin-ext']; // português usa latin; latin-ext cobre nomes estrangeiros

function version(pkg) { return require(path.join(NM, pkg, 'package.json')).version; }
function copy(from, to) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }

fs.rmSync(OUT, { recursive: true, force: true });

// Leaflet
const L = path.join(NM, 'leaflet');
for (const f of ['leaflet.js', 'leaflet.css']) copy(path.join(L, 'dist', f), path.join(OUT, 'leaflet', f));
for (const f of fs.readdirSync(path.join(L, 'dist', 'images'))) copy(path.join(L, 'dist', 'images', f), path.join(OUT, 'leaflet', 'images', f));
copy(path.join(L, 'LICENSE'), path.join(OUT, 'leaflet', 'LICENSE'));

// Manrope (@fontsource): só os subconjuntos e pesos usados, com o unicode-range original
const MR = path.join(NM, '@fontsource', 'manrope');
let css = '/* Gerado por scripts/vendor-assets.js — não editar à mão. */\n';
css += '/* Manrope ' + version('@fontsource/manrope') + ' (@fontsource/manrope), SIL Open Font License 1.1 — ver vendor/fonts/manrope/LICENSE */\n';
for (const w of WEIGHTS) {
  const src = fs.readFileSync(path.join(MR, w + '.css'), 'utf8');
  for (const sub of SUBSETS) {
    const re = new RegExp('/\\* manrope-' + sub + '-' + w + '-normal \\*/\\s*@font-face \\{[^}]*\\}');
    const block = src.match(re);
    if (!block) throw new Error('Bloco não encontrado: manrope ' + sub + ' ' + w);
    const file = 'manrope-' + sub + '-' + w + '-normal.woff2';
    copy(path.join(MR, 'files', file), path.join(OUT, 'fonts', 'manrope', file));
    const range = block[0].match(/unicode-range:\s*([^;]+);/)[1];
    css += "@font-face{font-family:'Manrope';font-style:normal;font-display:swap;font-weight:" + w + ";src:url(manrope/" + file + ") format('woff2');unicode-range:" + range + ';}\n';
  }
}
copy(path.join(MR, 'LICENSE'), path.join(OUT, 'fonts', 'manrope', 'LICENSE'));

// Material Icons (pacote material-icons): só o estilo "filled" que a app usa
const MI = path.join(NM, 'material-icons');
copy(path.join(MI, 'iconfont', 'material-icons.woff2'), path.join(OUT, 'fonts', 'material-icons', 'material-icons.woff2'));
copy(path.join(MI, 'iconfont', 'material-icons.woff'), path.join(OUT, 'fonts', 'material-icons', 'material-icons.woff'));
copy(path.join(MI, 'LICENSE'), path.join(OUT, 'fonts', 'material-icons', 'LICENSE'));
fs.writeFileSync(path.join(OUT, 'fonts', 'manrope.css'), css);
css = '/* Gerado por scripts/vendor-assets.js — não editar à mão. */\n';
css += '/* Carregar DEPOIS de css/design-system.css (como acontecia com o Google Fonts), para os tamanhos dos ícones ficarem iguais. */\n';
css += '/* Material Icons ' + version('material-icons') + ' (pacote material-icons), Apache License 2.0 — ver vendor/fonts/material-icons/LICENSE */\n';
css += "@font-face{font-family:'Material Icons';font-style:normal;font-weight:400;font-display:block;src:url(material-icons/material-icons.woff2) format('woff2'),url(material-icons/material-icons.woff) format('woff');}\n";
css += ".material-icons{font-family:'Material Icons';font-weight:normal;font-style:normal;font-size:24px;line-height:1;letter-spacing:normal;text-transform:none;display:inline-block;white-space:nowrap;word-wrap:normal;direction:ltr;-webkit-font-feature-settings:'liga';font-feature-settings:'liga';-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;}\n";
fs.writeFileSync(path.join(OUT, 'fonts', 'material-icons.css'), css);

const versions = { leaflet: version('leaflet'), '@fontsource/manrope': version('@fontsource/manrope'), 'material-icons': version('material-icons') };
fs.writeFileSync(path.join(OUT, 'VERSIONS.json'), JSON.stringify(versions, null, 2) + '\n');
console.log('vendor/ atualizado:', JSON.stringify(versions));
