#!/usr/bin/env node
// =========================================================
// Prépare les pages embarquées dans l'application Android / iOS.
// Copie frontend/ vers app-www/ (dossier webDir de Capacitor), sans :
//  - downloads/  (l'APK lui-même ne doit pas se retrouver dans l'APK)
//  - _redirects, README, fichiers de développement
// Usage : node tools/build-app.js
// =========================================================
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'frontend');
const OUT = path.join(ROOT, 'app-www');
const SKIP = new Set(['downloads', '_redirects', 'README.md', '.DS_Store']);

fs.rmSync(OUT, { recursive: true, force: true });
let files = 0;
(function copy(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (SKIP.has(entry.name) || entry.name.endsWith('.md')) continue;
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copy(a, b);
    else { fs.copyFileSync(a, b); files++; }
  }
})(SRC, OUT);
console.log(`app-www prêt : ${files} fichiers`);
