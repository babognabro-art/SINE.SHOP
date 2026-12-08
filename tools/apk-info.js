#!/usr/bin/env node
// Écrit frontend/downloads/app.json (version, taille, empreinte SHA-256)
// lu par la page /application pour afficher le bouton de téléchargement.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const apk = path.join(ROOT, 'frontend/downloads/sine-shop.apk');
const gradle = fs.readFileSync(path.join(ROOT, 'android/app/build.gradle'), 'utf8');
const buf = fs.readFileSync(apk);
const info = {
  android: {
    url: '/downloads/sine-shop.apk',
    version: (gradle.match(/versionName\s+"([^"]+)"/) || [])[1] || '',
    versionCode: Number((gradle.match(/versionCode\s+(\d+)/) || [])[1] || 0),
    sizeMb: Math.round((buf.length / 1048576) * 10) / 10,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    updatedAt: new Date().toISOString().slice(0, 10),
  },
};
fs.writeFileSync(path.join(ROOT, 'frontend/downloads/app.json'), JSON.stringify(info, null, 2) + '\n');
console.log(`APK ${info.android.version} — ${info.android.sizeMb} Mo — sha256 ${info.android.sha256}`);
