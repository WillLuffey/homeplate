/* Install-as-app and "make this my home page" help. Everything here runs in the page and sends
   nothing anywhere: it listens for the browser's own install offer (Chromium's
   `beforeinstallprompt`), works out which browser this is from its user agent string, and has the
   plain steps for setting a home page in each browser. The install offer only exists on the
   hosted site (https); from a file or as the new-tab extension there is nothing to install. */
(function (HP) {
  'use strict';

  /** Which browser is this? One of chrome, edge, brave, firefox, safari, or other. Brave hides
      itself from the user agent, so it is asked through navigator.brave. */
  function detectBrowser(nav) {
    nav = nav || navigator;
    const ua = nav.userAgent || '';
    if (nav.brave && typeof nav.brave.isBrave === 'function') return 'brave';
    if (/\bEdg(?:e|A|iOS)?\//.test(ua)) return 'edge';
    if (/\b(?:Firefox|FxiOS)\//.test(ua)) return 'firefox';
    if (/\b(?:OPR|Opera|SamsungBrowser|Vivaldi)\//.test(ua)) return 'other';
    if (/\b(?:Chrome|Chromium|CriOS)\//.test(ua)) return 'chrome';
    if (/\bSafari\//.test(ua) && /\bVersion\//.test(ua)) return 'safari';
    return 'other';
  }

  const NAMES = { chrome: 'Chrome', edge: 'Edge', brave: 'Brave', firefox: 'Firefox', safari: 'Safari', other: 'Other browsers' };
  const ORDER = ['chrome', 'edge', 'brave', 'firefox', 'safari'];

  /** Home page steps, one per browser. {url} is replaced with the address to use. */
  const HOME_STEPS = {
    chrome: ['Open Settings → On startup.', 'Choose "Open a specific page or set of pages" and add {url}.', 'For the Home button: Settings → Appearance → turn on "Show home button" and enter {url}.', 'Chrome has no setting for the new tab page; the optional extension does that (see docs/install.md in HomePlate’s GitHub repository).'],
    edge: ['Open Settings → Start, home, and new tabs.', 'Under "When Edge starts" choose "Open these pages" and add {url}.', 'For the Home button, turn on "Show home button" and enter {url}. "New tabs" can open a page of your choice too.'],
    brave: ['Open Settings → Get started → On startup → "Open a specific page or set of pages" and add {url}.', 'For new tabs: Settings → New Tab Page → "New Tab Page shows" → Homepage.', 'Then set the home page address under Appearance → "Show home button".'],
    firefox: ['Open Settings → Home.', 'Under "Homepage and new windows" choose "Custom URLs" and paste {url}.', 'Firefox only lets its own page open in new tabs.'],
    safari: ['Open Settings → General.', 'Set "Homepage" to {url}.', 'Set "New windows open with" and "New tabs open with" to Homepage.'],
    other: ['Open your browser\'s settings and search for "home page" or "startup".', 'Set it to open a specific page, and use {url}.'],
  };

  /** Steps to put HomePlate on the desktop, home screen or dock as an app. */
  const INSTALL_STEPS = {
    chrome: 'Use the Install button above, or the install icon at the right of the address bar (or ⋮ menu → "Cast, save and share" → "Install page as app").',
    edge: 'Use the Install button above, or ⋯ menu → Apps → "Install this site as an app".',
    brave: 'Use the install icon at the right of the address bar, or ⋮ menu → "Install HomePlate".',
    firefox: 'Firefox on desktop can\'t install sites as apps. On Android, open the ⋮ menu and choose Install.',
    safari: 'On a Mac: File → "Add to Dock". On iPhone or iPad: Share → "Add to Home Screen".',
    other: 'Look for an install icon in the address bar, or "Install app" / "Add to Home Screen" in the browser\'s menu.',
  };

  const INSTALL_STEPS_NO_BTN = {
    chrome: 'Use the install icon at the right of the address bar (or ⋮ menu → "Cast, save and share" → "Install page as app").',
    edge: 'Open the ⋯ menu → Apps → "Install this site as an app".',
  };
  const IOS_INSTALL = 'On iPhone and iPad every browser installs the same way: tap Share, then "Add to Home Screen".';
  const isIOS = (nav) => { nav = nav || navigator; return /\b(?:iPhone|iPad|iPod)\b/.test(nav.userAgent || '') || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1); };

  /** True when this page is already running as an installed app. */
  function isInstalled() {
    try { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; }
  }

  /** Whether the browser can install this page at all: the hosted site over https, not a file or an extension page. */
  const canInstallHere = () => location.protocol === 'https:';

  /** The address someone should use as their home page. */
  function homeUrl() { return location.protocol === 'https:' ? location.origin + '/' : (location.protocol === 'file:' ? location.href.split('#')[0] : 'https://homeplate.page/'); }

  let deferred = null;
  let listening = false;
  const listeners = [];
  const notify = () => listeners.forEach((f) => { try { f(); } catch (e) { /* a broken listener must not stop the others */ } });

  /** The browser's one-time install offer is kept until the visitor asks for it. */
  function listen() {
    if (listening) return;
    listening = true;
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; notify(); });
    window.addEventListener('appinstalled', () => { deferred = null; notify(); });
  }

  /** Opens the browser's own install dialog. Resolves to 'accepted', 'dismissed' or 'unavailable'. */
  async function prompt() {
    const e = deferred;
    if (!e) return 'unavailable';
    deferred = null; // the offer can only be used once
    try { await e.prompt(); const r = await e.userChoice; notify(); return r && r.outcome === 'accepted' ? 'accepted' : 'dismissed'; } catch (err) { notify(); return 'dismissed'; }
  }

  const canPrompt = () => !!deferred && !isInstalled();
  const installStep = (b) => (isIOS() ? IOS_INSTALL : (!canPrompt() && INSTALL_STEPS_NO_BTN[b]) || INSTALL_STEPS[b] || INSTALL_STEPS.other);

  HP.install = {
    detectBrowser, NAMES, ORDER, HOME_STEPS, INSTALL_STEPS, installStep, IOS_INSTALL, isIOS, isInstalled, canInstallHere, homeUrl, listen, prompt,
    canPrompt,
    onChange: (f) => { listeners.push(f); },
  };
})(window.HP);
