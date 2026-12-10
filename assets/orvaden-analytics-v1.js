/* ORVADEN website-only analytics. Direct gtag.js; no GTM container.
 * Release gate: change only after explicit approval and GA4 Admin checks.
 * The local preview never contacts Google Analytics. */
(() => {
  'use strict';
  if (window.__orvadenAnalyticsV1) return;
  window.__orvadenAnalyticsV1 = true;
  const LIVE_ENABLED = true;
  const ID = 'G-MNLWE9PMV8';
  const DISABLE = 'ga-disable-' + ID;
  const PREF = 'orvaden.analytics.consent.v1';
  const DENY_COOKIE = 'orvaden_analytics_declined';
  const DAYS = 180;
  const MAX_AGE = DAYS * 86400000;
  const PROD = location.origin === 'https://orvaden.com';
  const PREVIEW = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  window[DISABLE] = true;
  const DENIED = Object.freeze({ analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  const GRANTED = Object.freeze({ ...DENIED, analytics_storage: 'granted' });
  // Fixed public routes and labels; never forward arbitrary page paths or document titles.
  const ROUTES = Object.freeze({
    '/apps/': 'ORVADEN Apps', '/about/': 'About ORVADEN',
    '/': 'ORVADEN', '/shop/': 'ORVADEN Shop', '/contact/': 'ORVADEN Contact',
    '/support/': 'ORVADEN Product Support', '/privacy/': 'ORVADEN Privacy',
    '/orvaden-check/support/': 'Orvaden Check Support', '/orvaden-check/privacy/': 'Orvaden Check Privacy',
    '/orvaden-vault/support/': 'Orvaden Vault Support', '/orvaden-vault/privacy/': 'Orvaden Vault Privacy',
    '/orvaden-collision/support/': 'Orvaden Collision Support', '/orvaden-collision/privacy/': 'Orvaden Collision Privacy',
    '/orvaden-collision/responsible-use/': 'Orvaden Collision Responsible Use'
  });
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const route = p => {
    const c = p.endsWith('/index.html') ? p.slice(0, -10) : (p.endsWith('/') ? p : p + '/');
    return has(ROUTES, c) ? c : null;
  };
  const path = route(location.pathname);
  const STORE = Object.freeze({
    '/us/app/orvaden-check/id6810993144': 'https://apps.apple.com/us/app/orvaden-check/id6810993144',
    '/us/app/orvaden-vault/id6816004163': 'https://apps.apple.com/us/app/orvaden-vault/id6816004163',
    '/us/app/orvaden-collision/id6834713541': 'https://apps.apple.com/us/app/orvaden-collision/id6834713541'
  });
  // No downloadable files were linked in the inspected production pages.
  // Add only reviewed, public, static, non-personal file paths here when applicable.
  const DOWNLOADS = Object.freeze({});
  // Fixed starter campaign codes, NOT a list of actual campaigns. Extend only after review.
  const SOURCES = ['instagram','tiktok','x','twitter','facebook','linkedin','google','bing','youtube','newsletter','email','orvaden'];
  const MEDIA = ['social','organic_social','paid_social','cpc','ppc','email','referral','organic'];
  const CAMPAIGNS = ['collision_december','collision_launch','check_launch','vault_launch','brand_awareness'];
  const REFERRERS = new Set(['www.google.com','google.com','www.bing.com','bing.com','duckduckgo.com','search.yahoo.com','instagram.com','www.instagram.com','l.instagram.com','tiktok.com','www.tiktok.com','x.com','www.x.com','t.co','twitter.com','www.twitter.com','facebook.com','www.facebook.com','l.facebook.com','lm.facebook.com','linkedin.com','www.linkedin.com','youtube.com','www.youtube.com','m.youtube.com','reddit.com','www.reddit.com']);
  let active = false, inserted = false, scrolled = false, panel, opener = null, observer, timer, status, settingsMode = false;
  let settingsButtons = [];
  let preference = readChoice();
  function readChoice() {
    // A deny-only fallback survives a failed localStorage write on withdrawal.
    try { if (document.cookie.split(';').some(p => p.trim() === DENY_COOKIE + '=1')) return 'denied'; } catch {}
    try {
      const item = JSON.parse(localStorage.getItem(PREF) || 'null');
      if (!item || !['granted','denied'].includes(item.choice) || !Number.isFinite(item.at) || item.at > Date.now() || Date.now() - item.at >= MAX_AGE) return null;
      return item.choice;
    } catch { return null; }
  }
  function saveChoice(choice) {
    const flags = '; Path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    try {
      localStorage.setItem(PREF, JSON.stringify({choice, at: Date.now()}));
      // Clear a previous emergency deny marker only after storage accepted the write.
      document.cookie = DENY_COOKIE + '=; Max-Age=0' + flags;
    } catch {
      if (choice === 'denied') {
        try { localStorage.removeItem(PREF); } catch {}
        try { document.cookie = DENY_COOKIE + '=1; Max-Age=' + (DAYS * 86400) + flags; } catch {}
      } else { return false; }
    }
    return readChoice() === choice;
  }
  function clearCookies() {
    // Remove only GA cookies belonging to this site (including legacy GA cookie names).
    const names = new Set(['_ga', '_ga_' + ID.slice(2), '_gid', '_gat']);
    try { for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (/^_ga(?:_[A-Za-z0-9_-]+)?$|^_gid$|^_gat(?:_[A-Za-z0-9_-]+)?$/.test(name)) names.add(name);
    } } catch {}
    const domains = ['', '; Domain=' + location.hostname];
    if (location.hostname === 'orvaden.com' || location.hostname.endsWith('.orvaden.com')) domains.push('; Domain=orvaden.com', '; Domain=.orvaden.com');
    const paths = new Set(['/']);
    const segments = location.pathname.split('/').filter(Boolean);
    let current = '';
    for (const s of segments) { current += '/' + s; paths.add(current); paths.add(current + '/'); }
    for (const name of names) for (const domain of domains) for (const p of paths) {
      // Only safe, static path strings are used in cookie attributes.
      if (!/^\/[A-Za-z0-9_./-]*$/.test(p)) continue;
      try { document.cookie = name + '=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=' + p + domain + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : ''); } catch {}
    }
  }
  function approvedValue(params, key, allowed) {
    const vals = params.getAll(key);
    if (vals.length !== 1) return undefined;
    return allowed.find(x => x === vals[0].toLowerCase());
  }
  function campaign() {
    const q = new URLSearchParams(location.search);
    const source = approvedValue(q,'utm_source',SOURCES), medium = approvedValue(q,'utm_medium',MEDIA);
    const name = approvedValue(q,'utm_campaign',CAMPAIGNS);
    return source && medium ? {campaign_source:source,campaign_medium:medium,...(name ? {campaign_name:name} : {})} : {};
  }
  function safeReferrer() {
    // Fail closed on raw referrers that might expose a private path, query, fragment or hostname.
    // Common origin-only search/social referrals remain measurable. No arbitrary domain is forwarded.
    if (!document.referrer) return '';
    try {
      const u = new URL(document.referrer);
      if (u.username || u.password || u.search || u.hash || u.port || u.protocol !== 'https:') return null;
      if (u.origin === 'https://orvaden.com') return route(u.pathname) ? u.origin + route(u.pathname) : null;
      if (REFERRERS.has(u.hostname) && u.pathname === '/') return u.origin + '/';
    } catch {}
    return null;
  }
  function cleanAddress() {
    // Avoid exposing raw query strings even to Google's own automatic collection logic.
    // Only existing homepage navigation fragments survive. Campaign codes are read first.
    const safeAnchor = (path === '/' && ['#apps','#mission','#foundation','#main'].includes(location.hash)) || (path === '/about/' && ['#foundation','#mission','#main'].includes(location.hash)) || (path === '/apps/' && location.hash === '#main') || (path === '/privacy/' && location.hash === '#website-analytics');
    const hash = safeAnchor ? location.hash : '';
    const clean = location.pathname + hash;
    if (location.search || location.hash !== hash) {
      try { history.replaceState(history.state, '', clean); } catch { return false; }
    }
    return !location.search && location.hash === hash;
  }
  function emit(name, params) {
    if (!active || window[DISABLE] || readChoice() !== 'granted') return;
    window.gtag('event', name, {...params, send_to:ID});
  }
  function start() {
    if (inserted || !LIVE_ENABLED || !PROD || preference !== 'granted' || readChoice() !== 'granted' || !path) return;
    // A competing tag is a deployment error. Do not initialize a second integration.
    if (window.gtag || window.dataLayer || document.querySelector('script[src*="googletagmanager.com"],script[src*="google-analytics.com"]')) return;
    const referrer = safeReferrer();
    if (referrer === null) return; // unknown or potentially sensitive incoming URL
    const codes = campaign();
    if (!cleanAddress()) return;
    const safeURL = new URL('https://orvaden.com' + path);
    if (codes.campaign_source)
      safeURL.searchParams.set('utm_source', codes.campaign_source);
    if (codes.campaign_medium)
      safeURL.searchParams.set('utm_medium', codes.campaign_medium);
    if (codes.campaign_name)
      safeURL.searchParams.set('utm_campaign', codes.campaign_name);
    const fields = {
      page_location: safeURL.href,
      page_title: ROUTES[path], page_referrer: referrer,
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_domain:'none', cookie_path:'/', cookie_expires:5184000, cookie_update:false,
      cookie_flags:'SameSite=Lax;Secure', send_page_view:false
    };
    window.dataLayer = [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    // Both consent commands are queued locally BEFORE the script is inserted.
    window.gtag('consent','default', {...DENIED});
    window.gtag('consent','update', {...GRANTED});
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('set', 'url_passthrough', false);
    window.gtag('set', {page_location:fields.page_location,page_title:fields.page_title,page_referrer:fields.page_referrer});
    window.gtag('js', new Date());
    window.gtag('config', ID, {...fields,...codes});
    window[DISABLE] = false;
    active = true;
    inserted = true;
    const tag = document.createElement('script');
    tag.id = 'orvaden-google-tag'; tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(tag);
    emit('page_view', {page_location:fields.page_location,page_title:fields.page_title,page_referrer:fields.page_referrer});
    timer = window.setInterval(sync, 60000);
  }
  function stop() {
    // Google's opt-out flag must be set BEFORE any further command. Do not send a
    // post-withdrawal consent ping: reset to a fresh, tag-free document instead.
    active = false; window[DISABLE] = true;
    if (timer) { clearInterval(timer); timer = null; }
    clearCookies();
    if (inserted) {
      document.getElementById('orvaden-google-tag')?.remove();
      // Remove pending queued commands if the tag has not finished loading.
      if (Array.isArray(window.dataLayer)) window.dataLayer.length = 0;
    }
  }
  function say(message) { if (status) status.textContent = message; }
  function closePanel(restore) {
    if (!panel) return;
    panel.hidden = true;
    settingsButtons.forEach(b => b.setAttribute('aria-expanded','false'));
    document.documentElement.style.removeProperty('--ov-consent-space');
    document.documentElement.classList.remove('ov-analytics-open');
    if (restore && opener && opener.isConnected) opener.focus();
    opener = null; settingsMode = false;
  }
  function showPanel(settings, button) {
    if (!panel) return;
    settingsMode = settings;
    opener = button || null;
    const current = panel.querySelector('[data-ov-current]');
    current.textContent = settings ? (preference === 'granted' ? 'Current preference: Analytics accepted' : preference === 'denied' ? 'Current preference: Analytics declined' : 'Current preference: Not yet selected') : '';
    panel.querySelectorAll('[data-ov-choice]').forEach(b => {
      b.setAttribute('aria-pressed', String(settings && b.dataset.ovChoice === preference));
    });
    panel.querySelector('[data-ov-close]').hidden = !(settings && preference);
    panel.querySelector('[data-ov-preview]').hidden = PROD && LIVE_ENABLED;
    panel.hidden = false;
    settingsButtons.forEach(b => b.setAttribute('aria-expanded','true'));
    document.documentElement.classList.add('ov-analytics-open');
    fitPanel();
    if (settings) panel.querySelector('h2').focus();
  }
  function fitPanel() {
    if (panel && !panel.hidden) document.documentElement.style.setProperty('--ov-consent-space', Math.ceil(panel.getBoundingClientRect().height + 24) + 'px');
  }
  function choose(choice) {
    // Disable measurement immediately on decline, even before writing the preference.
    if (choice === 'denied') stop();
    const saved = saveChoice(choice);
    preference = saved ? choice : readChoice();
    if (choice === 'granted' && !saved) {
      stop(); say('Analytics remains off. Your browser did not save the preference.');
      panel.querySelector('[data-ov-current]').textContent = 'Unable to save consent. Analytics remains off.'; return;
    }
    if (choice === 'denied' && !saved && preference === 'granted') {
      // Storage failure: never reload into an old granted preference.
      say('Analytics stopped here. Clear this site’s browser storage to remove the saved choice.');
      panel.querySelector('[data-ov-current]').textContent = 'Analytics stopped here. Clear site storage to remove the old saved choice.'; return;
    }
    if (choice === 'denied') {
      if (inserted) { location.reload(); return; }
      say(saved ? 'Analytics declined.' : 'Analytics remains off; your browser did not save the choice.');
    } else { start(); say('Analytics preference saved.'); }
    closePanel(true);
  }
  function sync() {
    const next = readChoice();
    if (next === preference && !(active && next !== 'granted')) return;
    preference = next;
    if (next !== 'granted') {
      stop();
      if (inserted) { location.reload(); return; }
      if (next === null) showPanel(false); else closePanel(false);
    } else { closePanel(false); start(); }
  }
  function handleLink(event) {
    if (!active || !event.isTrusted || (event.type === 'auxclick' ? event.button !== 1 : event.button !== 0)) return;
    const a = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!a) return;
    let u; try { u = new URL(a.href); } catch { return; }
    if (u.origin === 'https://apps.apple.com' && has(STORE, u.pathname)) {
      emit('click', {outbound:true,link_domain:'apps.apple.com',link_url:STORE[u.pathname]});
    } else if (u.origin === location.origin && has(DOWNLOADS, u.pathname)) {
      const file = DOWNLOADS[u.pathname];
      emit('file_download', {file_name:u.pathname,file_extension:file,link_url:'https://orvaden.com'+u.pathname});
    }
  }
  function handleScroll() {
    if (!active || scrolled || readChoice() !== 'granted') return;
    const d = document.documentElement;
    if (d.scrollHeight > innerHeight && (scrollY + innerHeight) / d.scrollHeight >= .9) {
      scrolled = true; emit('scroll',{percent_scrolled:90});
    }
  }
  function init() {
    // Unknown hosts do not collect or display an analytics choice.
    if (!PROD && !PREVIEW && !(!LIVE_ENABLED && location.protocol === 'http:' && location.port === '8000')) return;
    if (PROD && !LIVE_ENABLED) return; // safety interlock: not released
    const buttons = Array.from(document.querySelectorAll('[data-orvaden-privacy-settings]'));
    if (!buttons.length) return; // no consent controls = no tracking
    settingsButtons = buttons;
    panel = document.createElement('section');
    panel.id = 'ov-analytics-panel'; panel.className = 'ov-analytics-panel'; panel.hidden = true;
    panel.setAttribute('aria-labelledby','ov-analytics-title');
    panel.innerHTML = `<h2 id="ov-analytics-title" tabindex="-1">Optional website analytics</h2>
      <p>Help us understand how people use ORVADEN.com. Google Analytics is optional; the website works either way. No advertising tracking.</p>
      <p class="ov-analytics-detail"><a href="/privacy/#website-analytics">Website privacy notice</a></p>
      <p class="ov-analytics-current" data-ov-current></p>
      <p class="ov-analytics-preview" data-ov-preview hidden>Local review only — Google Analytics is not loaded.</p>
      <div class="ov-analytics-actions"><button type="button" data-ov-choice="granted">Accept Analytics</button><button type="button" data-ov-choice="denied">Decline</button></div>
      <button type="button" class="ov-analytics-close" data-ov-close hidden>Keep current choice</button>`;
    status = document.createElement('div'); status.className = 'ov-analytics-sr'; status.setAttribute('role','status');
    document.body.append(panel,status);
    for (const button of buttons) { button.hidden = false; button.setAttribute('aria-controls',panel.id); button.setAttribute('aria-expanded','false'); button.addEventListener('click', () => showPanel(true,button)); }
    panel.querySelectorAll('[data-ov-choice]').forEach(b => b.addEventListener('click',() => choose(b.dataset.ovChoice)));
    panel.querySelector('[data-ov-close]').addEventListener('click',() => closePanel(true));
    panel.addEventListener('keydown',e => { if(e.key === 'Escape' && settingsMode && preference) { e.preventDefault(); closePanel(true); } });
    if ('ResizeObserver' in window) { observer = new ResizeObserver(fitPanel); observer.observe(panel); }
    window.addEventListener('resize',fitPanel,{passive:true});
    window.addEventListener('storage',e => { if(e.key === PREF || e.key === null) sync(); });
    window.addEventListener('pageshow',sync);
    window.addEventListener('focus',sync);
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('click',handleLink,true);
    document.addEventListener('auxclick',handleLink,true);
    window.addEventListener('scroll',handleScroll,{passive:true});
    if (preference === 'granted') start();
    else { stop(); if (preference === null) showPanel(false); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
