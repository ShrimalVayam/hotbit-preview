/* Hotbit Infosoft — one script for every page.
   Theme, mobile menu, services mega-menu, industry tabs, service selector, blog topic filter,
   forms (?service= preselect, validation, send), cookie banner and consent-gated analytics. */
(() => {
  /* ---- booking link ----
     TODO: BOOKING_URL. Paste the booking tool's link here (Calendly, Cal.com, HubSpot Meetings) and
     every "Book a discovery call" button marked [data-booking] opens it in a new tab. While it is
     empty those buttons keep their mailto, so nothing breaks before the tool is chosen. */
  const BOOKING_URL = '';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.remove('no-js');

  /* ---- theme: saved choice, else the system setting ---- */
  const themeBtn = $('.theme');
  const label = () => themeBtn?.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  themeBtn?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hb-theme', root.dataset.theme); } catch (e) {}
    label();
  });

  /* ---- mobile menu and services mega-menu ---- */
  const nav = $('.nav'), tog = $('.nav__toggle'), drop = $('.nav__drop'), dropBtn = $('.nav__drop > button');
  const closeMenu = () => { nav?.classList.remove('is-open'); tog?.setAttribute('aria-expanded', 'false'); tog?.setAttribute('aria-label', 'Open menu'); };
  const closeDrop = () => { drop?.classList.remove('is-open'); dropBtn?.setAttribute('aria-expanded', 'false'); };
  tog?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    tog.setAttribute('aria-expanded', String(open));
    tog.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.nav__links a').forEach(a => a.addEventListener('click', closeMenu));
  dropBtn?.addEventListener('click', () => dropBtn.setAttribute('aria-expanded', String(drop.classList.toggle('is-open'))));
  document.addEventListener('click', e => { if (drop && !drop.contains(e.target)) closeDrop(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeDrop(); } });
  const onScroll = () => nav?.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- industry tabs (click and arrow keys; never timed) ---- */
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('[role=tab]', box);
    const show = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); show(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); show(tabs[tabs.length - 1], true); }
      });
    });
    show(tabs[0]);
  });

  /* ---- service selector: three answers highlight one or two service cards ---- */
  const sel = $('.service-selector');
  if (sel) {
    const out = $('.selector__result', sel), cards = $$('.service-grid .svc');
    const add = (s, k, n) => { if (k) s[k] = (s[k] || 0) + n; };
    sel.addEventListener('change', () => {
      const v = n => $(`input[name=${n}]:checked`, sel)?.value;
      const goal = v('goal'), stage = v('stage'), worry = v('worry'), s = {};
      const first = { automate: 'ai-automation', leads: 'ai-lead-capture', act: 'custom-ai-agents', answer: 'ai-integration', feature: 'ai-native-product-development', website: 'product-engineering' }[goal];
      add(s, first, 3);
      if (stage === 'exploring') add(s, first, 1);
      if (stage === 'running') add(s, 'ai-qa-evaluation', 1);
      if (stage === 'stalled') { add(s, 'ai-qa-evaluation', 1); add(s, 'ai-security', 1); }
      if (stage === 'live') add(s, 'ai-qa-evaluation', 2);
      if (worry === 'accuracy') add(s, 'ai-qa-evaluation', 2);
      if (worry === 'security') add(s, 'ai-security', 2);
      if (worry === 'cost') { add(s, first, 1); add(s, 'ai-qa-evaluation', 1); }
      if (worry === 'speed') add(s, 'product-engineering', 2);
      if (goal === 'leads' && worry === 'speed') add(s, 'ai-lead-capture', 1);
      const top = Object.entries(s).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
      cards.forEach(c => c.classList.toggle('is-match', top.includes(c.dataset.service)));
      const names = top.map(k => { const c = cards.find(x => x.dataset.service === k); return `<a href="${c.getAttribute('href')}">${$('h3', c).textContent}</a>`; });
      out.innerHTML = names.length
        ? 'Start with ' + names.join(' and ') + '.'
        : 'Not sure yet? Tell us the problem and we will tell you which service fits. <a href="/hotbit-preview/contact-us/#book">Book a discovery call</a>';
    });
  }

  /* ---- blog topic filter ---- */
  const filter = $('.filter');
  if (filter) {
    const posts = $$('[data-topic]');
    filter.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', filter).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      posts.forEach(p => { p.hidden = b.dataset.filter !== 'all' && p.dataset.topic !== b.dataset.filter; });
    });
  }

  /* ---- analytics: nothing loads before consent. Set <meta name="ga4-id" content="G-..."> to turn GA4 on. ---- */
  const GA = $('meta[name="ga4-id"]')?.content;
  const consent = () => { try { return localStorage.getItem('hb-consent'); } catch (e) { return null; } };
  const track = (name, params = {}) => { if (window.gtag && consent() === 'yes') window.gtag('event', name, params); };
  const loadGA = () => {
    if (!GA || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    const r = document.referrer;
    const ai = /chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai/.test(r);
    window.gtag('js', new Date());
    window.gtag('config', GA, { anonymize_ip: true, traffic_segment: ai ? 'ai_assistant' : 'other' });
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.append(s);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cta]');
    if (a) track('cta_click', { cta: a.dataset.cta, label: a.textContent.trim(), page: location.pathname });
  });

  /* ---- cookie banner: accept or reject all; reopen from the footer ---- */
  const cookie = $('.cookie');
  const setConsent = v => { try { localStorage.setItem('hb-consent', v); } catch (e) {} cookie.hidden = true; if (v === 'yes') loadGA(); };
  if (cookie) {
    if (!consent()) cookie.hidden = false;
    else if (consent() === 'yes') loadGA();
    $('[data-consent=yes]', cookie).addEventListener('click', () => setConsent('yes'));
    $('[data-consent=no]', cookie).addEventListener('click', () => setConsent('no'));
    $$('[data-cookie-settings]').forEach(b => b.addEventListener('click', () => { cookie.hidden = false; $('button', cookie).focus(); }));
  }

  /* ---- forms ----
     With data-endpoint set, the form posts there (JSON) and shows the sent or failed message.
     Without one it opens the visitor's email app with the details filled in, and says so. */
  const MAIL = 'info@hotbitinfosoft.com';
  const params = new URLSearchParams(location.search);
  $$('form[data-form]').forEach(form => {
    const status = $('.form__status', form);
    const svc = params.get('service');
    if (svc) { const box = $(`input[name="services"][value="${CSS.escape(svc)}"]`, form); if (box) box.checked = true; }
    const msg = $('textarea[name=message]', form);
    if (msg && params.get('request') === 'sample-report' && !msg.value) msg.value = 'Please send me a redacted sample report.';
    let started = false;
    form.addEventListener('input', () => { if (!started) { started = true; track('form_start', { form: form.dataset.form }); } }, { once: true });

    const fail = (el, bad) => {
      const err = document.getElementById((el.id || el.dataset.err) + '-err');
      if (err) err.hidden = !bad;
      if (el.matches('input, select, textarea')) el.setAttribute('aria-invalid', String(bad));
      return bad;
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const bad = [];
      $$('[required]', form).forEach(el => {
        const v = el.type === 'checkbox' ? el.checked : el.value.trim();
        const wrong = !v || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value.trim()));
        if (fail(el, wrong)) bad.push(el);
      });
      $$('fieldset[data-required]', form).forEach(fs => {
        if (fail(fs, !$('input:checked', fs))) bad.push($('input', fs));
      });
      status.className = 'form__status';
      if (bad.length) { bad[0].focus(); status.textContent = bad.length === 1 ? 'One field needs a look.' : bad.length + ' fields need a look.'; return; }

      const data = {};
      new FormData(form).forEach((v, k) => { if (v) data[k] = data[k] ? data[k] + ', ' + v : v; });
      const first = (data.name || '').trim().split(/\s+/)[0] || '';
      const endpoint = form.dataset.endpoint;
      /* TODO: form endpoint. Set data-endpoint on the form to the form service or CRM URL (it receives JSON).
         Until then nothing is sent anywhere, so say that plainly and hand over the email address
         with the details already filled in, rather than looking like it worked. */
      if (!endpoint) {
        const body = Object.entries(data).map(([k, v]) => k + ': ' + v).join('\n');
        const mail = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(form.dataset.subject || 'Website enquiry') + '&body=' + encodeURIComponent(body);
        status.className = 'form__status is-bad';
        status.innerHTML = 'This form isn\u2019t connected yet, so nothing was sent. Please <a href="' + mail + '">email your details to ' + MAIL + '</a>: the link opens your email app with everything you typed already in it.';
        track('form_submit', { form: form.dataset.form, via: 'mailto' });
        return;
      }
      const btn = $('button[type=submit]', form); btn.disabled = true;
      const wait = setTimeout(() => { status.textContent = 'Sending'; }, 300);
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        status.className = 'form__status is-ok';
        status.innerHTML = (form.dataset.sent || 'Sent.').replace('{first}', first.replace(/[<>&]/g, ''));
        form.reset();
        track('form_submit', { form: form.dataset.form, via: 'endpoint' });
      } catch (err) {
        status.className = 'form__status is-bad';
        status.innerHTML = form.dataset.failed || 'Something went wrong. Please try again.';
      } finally { clearTimeout(wait); btn.disabled = false; }
    });
  });

  /* ---- booking buttons: BOOKING_URL wins when it is set, otherwise the mailto in the HTML stands ---- */
  if (BOOKING_URL) $$('[data-booking]').forEach(a => { a.href = BOOKING_URL; a.target = '_blank'; a.rel = 'noopener'; });

  /* ---- Site Butler ----
     The launcher is not on the page until its embed code is pasted into #site-butler (see the footer).
     "Try it on this site" buttons open it when it is there; until then their href (#see-it-working)
     takes the visitor to the section that explains it, so the button is never dead. */
  const butlerOpen = () => {
    const api = window.SiteButler || window.siteButler;
    if (api && typeof api.open === 'function') { api.open(); return true; }
    const slot = $('#site-butler');
    const launcher = slot && $('[data-butler-launcher], button, [role=button]', slot);
    if (launcher) { launcher.click(); return true; }
    return false;
  };
  $$('[data-butler-open]').forEach(a => a.addEventListener('click', e => {
    if (butlerOpen()) { e.preventDefault(); track('butler_open', { page: location.pathname }); }
  }));

  /* The cookie banner sits across the bottom on a phone. Measure it and lift the launcher above it. */
  const butlerLift = () => {
    const h = cookie && !cookie.hidden ? Math.ceil(cookie.getBoundingClientRect().height) + 12 : 0;
    root.style.setProperty('--cookie-h', h + 'px');
  };
  if (cookie) {
    butlerLift();
    addEventListener('resize', butlerLift, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(butlerLift).observe(cookie);
    $$('[data-consent], [data-cookie-settings]').forEach(b => b.addEventListener('click', () => requestAnimationFrame(butlerLift)));
  }

  /* booking tools post a message when a call is booked (Calendly, Cal.com, HubSpot) */
  addEventListener('message', e => {
    const d = e.data || {};
    if (d.event === 'calendly.event_scheduled' || d.meetingBookSucceeded || d.type === 'CAL:bookingSuccessful') track('booking_completed', { page: location.pathname });
  });
})();
