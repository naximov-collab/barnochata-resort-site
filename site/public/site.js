(function () {
  // Taps on WhatsApp, Call, email, directions, the deposit note and the reviews link are counted
  // by our own Worker (worker/index.js): one small beacon per tap, no cookies, no third-party
  // script. sendBeacon is delivered even when the tap takes the visitor to another app or page,
  // so a click is never held back.
  function track(name, place) {
    if (!navigator.sendBeacon) return;
    try {
      navigator.sendBeacon('/e', JSON.stringify({ n: name, l: place, p: location.pathname }));
    } catch (error) { /* counting must never break a tap */ }
  }

  // A page the browser prerendered in the background (see the speculation rules in Layout.astro)
  // measures nothing until the visitor actually opens it.
  function whenShown(fn) {
    if (document.prerendering) document.addEventListener('prerenderingchange', fn, { once: true });
    else fn();
  }
  function afterLoad(fn) {
    if (document.readyState === 'complete') fn();
    else addEventListener('load', fn, { once: true });
  }

  // Cloudflare Web Analytics: real-user speed from visitors' phones, no cookies. Loaded once the
  // page has finished loading and the browser is idle, so it never delays the page. Only on the
  // live hostname (not the preview or local tests), and not when the visitor asked to save data.
  var cfb = document.documentElement.getAttribute('data-cfb');
  var saving = navigator.connection && navigator.connection.saveData;
  if (cfb && location.hostname === 'barnochata.com' && !saving) {
    whenShown(function () {
      afterLoad(function () {
        (window.requestIdleCallback || function (cb) { setTimeout(cb, 1); })(function () {
          var beacon = document.createElement('script');
          beacon.defer = true;
          beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
          beacon.setAttribute('data-cf-beacon', JSON.stringify({ token: cfb }));
          document.body.appendChild(beacon);
        }, { timeout: 2000 });
      });
    });
  }

  var save = navigator.connection && navigator.connection.saveData;
  if (save) {
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      var strip = img.closest('.strip');
      if (strip && !img.closest('.more')) {
        var links = strip.querySelectorAll(':scope > a');
        if ([].indexOf.call(links, img.closest('a')) < 3) return;
      }
      img.removeAttribute('srcset');
      img.removeAttribute('src');
      img.classList.add('skipped');
    });
  }

  var menu = document.querySelector('details.menu');
  if (menu) {
    var summary = menu.querySelector('summary');
    var setExpanded = function () {
      if (summary) summary.setAttribute('aria-expanded', menu.hasAttribute('open') ? 'true' : 'false');
    };
    setExpanded();
    menu.addEventListener('toggle', setExpanded);
  }

  // Photo viewer: one photo at a time, with previous/next, arrow keys and swipe.
  var dialog = document.getElementById('lb');
  var photos = [];
  var at = 0;
  function show(index) {
    if (!dialog || !photos.length) return;
    at = (index + photos.length) % photos.length;
    var photo = photos[at];
    var big = dialog.querySelector('img');
    var wide = window.matchMedia && window.matchMedia('(min-width: 1200px)').matches;
    var desktopSrc = wide && photo.getAttribute('data-desktop');
    var w = desktopSrc ? photo.getAttribute('data-dw') : photo.getAttribute('data-w');
    var h = desktopSrc ? photo.getAttribute('data-dh') : photo.getAttribute('data-h');
    if (w) big.setAttribute('width', w); else big.removeAttribute('width');
    if (h) big.setAttribute('height', h); else big.removeAttribute('height');
    big.src = desktopSrc || photo.href;
    big.alt = (photo.querySelector('img') || {}).alt || '';
    var count = dialog.querySelector('.lb-count');
    if (count) count.textContent = photos.length > 1 ? (at + 1) + ' / ' + photos.length : '';
  }
  if (dialog) {
    var prev = dialog.querySelector('.lb-prev');
    var next = dialog.querySelector('.lb-next');
    if (prev) prev.addEventListener('click', function () { show(at - 1); });
    if (next) next.addEventListener('click', function () { show(at + 1); });
    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(at - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(at + 1); }
    });
    var startX = null;
    dialog.addEventListener('pointerdown', function (event) { startX = event.clientX; });
    dialog.addEventListener('pointerup', function (event) {
      if (startX === null) return;
      var dx = event.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) show(dx < 0 ? at + 1 : at - 1);
    });
  }

  document.addEventListener('click', function (event) {
    var photo = event.target.closest && event.target.closest('a.ph, .strip a');
    if (photo && dialog && dialog.showModal) {
      event.preventDefault();
      photos = [].slice.call(document.querySelectorAll('a.ph, .strip a'));
      var several = photos.length > 1;
      [].forEach.call(dialog.querySelectorAll('.lb-prev, .lb-next'), function (button) { button.hidden = !several; });
      show(photos.indexOf(photo));
      dialog.showModal();
      return;
    }
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href') || '';
    var name = link.getAttribute('data-ev')
      || (/wa\.me\//.test(href) ? 'whatsapp'
      : /^tel:/.test(href) ? 'call'
      : /^mailto:/.test(href) ? 'email'
      : /google\.com\/maps/.test(href) ? 'directions'
      : /#deposit/.test(href) ? 'deposit'
      : '');
    if (!name) return;
    var place = link.closest('.thumb,.quick,.rail,.book,.top,footer');
    var map = { thumb: 'mobile_bar', quick: 'quick_actions', rail: 'desktop_strip', book: 'booking', top: 'header' };
    var key = place ? place.className.split(' ')[0] : '';
    track(name, (place && map[key]) || (place ? 'footer' : 'page'));
  });
})();
