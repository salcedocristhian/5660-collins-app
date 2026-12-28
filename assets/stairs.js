/* 5660 Collins · Stairs view (stair pressurization + guardrail infill) on the existing building model.
   Lazy module: loaded by progress-focus.js the first time the Stairs view opens.
   Reuses the renderer, camera, controls and render loop of reconstruction.html (window.__B5660).
   Engineering data lives in data/stairs-v1.json; this file only draws it. No photographs, PDFs or downloads. */
(function () {
  'use strict';
  var B = window.__B5660; if (!B || !B.THREE) return;
  var T = B.THREE, FH = B.FH, CX = B.CX, CZ = B.CZ;
  var S = window.STAIRS5660 = window.STAIRS5660 || {};
  S.on = false; S.ready = false; S.tick = function () { };
  var REDUCED = false; try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
  var L = function (es, en) { return B.lang === 'en' ? en : es; };
  var tx = function (o) { return o ? (B.lang === 'en' ? o.en : o.es) : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var DATA = null, PERMITS = null, G = null, owned = [], stairs = {}, exhaust = null;
  var st = { layer: 'press', floor: 2, focus: 'ST2', playing: false, t: 0, speed: 1, scene: -1, last: 0, drive: false, open: false };
  var ui = {}, tags = [], viewer = document.querySelector('.viewer');
  var own = function (o) { owned.push(o); return o; };
  var BLUE = 0x2F7FD6, AMBER = 0xE39A2B, TEAL = 0x1F8A80;

  function floorLabel(f) { return f >= 21 ? 'PH' : B.lab(f); }
  function levels() { var a = []; for (var f = 2; f <= 21; f++) a.push(f); return a; }

  /* ---------- geometry ---------- */
  function meshTex() {
    var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d');
    g.clearRect(0, 0, 64, 64); g.fillStyle = 'rgba(31,138,128,.38)'; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(31,138,128,1)'; g.lineWidth = 3; for (var i = 0; i <= 64; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); }
    var t = own(new T.CanvasTexture(c)); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 3); return t;
  }
  function flightsFor(sd) {
    var out = [], y = 0, s = -1, lane = -1, GEO = DATA.geometry, Lb = sd.length, W = GEO.boxWidth;
    DATA.levels.segments.forEach(function (seg) {
      for (var f = seg.from; f < seg.to; f++) {
        if (f + 1 > sd.topLevel) return;
        var N = seg.flights.reduce(function (a, b) { return a + b; }, 0), h = FH / N;
        seg.flights.forEach(function (n) {
          var run = seg.flights.length === 1 ? Lb - GEO.landing : Lb - 2 * GEO.landing, d = Math.min(GEO.tread, run / (n - 1)), tot = (n - 1) * d;
          out.push({ y: y, n: n, h: h, d: d, tot: tot, s: s, lane: lane, z: lane * W / 4, f: f });
          y += n * h; s = -s; lane = -lane;
        });
      }
    });
    return out;
  }
  function buildStair(sd, mats) {
    var GEO = DATA.geometry, Lb = sd.length, W = GEO.boxWidth, fw = GEO.flightWidth - 0.2;
    var g = new T.Group(); g.position.set(sd.plan[0] - CX, 0, sd.plan[1] - CZ); g.rotation.y = -sd.angle;
    var fl = flightsFor(sd), nSteps = fl.reduce(function (a, F) { return a + F.n - 1; }, 0);
    var unit = mats.unit, steps = new T.InstancedMesh(unit, mats.step, nSteps), slabs = new T.InstancedMesh(unit, mats.step, fl.length * 2), infill = new T.InstancedMesh(mats.plane, mats.infill, fl.length);
    var M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), SC = new T.Vector3(), AX = new T.Vector3(0, 0, 1), k = 0, rail = [];
    fl.forEach(function (F, i) {
      for (var j = 0; j < F.n - 1; j++) { P.set(F.s * F.tot / 2 - F.s * (j + 0.5) * F.d, F.y + (j + 1) * F.h - F.h / 2, F.z); SC.set(F.d, F.h, fw); M.compose(P, Q.identity(), SC); steps.setMatrixAt(k++, M); }
      var rise = (F.n - 1) * F.h, len = Math.sqrt(F.tot * F.tot + rise * rise), ang = Math.atan2(rise, F.tot) * (-F.s);
      P.set(0, F.y + rise / 2 - 0.25, F.z); Q.setFromAxisAngle(AX, ang); SC.set(len, 0.45, fw); M.compose(P, Q, SC); slabs.setMatrixAt(i * 2, M);
      var lx = Lb / 2 - F.tot / 2, top = F.y + F.n * F.h;
      P.set(-F.s * (F.tot / 2 + lx / 2), top - 0.25, 0); SC.set(lx, 0.5, W); M.compose(P, Q.identity(), SC); slabs.setMatrixAt(i * 2 + 1, M);
      /* guard at the inner (well) edge of the flight: existing rails + new infill panel */
      var zr = F.lane * 0.22, x0 = F.s * F.tot / 2, x1 = -F.s * F.tot / 2, y0 = F.y + F.h, y1 = F.y + F.n * F.h, gh = GEO.guardHeight;
      rail.push(x0, y0 + gh, zr, x1, y1 + gh, zr, x0, y0 + gh / 2, zr, x1, y1 + gh / 2, zr, x0, y0, zr, x0, y0 + gh, zr, x1, y1, zr, x1, y1 + gh, zr);
      M.set(x1 - x0, 0, 0, x0, y1 - y0, gh - 0.5, 0, y0 + 0.3, 0, 0, 1, zr, 0, 0, 0, 1); infill.setMatrixAt(i, M);
    });
    steps.instanceMatrix.needsUpdate = slabs.instanceMatrix.needsUpdate = infill.instanceMatrix.needsUpdate = true; infill.renderOrder = 6;
    var rg = own(new T.BufferGeometry()); rg.setAttribute('position', new T.Float32BufferAttribute(rail, 3)); var rails = new T.LineSegments(rg, mats.rail);
    var top = Math.min(B.FH * 21 + 8, sd.topLevel >= 22 ? 208 : 200), bg = own(new T.BoxGeometry(Lb + 1.2, top, W + 1.2));
    var boxM = own(new T.MeshBasicMaterial({ color: sd.pressurized ? TEAL : 0x8A9390, transparent: true, opacity: 0.07, depthWrite: false, side: T.DoubleSide }));
    var box = new T.Mesh(bg, boxM); box.position.y = top / 2; box.renderOrder = 4;
    var eg = own(new T.EdgesGeometry(bg)), edges = new T.LineSegments(eg, own(new T.LineBasicMaterial({ color: sd.pressurized ? 0x1F5A5C : 0x6B7672, transparent: true, opacity: 0.9 }))); edges.position.y = top / 2;
    g.add(box, edges, slabs, steps, rails, infill);
    var R = { sd: sd, g: g, infill: infill, top: top, stairTop: (Math.min(sd.topLevel, 22) - 1) * FH, air: null, fan: null, relief: null, boxM: boxM, W: W, L: Lb };
    if (sd.pressurized) {
      var N = 16, air = new T.InstancedMesh(mats.cone, mats.air, N); air.renderOrder = 7; g.add(air); R.air = air; R.airN = N;
      var out = sd.out || 1, fan = new T.Group(); fan.position.set(0, FH - 2.2, out * (W / 2 + 5));
      var fb = new T.Mesh(mats.unit, mats.equip); fb.scale.set(4.5, 2.6, 3); var duct = new T.Mesh(mats.unit, mats.duct); duct.scale.set(2.2, 1.6, 4.4); duct.position.z = -out * 3; var intake = new T.Mesh(mats.unit, mats.duct); intake.scale.set(2.2, 1.6, 5); intake.position.z = out * 4;
      fan.add(fb, duct, intake); g.add(fan); R.fan = fan;
      var rel = new T.Group();
      if (sd.relief === 'roof') { rel.position.set(0, R.top + 1.2, 0); var hood = new T.Mesh(mats.cyl, mats.equip); hood.scale.set(2.4, 2.4, 2.4); rel.add(hood); }
      else { rel.position.set(Lb / 4, 19 * FH + 7, out * (W / 2 + 2.2)); var dm = new T.Mesh(mats.unit, mats.equip); dm.scale.set(3, 1.6, 4.4); rel.add(dm); }
      var arr = new T.Mesh(mats.cone, mats.relief); arr.scale.set(1.3, 1.3, 1.3); if (sd.relief !== 'roof') { arr.rotation.x = out * Math.PI / 2; } rel.add(arr); rel.userData.arr = arr; rel.userData.roof = sd.relief === 'roof'; rel.userData.out = out;
      g.add(rel); R.relief = rel;
    }
    return R;
  }
  function build() {
    G = new T.Group(); G.visible = false; G.name = 'stairs5660'; B.bG.add(G);
    var mats = {
      unit: own(new T.BoxGeometry(1, 1, 1)), plane: (function () { var p = own(new T.PlaneGeometry(1, 1)); p.translate(0.5, 0.5, 0); return p; })(),
      cone: own(new T.ConeGeometry(0.55, 1.7, 10)), cyl: own(new T.CylinderGeometry(1, 0.8, 0.8, 16)),
      step: own(new T.MeshStandardMaterial({ color: 0xC4BEB1, roughness: 0.95 })), rail: own(new T.LineBasicMaterial({ color: 0x39423F })),
      infill: own(new T.MeshBasicMaterial({ map: meshTex(), transparent: true, side: T.DoubleSide, depthWrite: false })),
      air: own(new T.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.9, depthTest: false })),
      relief: own(new T.MeshBasicMaterial({ color: 0x6C7BD9, transparent: true, opacity: 0.95, depthTest: false })),
      equip: own(new T.MeshStandardMaterial({ color: 0x2F7FD6, roughness: 0.5 })), duct: own(new T.MeshStandardMaterial({ color: 0x9FB4C0, roughness: 0.6 })),
      amber: own(new T.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.95, depthTest: false }))
    };
    S.mats = mats;
    DATA.stairs.forEach(function (sd) { var R = buildStair(sd, mats); stairs[sd.id] = R; G.add(R.g); });
    /* corridor exhaust on the selected floor (route approximated from M-3.0 / M-4.0) */
    exhaust = new T.Group(); var ax = 78.6 - CX, z0 = 88 - CZ, z1 = 57 - CZ;
    var d = new T.Mesh(mats.unit, mats.amber); d.scale.set(0.9, 0.6, Math.abs(z1 - z0)); d.position.set(ax, 8.1, (z0 + z1) / 2); d.renderOrder = 6; exhaust.add(d);
    [z0, z1].forEach(function (z) { var gq = new T.Mesh(mats.unit, mats.amber); gq.scale.set(2, 0.25, 2); gq.position.set(ax, 7.7, z); gq.renderOrder = 6; exhaust.add(gq); });
    var ea = new T.InstancedMesh(mats.cone, mats.amber, 5); ea.renderOrder = 7; exhaust.add(ea); exhaust.userData = { arrows: ea, ax: ax, z0: z0, z1: z1 };
    var riser = new T.Mesh(mats.unit, mats.amber); riser.scale.set(0.9, 19 * FH, 0.9); riser.position.set(83 - CX, FH + 19 * FH / 2, 60 - CZ); riser.renderOrder = 6; G.add(riser); S.riser = riser;
    G.add(exhaust);
  }

  /* ---------- UI ---------- */
  function buildUI() {
    var css = document.createElement('style'); css.id = 'stairs-css';
    css.textContent = '.sttag{position:absolute;z-index:6;transform:translate(-50%,-50%);font:inherit;font-size:.72rem;font-weight:700;color:#fff;background:rgba(23,35,31,.84);border:0;border-radius:999px;padding:4px 10px;white-space:nowrap;cursor:pointer;min-height:26px}.sttag.sm{background:rgba(47,127,214,.92);font-weight:600;pointer-events:none}.sttag[aria-pressed=true]{background:#1F5A5C;outline:2px solid #fff}' +
      '.ststamp{position:absolute;left:10px;top:58px;z-index:6;font-size:.68rem;font-weight:700;color:#7A5514;background:rgba(255,246,224,.95);border:1px dashed #B98A2E;border-radius:8px;padding:3px 8px;max-width:calc(100% - 20px)}' +
      '.stchip{position:absolute;left:10px;right:10px;bottom:62px;z-index:7;background:var(--surface,#fff);color:var(--ink,#17231F);border:1px solid var(--line,#d5dbd7);border-radius:14px;padding:9px 12px;font-size:.84rem;line-height:1.4;box-shadow:0 8px 24px rgba(0,0,0,.14);max-width:520px;cursor:pointer}.stchip b{display:block;font-size:.92rem}.stchip .stnote{display:block;font-style:normal;font-size:.66rem;font-weight:700;color:#8E5B00;letter-spacing:.01em;margin-bottom:2px}.stchip p{margin:4px 0 0;display:none}.stchip.open p{display:block}.stchip small{float:right;color:#1F5A5C;font-weight:700;margin-left:10px}' +
      '.stx{position:absolute;left:10px;right:10px;bottom:10px;z-index:7;display:flex;gap:6px;align-items:center}.stx button,.stx select{font:inherit;font-weight:600;font-size:.84rem;min-height:40px;min-width:40px;padding:0 10px;border-radius:999px;border:1px solid var(--line,#d5dbd7);background:rgba(255,255,255,.95);color:#17231F;cursor:pointer}.stx button.pri{background:#1F5A5C;border-color:#1F5A5C;color:#fff}.stx input[type=range]{flex:1;min-width:50px;accent-color:#1F5A5C}.stx .inf{font-size:.7rem;font-weight:600;background:rgba(255,255,255,.92);color:#17231F;border-radius:999px;padding:4px 8px;white-space:nowrap}' +
      '.stx button:focus-visible,.sttag:focus-visible,.stchip:focus-visible{outline:3px solid #2F7FD6;outline-offset:2px}' +
      '.stdet h3{font-size:1rem;margin:14px 0 6px}.stdet h3:first-child{margin-top:0}.stdet p,.stdet li{font-size:.86rem;line-height:1.45}.stdet ul,.stdet ol{padding-left:20px;margin:4px 0}.stdet .row{border:1px solid var(--line,#d5dbd7);border-radius:12px;padding:9px 11px;margin:6px 0}.stdet .row b{display:block}.stdet .pill{display:inline-block;font-size:.7rem;font-weight:700;border-radius:999px;padding:2px 8px;margin:3px 0;background:#FFF1D6;color:#7A5514}.stdet .pill.ok{background:#DDF1E4;color:#1D5B34}.stdet .pend{color:#8E5B00;font-weight:600}.stdet small{color:var(--muted,#64766c);display:block}' +
      '@media(max-width:640px){.stx{gap:4px}.stx button{min-width:36px;padding:0 6px}.stx select{max-width:58px;padding:0 2px}.stx .inf{display:none}}';
    document.head.appendChild(css); ui.css = css;
    var wrap = document.createElement('div'); wrap.className = 'stui'; wrap.hidden = true;
    wrap.innerHTML = '<div class="ststamp" id="stStamp" hidden></div><div class="stchip" id="stChip" role="button" tabindex="0" aria-expanded="false" aria-live="polite"></div>' +
      '<div class="stx" role="group" id="stX"><button type="button" id="stReplay">⟲</button><button type="button" id="stPrev">◀</button><button type="button" class="pri" id="stPlay">▶</button><button type="button" id="stNext">▶▶</button><input type="range" id="stScrub" min="0" max="1000" value="0"><select id="stSpeed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><span class="inf" id="stInf"></span></div>';
    viewer.appendChild(wrap); ui.wrap = wrap;
    DATA.stairs.forEach(function (sd) { var b = document.createElement('button'); b.type = 'button'; b.className = 'sttag'; b.dataset.st = sd.id; b.onclick = function () { pause(); focusStair(sd.id, true); }; wrap.appendChild(b); tags.push({ el: b, kind: 'stair', id: sd.id }); });
    ['fan', 'relief'].forEach(function (k) { var b = document.createElement('span'); b.className = 'sttag sm'; wrap.appendChild(b); tags.push({ el: b, kind: k }); });
    var $ = function (id) { return document.getElementById(id); };
    ui.chip = $('stChip'); ui.stamp = $('stStamp'); ui.play = $('stPlay'); ui.scrub = $('stScrub'); ui.inf = $('stInf');
    var tog = function () { st.open = !st.open; if (st.open) pause(); chip(); };
    ui.chip.onclick = tog; ui.chip.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } };
    ui.play.onclick = function () { st.playing ? pause() : play(); };
    $('stReplay').onclick = function () { seek(0); play(); };
    $('stPrev').onclick = function () { step(-1); }; $('stNext').onclick = function () { step(1); };
    ui.scrub.oninput = function () { pause(); seek(total() * ui.scrub.value / 1000); };
    $('stSpeed').onchange = function () { st.speed = +this.value || 1; };
    ui.userStop = function () { if (st.playing) pause(); st.drive = false; };
    ui.key = function (e) { if (!S.on || e.target.closest('input,select,textarea')) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') pause(); };
    texts();
  }
  function texts() {
    if (!ui.wrap) return; ui.stamp.textContent = tx(DATA.notice);
    var lb = { stReplay: L('Repetir', 'Replay'), stPrev: L('Anterior', 'Previous'), stNext: L('Siguiente', 'Next'), stScrub: L('Tiempo del recorrido', 'Tour time'), stSpeed: L('Velocidad', 'Speed') };
    Object.keys(lb).forEach(function (id) { document.getElementById(id).setAttribute('aria-label', lb[id]); });
    tags.forEach(function (t) { if (t.kind === 'stair') { var sd = stairs[t.id].sd; t.el.textContent = L('Escalera ', 'Stair ') + sd.id.slice(2); t.el.setAttribute('aria-label', tx(sd)); } else t.el.textContent = t.kind === 'fan' ? L('Ventilador', 'Supply fan') : L('Alivio', 'Relief'); });
    chip(); details();
  }
  function permit(id) { var p = PERMITS && (PERMITS.items || []).filter(function (x) { return x.id === id; })[0]; if (!p) return null; var e = B.lang === 'en' ? {} : (p.es || {}); return { number: p.number, scope: e.scope || p.scope, status: e.status || p.status, next: e.next || p.next, note: e.note || p.note, asOf: p.asOf, group: p.group }; }
  function chip() {
    if (!ui.chip) return; var sc = st.scene >= 0 ? DATA.tour[st.scene] : null, h, p;
    if (sc) { var c = tx(sc); h = c[0]; p = c[1]; }
    else if (st.layer === 'infill') { h = L('Infill en guardrails · Escaleras 1, 2 y 3', 'Guardrail infill · Stairs 1, 2 and 3'); p = tx(DATA.objects.filter(function (o) { return o.id === 'infill'; })[0]); }
    else { var sd = stairs[st.focus].sd; h = L('Escalera ', 'Stair ') + sd.id.slice(2) + ' · ' + (sd.pressurized ? L('presurización planeada', 'pressurization planned') : L('ventilación natural', 'natural ventilation')); p = tx(sd) + ' ' + DATA.objects.filter(function (o) { return o.stair === sd.id; }).map(tx).join(' '); }
    ui.chip.className = 'stchip' + (st.open ? ' open' : ''); ui.chip.setAttribute('aria-expanded', st.open);
    ui.chip.innerHTML = '<i class="stnote">' + esc(tx(DATA.notice)) + '</i><small>' + (st.open ? '✕' : L('Detalle', 'Details') + ' ▴') + '</small><b>' + esc(h) + '</b><p>' + esc(p) + '</p>';
    ui.play.textContent = st.playing ? '❚❚' : '▶'; ui.play.setAttribute('aria-label', st.playing ? L('Pausar', 'Pause') : L('Reproducir recorrido', 'Play tour'));
    ui.inf.textContent = (st.scene >= 0 ? (st.scene + 1) : 0) + '/' + DATA.tour.length + ' · ' + Math.round(total()) + ' s';
    tags.forEach(function (t) { if (t.kind === 'stair') t.el.setAttribute('aria-pressed', t.id === st.focus); });
    if (S.onchange) try { S.onchange(st); } catch (e) { }
  }
  function details() {
    var el = S.detailsEl; if (!el || !DATA) return;
    var row = function (title, pill, ok, body) { return '<div class="row"><b>' + esc(title) + '</b><span class="pill' + (ok ? ' ok' : '') + '">' + esc(pill) + '</span><small>' + body + '</small></div>'; };
    var g = permit('guardrails'), pr = permit('pressurization'), d = permit('doors'), fd = function (x) { if (!x) return ''; var p = x.split('-'); return B.lang === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] : (+p[2]) + ' ' + ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'][+p[1] - 1] + ' ' + p[0]; };
    var h = '<div class="stdet"><h3>' + L('Qué se está planeando', 'What is being planned') + '</h3>';
    if (pr) h += row(L('Presurización de las escaleras 2 y 3 y extracción de pasillos', 'Pressurization of Stairs 2 and 3 and corridor exhaust'), L('Diseño · permiso no radicado', 'Design · permit not filed'), false, L('Set preliminar firmado y sellado recibido el 23 de diciembre de 2026 (arquitectura, mecánica y eléctrica). El ingeniero lo describe como preliminar. No se ha radicado solicitud de permiso.', 'Signed and sealed preliminary set received December 23, 2026 (architectural, mechanical and electrical). The engineer describes it as preliminary. No permit application has been filed.'));
    if (g) h += row(L('Infill en guardrails de las escaleras 1, 2 y 3 · ', 'Guardrail infill at Stairs 1, 2 and 3 · ') + g.number, L('Permiso en revisión · no emitido', 'Permit in review · not issued'), false, esc(g.status) + '. ' + esc(g.next || '') + (g.asOf ? ' · ' + L('al ', 'as of ') + fd(g.asOf) : '') + ' <a href="./permits.html" target="_top">' + L('Ver permisos', 'See permits') + '</a>');
    if (d) h += row(L('Puertas de humo del vestíbulo de ascensores', 'Elevator lobby smoke doors'), L('Diseño · permiso no radicado', 'Design · permit not filed'), false, L('Son puertas distintas de las puertas de escalera, que quedan fuera de este alcance. Se muestran en el modelo de pasillos.', 'These are different from the stair doors, which are outside this scope. They are shown in the hallway model.'));
    h += '<h3>' + L('Infill en los guardrails (hoja A1.1)', 'Guardrail infill (sheet A1.1)') + '</h3><p>' + esc(tx(DATA.objects.filter(function (o) { return o.id === 'infill'; })[0])) + '</p>';
    h += '<h3>' + L('Secuencia de operación del diseño (hoja M-5.0)', 'Design sequence of operations (sheet M-5.0)') + '</h3><ol>' + tx(DATA.sequence).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    h += '<h3>' + L('Análisis racional', 'Rational analysis') + '</h3><p>' + L('Es un borrador inicial sin sello. No se usa aquí para ningún valor. ', 'It is an unsealed initial draft. It is not used here for any value. ') + '<span class="pend">' + L('Pendiente de confirmación del ingeniero', 'Pending engineer confirmation') + '</span></p>';
    h += '<h3>' + L('Pendiente de confirmación del ingeniero', 'Pending engineer confirmation') + '</h3><ul>' + DATA.openItems.map(function (o) { return '<li>' + esc(tx(o)) + '</li>'; }).join('') + '</ul>';
    h += '<h3>' + L('Fuentes', 'Sources') + '</h3>' + DATA.sources.map(function (s) { return '<div class="row"><b>' + esc(s.title) + '</b><small>' + esc(s.by) + ' · ' + esc(s.revision) + '</small><small>' + esc(s.use) + '</small></div>'; }).join('');
    h += '<p><small>' + esc(DATA.levels.note) + ' ' + L('Datos', 'Data') + ' ' + esc(DATA.dataVersion) + '.</small></p></div>';
    el.innerHTML = h;
  }

  /* ---------- state ---------- */
  function total() { return DATA.tour.reduce(function (a, s) { return a + s.dur; }, 0); }
  function sceneAt(t) { var a = 0; for (var i = 0; i < DATA.tour.length; i++) { if (t < a + DATA.tour[i].dur) return { i: i, k: (t - a) / DATA.tour[i].dur }; a += DATA.tour[i].dur; } return { i: DATA.tour.length - 1, k: 1 }; }
  function setLayer(l) { st.layer = l === 'infill' ? 'infill' : 'press'; chip(); }
  function setFloor(f, fly) { f = Math.max(2, Math.min(21, +f || 2)); st.floor = f; if (fly) { st.scene = -1; pause(); var s = shot('landing', st.focus, 0); B.flyTo(s.p, s.t); } chip(); }
  function focusStair(id, fly) { if (!stairs[id]) return; st.focus = id; st.scene = -1; st.open = true; if (fly) { var s = shot('landing', id, 0); B.flyTo(s.p, s.t); } chip(); }
  function play() { if (st.t >= total() - 0.05) st.t = 0; st.playing = true; st.drive = true; st.open = false; st.last = performance.now(); enterScene(sceneAt(st.t).i); }
  function pause() { if (!st.playing) return; st.playing = false; chip(); }
  function seek(t) { st.t = Math.max(0, Math.min(total(), t)); st.drive = true; enterScene(sceneAt(st.t).i); }
  function step(d) { var i = Math.max(0, Math.min(DATA.tour.length - 1, (st.scene < 0 ? 0 : st.scene) + d)), a = 0; for (var j = 0; j < i; j++) a += DATA.tour[j].dur; st.t = a + 0.01; st.drive = true; enterScene(i); }
  function enterScene(i) { var sc = DATA.tour[i]; st.scene = i; if (ui.scrub && !st.playing) ui.scrub.value = Math.round(st.t / total() * 1000); st.layer = sc.layer; if (sc.stair) st.focus = sc.stair; chip(); }
  var V1 = new T.Vector3(), V2 = new T.Vector3();
  function wpos(id, y) { var R = stairs[id]; return new T.Vector3(R.g.position.x, y, R.g.position.z); }
  function shot(kind, id, k) {
    var asp = viewer.clientWidth / Math.max(1, viewer.clientHeight), far = asp < 0.8 ? 1.55 : 1, yF = (st.floor - 1) * FH, p, t, R = stairs[id || st.focus];
    if (kind === 'overview') { var a = 0.9 + (REDUCED ? 0 : k * 0.5); t = new T.Vector3(0, 92, 0); var D0 = asp < 0.8 ? 390 : 340; p = new T.Vector3(Math.sin(a) * D0, 150, Math.cos(a) * D0); }
    else if (kind === 'corridor') { t = new T.Vector3(78 - CX, yF + 5, 76 - CZ); p = new T.Vector3(t.x + 30 * far, yF + 36 * far, t.z + 54 * far); }
    else {
      var c = wpos(R.sd.id, 0), o = R.sd.out || 1, dir = new T.Vector3(-Math.sin(R.sd.angle) * o, 0, Math.cos(R.sd.angle) * o), side = new T.Vector3(Math.cos(R.sd.angle), 0, Math.sin(R.sd.angle));
      if (kind === 'trace') { var y = 6 + k * (R.stairTop - 14); t = c.clone().setY(y + 4); p = c.clone().addScaledVector(dir, 48 * far).addScaledVector(side, 12).setY(y + 16); }
      else if (kind === 'flight') { t = c.clone().setY(yF + 5); p = c.clone().addScaledVector(dir, 27 * far).addScaledVector(side, 7).setY(yF + 9); }
      else { t = c.clone().setY(yF + 4); p = c.clone().addScaledVector(dir, 36 * far).addScaledVector(side, 10).setY(yF + 13); }
    }
    return { p: p, t: t };
  }
  var MI = new T.Matrix4(), QI = new T.Quaternion(), PI = new T.Vector3(), ONE = new T.Vector3(1, 1, 1), QX = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
  function tick(now) {
    if (!S.on || !G) return;
    var dt = Math.min(0.1, (now - st.last) / 1000); st.last = now;
    if (st.playing) { st.t += dt * st.speed; if (st.t >= total()) { st.t = total(); st.playing = false; chip(); } var sa = sceneAt(st.t); if (sa.i !== st.scene) enterScene(sa.i); ui.scrub.value = Math.round(st.t / total() * 1000); }
    if (st.drive && st.scene >= 0) { var q = sceneAt(st.t), sc = DATA.tour[q.i], s = shot(sc.shot, sc.stair, q.k), kk = REDUCED ? 1 : 1 - Math.exp(-dt * 3.2); B.cam.position.lerp(s.p, kk); B.controls.target.lerp(s.t, kk); if (!st.playing && B.cam.position.distanceTo(s.p) < 0.6) st.drive = false; }
    /* ghost the building so the stairs read; bApply() restores these every frame once this view is off */
    B.floors.forEach(function (F) { var sel = F.f === st.floor; F.shellM.opacity = sel ? 0.1 : 0.03; F.shellM.transparent = true; F.shellM.depthWrite = false; F.cor.visible = false; F.balc.visible = false; F.lineM.opacity = sel ? 0.95 : 0.2; F.slab.material.opacity = 0.1; F.g.scale.set(1, 1, 1); });
    var press = st.layer === 'press', tm = REDUCED ? 0 : now / 1000;
    Object.keys(stairs).forEach(function (id) {
      var R = stairs[id]; R.infill.visible = !press; R.boxM.opacity = press && R.sd.pressurized ? 0.1 : 0.04;
      if (R.air) { R.air.visible = press; R.fan.visible = press; R.relief.visible = press;
        if (press) { for (var i = 0; i < R.airN; i++) { var u = ((i / R.airN) + tm * 0.035) % 1; PI.set((i % 2 ? 1 : -1) * R.L * 0.18, 4 + u * (R.stairTop - 6), 0); MI.compose(PI, QI.identity(), ONE); R.air.setMatrixAt(i, MI); } R.air.instanceMatrix.needsUpdate = true;
          var a = R.relief.userData.arr, o = (tm * 1.2) % 1 * 4; if (R.relief.userData.roof) a.position.set(0, 2 + o, 0); else a.position.set(0, 0, R.relief.userData.out * (3 + o)); }
      }
    });
    var showEx = press && st.scene >= 0 ? DATA.tour[st.scene].shot === 'corridor' || DATA.tour[st.scene].shot === 'overview' : press;
    exhaust.visible = showEx && st.floor <= 20; S.riser.visible = press; exhaust.position.y = (st.floor - 1) * FH;
    if (exhaust.visible) { var U = exhaust.userData; for (var j = 0; j < 5; j++) { var w = ((j / 5) + tm * 0.12) % 1; PI.set(U.ax, 9.2, U.z0 + (U.z1 - U.z0) * w); MI.compose(PI, QX, ONE); U.arrows.setMatrixAt(j, MI); } U.arrows.instanceMatrix.needsUpdate = true; }
    /* labels */
    var w = viewer.clientWidth, hh = viewer.clientHeight;
    tags.forEach(function (t) {
      var R = t.kind === 'stair' ? stairs[t.id] : stairs[st.focus], show = true;
      if (t.kind === 'stair') V1.set(0, Math.min(R.top + 6, (st.scene >= 0 && DATA.tour[st.scene].shot !== 'overview' ? (st.floor - 1) * FH + 14 : R.top + 6)), 0).applyMatrix4(R.g.matrixWorld);
      else { var o = t.kind === 'fan' ? R.fan : R.relief; show = press && !!o; if (show) o.getWorldPosition(V1); V1.y += 3; }
      if (show) { V2.copy(V1).project(B.cam); show = V2.z < 1 && Math.abs(V2.x) < 0.98; if (t.kind === 'stair') V2.y = Math.max(-0.45, Math.min(w < 640 ? 0.42 : 0.62, V2.y)); else show = show && V2.y < 0.7 && V2.y > -0.6; }
      t.el.hidden = !show; if (show) { t.el.style.left = ((V2.x + 1) / 2 * w) + 'px'; t.el.style.top = ((1 - V2.y) / 2 * hh) + 'px'; }
    });
  }

  /* ---------- lifecycle ---------- */
  S.init = function (data, permits) {
    DATA = data; PERMITS = permits; DATA.stairs.forEach(function (sd) { if (sd.out == null) sd.out = sd.id === 'ST2' ? 1 : -1; });
    build(); buildUI(); S.ready = true; S.data = DATA;
  };
  S.enter = function (opts) {
    if (!S.ready) return; opts = opts || {}; S.on = true; G.visible = true; ui.wrap.hidden = false; st.last = performance.now();
    st.floor = opts.floor || st.floor; st.scene = -1; st.playing = false; st.t = 0; st.open = false; st.layer = 'press'; ui.scrub.value = 0;
    B.mount.addEventListener('pointerdown', ui.userStop); B.mount.addEventListener('wheel', ui.userStop, { passive: true }); document.addEventListener('keydown', ui.key);
    S.tick = tick; texts(); var s = shot('overview', null, 0); if (REDUCED) { B.cam.position.copy(s.p); B.controls.target.copy(s.t); } else B.flyTo(s.p, s.t);
  };
  S.exit = function () {
    if (!S.ready) { S.on = false; return; } S.on = false; st.playing = false; st.drive = false; G.visible = false; ui.wrap.hidden = true; S.tick = function () { };
    B.mount.removeEventListener('pointerdown', ui.userStop); B.mount.removeEventListener('wheel', ui.userStop); document.removeEventListener('keydown', ui.key);
    B.floors.forEach(function (F) { F.lineM.opacity = 0.9; F.slab.material.opacity = 0.28; });
    try { B.bRefresh(); } catch (e) { }
  };
  S.dispose = function () { S.exit(); if (G && G.parent) G.parent.remove(G); owned.forEach(function (o) { try { o.dispose(); } catch (e) { } }); owned = []; if (ui.wrap) ui.wrap.remove(); if (ui.css) ui.css.remove(); G = null; S.ready = false; };
  S.setLayer = setLayer; S.setFloor = setFloor; S.focusStair = focusStair; S.play = play; S.pause = pause; S.seek = seek; S.step = step; S.texts = texts; S.total = function () { return DATA ? total() : 0; };
  S.state = st; S.floorLabel = floorLabel; S.levels = levels; S.counts = function () { var n = 0; if (G) G.traverse(function () { n++; }); return { objects: n, owned: owned.length }; };
})();
