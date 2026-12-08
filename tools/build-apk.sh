#!/usr/bin/env bash
# =========================================================
# Construit l'APK Android signé et le publie dans frontend/downloads/.
# Prérequis : Node 22+, JDK 21, SDK Android (ANDROID_HOME), et la clé
# android/sineshop-release.keystore + android/keystore.properties
# (hors Git). Avant chaque nouvel APK : augmenter versionCode dans
# android/app/build.gradle.
# =========================================================
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/build-app.js
npx cap sync android
(cd android && ./gradlew --no-daemon assembleRelease -q)
mkdir -p frontend/downloads
cp android/app/build/outputs/apk/release/app-release.apk frontend/downloads/sine-shop.apk
node tools/apk-info.js
