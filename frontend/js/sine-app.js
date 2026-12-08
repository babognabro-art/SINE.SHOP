/* =====================================================
 * SINE.SHOP — SineApp : la couche « application native »
 * - Service worker (installation sur l'écran d'accueil, hors-ligne)
 * - Invite d'installation (Android/Chrome) et guide iPhone/iPad
 * - Mise à jour en un clic quand une nouvelle version est publiée
 * - Bouton retour Android / barre d'état dans l'app Capacitor
 * - Indication hors ligne / de retour en ligne
 * ===================================================== */
(function () {
  'use strict';
  if (window.SineApp) return;

  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var cap = window.Capacitor;
  var isNative = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  var isStandalone = isNative || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var deferredPrompt = null;

  if (isStandalone) document.documentElement.classList.add('sine-standalone');
  if (isNative) document.documentElement.classList.add('sine-native');

  function icon(name) {
    return window.SineIcon ? window.SineIcon(name) : '';
  }

  // ---------- Toast système ----------
  var toastEl = null, toastTimer = null;
  function toast(message, opts) {
    opts = opts || {};
    if (!document.body) return;
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'sine-app-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = icon(opts.icon || 'info') + '<span></span>';
    toastEl.querySelector('span').textContent = message;
    if (opts.action) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = opts.action;
      b.onclick = function () { hide(); opts.onAction && opts.onAction(); };
      toastEl.appendChild(b);
    }
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastTimer);
    if (!opts.sticky) toastTimer = setTimeout(hide, opts.duration || 3200);
  }
  function hide() { if (toastEl) toastEl.classList.remove('show'); }

  // ---------- Service worker + mises à jour ----------
  function registerServiceWorker() {
    if (isNative || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(function (reg) {
      function waitFor(worker) {
        worker.addEventListener('statechange', function () {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            toast('Nouvelle version de SINE.SHOP disponible', {
              icon: 'refresh-cw', action: 'Mettre à jour', sticky: true,
              onAction: function () { worker.postMessage('SKIP_WAITING'); }
            });
          }
        });
      }
      if (reg.waiting && navigator.serviceWorker.controller) waitFor(reg.waiting);
      reg.addEventListener('updatefound', function () { if (reg.installing) waitFor(reg.installing); });
    }).catch(function () { /* hébergement sans HTTPS : l'app reste utilisable */ });
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      reloading = true;
      location.reload();
    });
  }

  // ---------- Installation ----------
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    document.documentElement.classList.add('sine-can-install');
    document.dispatchEvent(new CustomEvent('sine:installable'));
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    localStorage.setItem('sineAppInstalled', '1');
    toast('SINE.SHOP est installée sur votre appareil', { icon: 'circle-check' });
  });

  var sheet = null;
  function iosSheet() {
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.className = 'sine-install-sheet';
      sheet.innerHTML =
        '<div class="sine-install-card" role="dialog" aria-label="Installer SINE.SHOP">' +
          '<div class="sine-install-head"><img src="/images/app/icon-192.png" alt="">' +
          '<div><strong>Installer SINE.SHOP</strong><small>L\'application sur votre écran d\'accueil</small></div></div>' +
          '<ol class="sine-install-steps">' +
            '<li>' + icon('share') + '<span>Touchez <b>Partager</b> dans la barre de Safari</span></li>' +
            '<li>' + icon('square-plus') + '<span>Choisissez <b>Sur l\'écran d\'accueil</b></span></li>' +
            '<li>' + icon('smartphone') + '<span>Ouvrez SINE.SHOP comme une application</span></li>' +
          '</ol>' +
          '<div class="sine-install-actions"><button type="button" class="primary">J\'ai compris</button></div>' +
        '</div>';
      sheet.addEventListener('click', function (e) {
        if (e.target === sheet || e.target.closest('button')) sheet.classList.remove('open');
      });
      document.body.appendChild(sheet);
    }
    sheet.classList.add('open');
  }

  function promptInstall() {
    if (isStandalone) return Promise.resolve('installed');
    if (deferredPrompt) {
      var p = deferredPrompt;
      deferredPrompt = null;
      p.prompt();
      return p.userChoice.then(function (c) { return c && c.outcome; });
    }
    if (isIOS) { iosSheet(); return Promise.resolve('instructions'); }
    toast('Ouvrez le menu du navigateur puis « Installer l\'application »', { icon: 'download', duration: 4500 });
    return Promise.resolve('instructions');
  }

  // ---------- Capacitor (app Android / iOS) ----------
  function nativeBridges() {
    if (!isNative) return;
    var P = cap.Plugins || {};
    if (P.App && P.App.addListener) {
      P.App.addListener('backButton', function (ev) {
        var atRoot = location.pathname === '/' || location.pathname === '/index.html';
        if (ev && ev.canGoBack && !atRoot) history.back();
        else if (atRoot && P.App.exitApp) P.App.exitApp();
        else location.href = '/';
      });
    }
    if (P.StatusBar && P.StatusBar.setBackgroundColor) {
      try { P.StatusBar.setBackgroundColor({ color: '#0b1937' }); P.StatusBar.setStyle({ style: 'DARK' }); } catch (e) { /* plugin absent */ }
    }
    if (P.SplashScreen && P.SplashScreen.hide) {
      try { P.SplashScreen.hide(); } catch (e) { /* plugin absent */ }
    }
  }

  // ---------- Réseau ----------
  window.addEventListener('offline', function () { toast('Vous êtes hors ligne', { icon: 'wifi-off', sticky: true }); });
  window.addEventListener('online', function () { toast('Connexion rétablie', { icon: 'circle-check' }); });

  window.SineApp = {
    isNative: isNative,
    isStandalone: isStandalone,
    isIOS: isIOS,
    isAndroid: isAndroid,
    canInstall: function () { return !isStandalone && (!!deferredPrompt || isIOS); },
    promptInstall: promptInstall,
    toast: toast,
  };

  registerServiceWorker();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nativeBridges);
  else nativeBridges();
})();
