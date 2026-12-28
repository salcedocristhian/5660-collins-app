/* 5660 Collins · Progress "model first" layout.
   One toolbar over the 3D model (Tour · Floor · Details); every other menu is folded away until Details is opened.
   Two views on the same model: Hallway Remediation and Stairs (lazy module assets/stairs.js).
   Feature flags: ?focus=0 restores the previous layout; ?stairs=0 disables the Stairs view. */
(function () {
  'use strict';
  var B = window.__B5660; if (!B) return;
  if (/[?&]focus=0/.test(location.search)) return;
  var STAIRS_ON = !/[?&]stairs=0/.test(location.search), STAIRS_VER = '20261228-focus2';
  var viewer = document.querySelector('.viewer'); if (!viewer) return;
  var embedded = false; try { embedded = window.parent !== window && !!window.frameElement; } catch (e) { }
  var L = function (es, en) { return B.lang === 'en' ? en : es; };
  var $ = function (id) { return document.getElementById(id); };
  var view = 'hallways', want = 'hallways', open = false, snap = null, loading = null, failed = false;

  var css = document.createElement('style'); css.id = 'pf-css';
  css.textContent = 'body.pf header,body.pf .envbar,body.pf .vtools,body.pf #bChip{display:none!important}' +
    'body.pf .wrap{display:block!important;padding:0 0 18px!important;max-width:none!important}' +
    'body.pf:not(.pf-open) #bldPanel,body.pf:not(.pf-open) #intPanel,body.pf:not(.pf-open) .envpanel,body.pf:not(.pf-open) .pfdet{display:none!important}' +
    'body.pf.pf-stairs #bldPanel,body.pf.pf-stairs #intPanel,body.pf.pf-stairs .envpanel,body.pf.pf-stairs .pfhall,body.pf.pf-stairs .envleg,body.pf.pf-stairs .envcard,body.pf.pf-stairs .envx,body.pf.pf-stairs .envtag,body.pf.pf-stairs #tourCard,body.pf.pf-stairs .phud,body.pf.pf-stairs .pcard,body.pf.pf-stairs #capPill{display:none!important}' +
    'body.pf:not(.pf-stairs) .pfst{display:none!important}' +
    'body.pf .envleg{top:58px!important;display:none}body.pf .envleg.open{display:block}' +
    'body.pf .envcard:not(.mini){top:58px!important;max-height:calc(100% - 130px)!important}' +
    '.pfbar{position:absolute;left:10px;top:10px;right:10px;z-index:8;display:flex;gap:6px;align-items:center;pointer-events:none;flex-wrap:nowrap}.pfbar>*{pointer-events:auto}' +
    '.pfbar button,.pfbar select{font:inherit;font-weight:700;font-size:.86rem;min-height:40px;padding:0 13px;border-radius:999px;border:1px solid var(--line,#d5dbd7);background:rgba(255,255,255,.96);color:#17231F;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08)}' +
    '.pfbar button.pri{background:#1F5A5C;border-color:#1F5A5C;color:#fff}.pfbar button[aria-expanded=true],.pfbar .pfseg button[aria-pressed=true]{background:#17231F;border-color:#17231F;color:#fff}' +
    '.pfbar select{max-width:118px;padding:0 8px}.pfbar .sp{flex:1}.pfbar .pfseg{display:inline-flex;gap:0;border-radius:999px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)}.pfbar .pfseg button{border-radius:0;box-shadow:none;padding:0 11px}' +
    '.pfbar button:focus-visible,.pfbar select:focus-visible{outline:3px solid #2F7FD6;outline-offset:2px}' +
    '.pfdet{margin:12px 2px 0;border:1px solid var(--line,#d5dbd7);border-radius:18px;background:var(--surface,#fff);color:var(--ink,#17231F);padding:12px 14px}' +
    '.pfhall{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.pfhall .pfseg{display:inline-flex;border:1px solid var(--line,#d5dbd7);border-radius:999px;overflow:hidden}.pfhall .pfseg button{font:inherit;font-weight:700;font-size:.84rem;min-height:40px;padding:0 14px;border:0;background:none;color:inherit;cursor:pointer}.pfhall .pfseg button[aria-pressed=true]{background:#17231F;color:#fff}.pfhall a{font-size:.86rem;font-weight:700;color:#1F5A5C;margin-left:auto}' +
    '.pfmsg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;background:rgba(23,35,31,.9);color:#fff;border-radius:12px;padding:10px 14px;font-size:.86rem;max-width:80%;text-align:center}' +
    '@media(max-width:640px){.pfbar button,.pfbar select{font-size:.8rem;padding:0 10px}.pfbar .pfseg button{padding:0 9px}.pfbar select{max-width:92px}body.pf.pf-stairs .pfbar{flex-wrap:wrap}}' +
    '@media(min-width:641px){.envcard.mini{top:auto;bottom:106px;left:8px;right:auto;max-width:calc(100% - 16px);max-height:none;overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 6px 0 12px;min-height:40px;border-radius:999px;background:rgba(255,255,255,.94);color:#17231F;box-shadow:0 4px 14px rgba(0,0,0,.14);cursor:pointer}.envcard.mini>*{display:none}.envcard.mini>h4{display:block;margin:0;font-size:.84rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.envcard.mini>h4 .envdot{display:inline-block}.envmore{display:inline-flex!important;align-items:center;justify-content:center;min-height:36px;min-width:36px;padding:0 8px;border:0;border-radius:999px;background:none;font:inherit;font-weight:700;font-size:.8rem;color:#1F5A5C;cursor:pointer;flex:0 0 auto}.envcard:not(.mini)>.envmore{position:absolute;top:2px;right:6px}body.pf .envcard.mini{max-width:420px}}' +
    '@media(prefers-color-scheme:dark){.pfdet{background:#1b2421;color:#edf4f0;border-color:#2c3a35}}';
  document.head.appendChild(css);
  document.body.classList.add('pf');

  var bar = document.createElement('div'); bar.className = 'pfbar'; bar.setAttribute('role', 'toolbar');
  bar.innerHTML = '<button type="button" class="pri" id="pfTour"></button><select id="pfFloor"></select><span class="pfseg pfst" role="group" id="pfLayer"><button type="button" data-l="press" aria-pressed="true"></button><button type="button" data-l="infill" aria-pressed="false"></button></span><span class="sp"></span><button type="button" id="pfInfo" aria-pressed="false">ⓘ</button><button type="button" id="pfMore" aria-expanded="false"></button>';
  viewer.appendChild(bar);
  var det = document.createElement('section'); det.className = 'pfdet';
  det.innerHTML = '<div class="pfhall"><span class="pfseg" role="group"><button type="button" id="pfAcc" aria-pressed="true"></button><button type="button" id="pfSch" aria-pressed="false"></button></span><a id="pfYour" target="_top" href="./coastal.html"></a></div><div class="pfst" id="pfStairsDet"></div>';
  viewer.insertAdjacentElement('afterend', det);

  function floorOpts() {
    var s = $('pfFloor'), cur = s.value, h = '<option value="">' + L('Piso', 'Floor') + '</option>';
    for (var f = 21; f >= 2; f--) { var lb = B.lab(f); h += '<option value="' + lb + '">' + (lb === 'PH' ? 'Penthouse' : L('Piso ', 'Floor ') + lb) + '</option>'; }
    s.innerHTML = h; var mine = B.myFloor ? B.lab(B.myFloor) : ''; s.value = view === 'stairs' && cur ? cur : mine;
  }
  function texts() {
    var st = window.STAIRS5660 && window.STAIRS5660.state, playing = view === 'stairs' ? st && st.playing : window.__envTwin && window.__envTwin.tour.playing;
    $('pfTour').textContent = playing ? '❚❚ ' + L('Pausa', 'Pause') : '▶ ' + L('Recorrido', 'Tour');
    $('pfMore').textContent = (open ? '✕ ' : '') + L('Detalles', 'Details') + (open ? '' : ' ▾'); $('pfMore').setAttribute('aria-expanded', open);
    $('pfInfo').setAttribute('aria-label', L('Leyenda de colores', 'Color legend')); $('pfInfo').hidden = true;
    $('pfFloor').setAttribute('aria-label', L('Elegir piso', 'Choose floor'));
    var lb = $('pfLayer').children; lb[0].textContent = L('Presurización', 'Pressurization'); lb[1].textContent = L('Infill', 'Guardrail infill');
    if (st && view === 'stairs' && document.activeElement !== $('pfFloor')) { var fl = window.STAIRS5660.floorLabel(st.floor); if ($('pfFloor').value !== fl) $('pfFloor').value = fl; }
    if (st) { lb[0].setAttribute('aria-pressed', st.layer === 'press'); lb[1].setAttribute('aria-pressed', st.layer === 'infill'); }
    $('pfAcc').textContent = L('Realizado', 'Accomplished'); $('pfSch').textContent = L('Programado', 'Scheduled');
    var on = !!(window.ENV5660 && window.ENV5660.on); $('pfAcc').setAttribute('aria-pressed', on); $('pfSch').setAttribute('aria-pressed', !on);
    var mine = B.myFloor ? B.lab(B.myFloor) : ''; $('pfYour').textContent = L('Tu pasillo: reporte y fotos →', 'Your hallway: report and photos →'); $('pfYour').href = './coastal.html' + (mine ? '?floor=' + encodeURIComponent(mine) : '') + (B.lang === 'en' ? '' : (mine ? '&' : '?') + 'lang=es');
    bar.setAttribute('aria-label', view === 'stairs' ? L('Escaleras', 'Stairs') : L('Remediación de pasillos', 'Hallway remediation'));
  }

  /* ---------- fit the model to the screen ---------- */
  function fit() {
    var H = window.innerHeight - viewer.getBoundingClientRect().top - 8;
    try {
      if (embedded && !document.body.classList.contains('pimm')) {
        var fe = window.frameElement, P = window.parent, top = fe.getBoundingClientRect().top + P.scrollY, nh = 0;
        [].forEach.call(P.document.querySelectorAll('.bottom-tabs,.tabbar,nav.bottom-nav,.app-nav,nav'), function (n) { var cs = P.getComputedStyle(n), r = n.getBoundingClientRect(); if (cs.position === 'fixed' && cs.display !== 'none' && r.height < 140 && r.width > P.innerWidth * 0.6 && r.bottom >= P.innerHeight - 4) nh = Math.max(nh, r.height); });
        H = P.innerHeight - top - nh - (viewer.getBoundingClientRect().top + window.scrollY) - 10;
      }
    } catch (e) { }
    H = Math.max(380, Math.round(H));
    if (Math.abs(viewer.clientHeight - H) > 2) { viewer.style.setProperty('height', H + 'px', 'important'); try { B.resize(); } catch (e) { } }
    try { if (embedded) parent.postMessage({ type: 'collins-recon-height', height: Math.ceil(document.querySelector('.wrap').getBoundingClientRect().height + 8) }, '*'); } catch (e) { }
  }
  var fitT = 0; function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fit, 60); }
  window.addEventListener('resize', fitSoon);
  try { if (embedded) window.parent.addEventListener('resize', fitSoon); } catch (e) { }
  [0, 300, 1200, 3000, 6000].forEach(function (ms) { setTimeout(fit, ms); });
  try { new ResizeObserver(fitSoon).observe(det); } catch (e) { }

  /* ---------- hallways ---------- */
  function setFloor(lb) {
    if (!lb) return;
    try { localStorage.setItem('collins-my-floor', lb); } catch (e) { }
    var done = false;
    try { if (embedded) { var ps = window.parent.document.getElementById('myFloorNumber'); if (ps) { ps.value = lb; ps.dispatchEvent(new Event('change', { bubbles: true })); done = true; } } } catch (e) { }
    if (!done) window.postMessage({ type: 'collins-myfloor', label: lb }, location.origin);
    setTimeout(function () { try { if (window.ENV5660 && window.ENV5660.on) window.__envTwin.focusFloor(lb); } catch (e) { } texts(); }, 120);
  }
  function hallTour() {
    var E = window.__envTwin; if (!E) return;
    if (E.tour.playing) { E.pause(); texts(); return; }
    if (B.mode !== 'building') { try { B.setMode('building'); } catch (e) { } }
    if (E.tour.scenes.length && E.tour.kind === 'one' && window.ENV5660.on && E.tour.i >= 0 && E.tour.i < E.tour.scenes.length - 1) E.play(); else E.load('one');
    texts();
  }

  /* ---------- stairs (lazy) ---------- */
  function msg(t) { var m = viewer.querySelector('.pfmsg'); if (!t) { if (m) m.remove(); return; } if (!m) { m = document.createElement('div'); m.className = 'pfmsg'; m.setAttribute('role', 'status'); viewer.appendChild(m); } m.textContent = t; }
  function loadStairs() {
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = './assets/stairs.js?v=' + STAIRS_VER; s.onload = res; s.onerror = function () { rej(new Error('stairs.js')); }; document.head.appendChild(s);
    }).then(function () {
      return Promise.all([fetch('./data/stairs-v1.json?v=' + STAIRS_VER).then(function (r) { if (!r.ok) throw new Error('stairs data'); return r.json(); }), fetch('./data/permits.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })]);
    }).then(function (a) {
      var S = window.STAIRS5660; if (!S || !S.init) throw new Error('stairs module'); S.detailsEl = $('pfStairsDet'); S.onchange = texts; S.init(a[0], a[1]);
    });
    return loading;
  }
  function enterStairs() {
    var E = window.__envTwin, ENV = window.ENV5660;
    snap = { env: !!(ENV && ENV.on), playing: !!(E && E.tour.playing), p: B.cam.position.clone(), t: B.controls.target.clone(), auto: B.controls.autoRotate };
    try { if (E) E.pause(); } catch (e) { }
    try { B.pilotPause(); B.bPause(); B.bldPrep(); if (E) E.setOn(false); } catch (e) { }
    B.controls.autoRotate = false; view = 'stairs'; document.body.classList.add('pf-stairs'); floorOpts(); texts(); fitSoon();
    var f = B.myFloor || 2; window.STAIRS5660.enter({ floor: Math.max(2, f) }); $('pfFloor').value = B.lab(Math.max(2, f)); texts();
  }
  function exitStairs() {
    try { window.STAIRS5660.exit(); } catch (e) { }
    view = 'hallways'; document.body.classList.remove('pf-stairs');
    if (snap) { try { B.flyTo(snap.p, snap.t); if (snap.env && window.__envTwin) { window.__envTwin.setOn(true); window.__envTwin.texts(); if (snap.playing) window.__envTwin.play(); } } catch (e) { } snap = null; }
    floorOpts(); texts(); fitSoon();
  }
  function apply() {
    if (want === view) return;
    if (want === 'stairs') {
      if (!STAIRS_ON || failed) { want = 'hallways'; return; }
      msg(L('Cargando escaleras…', 'Loading stairs…'));
      loadStairs().then(function () { msg(''); if (want === 'stairs' && view !== 'stairs') enterStairs(); })
        .catch(function (e) { failed = true; loading = null; want = 'hallways'; msg(L('La vista de escaleras no está disponible. El resto del modelo sigue funcionando.', 'The stairs view is unavailable. The rest of the model still works.')); setTimeout(function () { msg(''); }, 4500); try { console.warn('stairs view', e); } catch (x) { } });
    } else exitStairs();
  }
  function setView(v) { want = v === 'stairs' ? 'stairs' : 'hallways'; apply(); }

  /* ---------- wiring ---------- */
  $('pfTour').onclick = function () { if (view === 'stairs') { var S = window.STAIRS5660; S.state.playing ? S.pause() : S.play(); } else hallTour(); texts(); };
  $('pfFloor').onchange = function () { var lb = this.value; if (!lb) return; if (view === 'stairs') { var f = lb === 'PH' ? 21 : (+lb <= 12 ? +lb : +lb - 1); window.STAIRS5660.setFloor(f, true); } else setFloor(lb); };
  $('pfMore').onclick = function () { open = !open; if (viewer.nextElementSibling !== det) viewer.insertAdjacentElement('afterend', det); document.body.classList.toggle('pf-open', open); texts(); fitSoon(); if (open) setTimeout(function () { try { det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); if (embedded) { var r = window.frameElement.getBoundingClientRect(), y = det.getBoundingClientRect().top; parent.scrollTo({ top: parent.scrollY + r.top + y - 90, behavior: 'smooth' }); } } catch (e) { } }, 140); };
  $('pfInfo').onclick = function () { var l = $('envLeg'); if (!l) return; var o = l.classList.toggle('open'); this.setAttribute('aria-pressed', o); };
  $('pfLayer').onclick = function (e) { var b = e.target.closest('[data-l]'); if (!b || !window.STAIRS5660) return; window.STAIRS5660.pause(); window.STAIRS5660.state.scene = -1; window.STAIRS5660.setLayer(b.dataset.l); texts(); };
  $('pfAcc').onclick = function () { var b = $('envToggle'); if (b) b.click(); texts(); fitSoon(); };
  $('pfSch').onclick = function () { var b = $('envSched'); if (b) b.click(); texts(); fitSoon(); };
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.type === 'collins-progress-view') setView(e.data.view);
    if (e.data.type === 'collins-language' || e.data.type === 'collins-myfloor') setTimeout(function () { floorOpts(); texts(); if (window.STAIRS5660 && window.STAIRS5660.ready) window.STAIRS5660.texts(); }, 60);
    if (e.data.type === 'collins-visibility') { if (!e.data.visible && window.STAIRS5660 && window.STAIRS5660.ready) window.STAIRS5660.pause(); fitSoon(); }
  });
  setInterval(function () { texts(); }, 900);
  floorOpts(); texts();
  window.__pf5660 = { setView: setView, fit: fit, get view() { return view; }, get open() { return open; } };
  if (/[?&]view=stairs/.test(location.search)) setTimeout(function () { setView('stairs'); }, 3200);
})();
