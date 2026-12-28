/* 5660 Collins · Environmental Digital Twin layer.
   Runs on top of the EXISTING building and corridor model in reconstruction.html (no new model).
   Everything shown is derived from data/project-state.json: colors, tours, cards, clearance tracker,
   permit tracker, summary, timeline. To update, edit scripts/build_project_state.py and rerun it. */
(function () {
  'use strict';
  var B = window.__B5660; if (!B || !B.THREE) return;
  var T = B.THREE, ENV = window.ENV5660 = { on: false, tick: function () { } };
  var VER = '20261228-focus2';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var L = function (es, en) { return B.lang === 'en' ? en : es; };
  fetch('./data/project-state.json?v=' + VER + '-d1225b').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(init).catch(function () { });

  function init(DATA) {
    var ST = DATA.statuses, SNAPS = DATA.snapshots, LAST = SNAPS.length - 1, ARM = DATA.building.armMap, ARMN = DATA.building.armNames;
    var ST_ES = { completed: 'Completado', in_progress: 'En curso', pending_review: 'Pendiente de aprobación / revisión', critical: 'Atención crítica', upcoming: 'Próximo / sin iniciar', finding: 'Hallazgo ambiental', reported: 'Reportado por el contratista · falta confirmación de Coastal', temp_clear: 'Liberación temporal (Coastal)' };
    var color = function (s) { return ST[s] ? ST[s].color : '#999'; }, label = function (s) { return ST[s] ? L(ST_ES[s] || ST[s].label, ST[s].label) : (s || '—'); };
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var MES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
    var fmt = function (d) { if (!d) return '—'; var p = d.split('-'); return B.lang === 'en' ? MON[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] : (+p[2]) + ' ' + MES[+p[1] - 1] + ' ' + p[0]; };
    var toF = function (lbl) { if (lbl === 'PH') return 21; var n = parseInt(lbl, 10); return n <= 12 ? n : n - 1; };
    var floorName = function (lbl) { return lbl === 'PH' ? 'Penthouse' : L('Piso ', 'Floor ') + lbl; };
    var MODULES = [], seen = {}; SNAPS[LAST].activities.forEach(function (a) { if (!seen[a.project]) { seen[a.project] = 1; MODULES.push(a.project); } });
    var view = { index: LAST, planned: false };
    function planned() {
      return SNAPS[LAST].activities.map(function (a) {
        var b = Object.assign({}, a, { previousStatus: a.currentStatus, currentStatus: 'completed', projected: true, nextAction: '—' });
        if (a.stages) { b.stages = {}; Object.keys(a.stages).forEach(function (k) { b.stages[k] = 'completed'; }); }
        b.description = 'Projected condition at planned completion. Not a verified status. Subject to approvals, permits, inspections and Coastal’s written clearance.'; return b;
      });
    }
    function acts() { return view.planned ? planned() : SNAPS[view.index].activities; }
    function byId(l) { var m = {}; l.forEach(function (a) { m[a.id] = a; }); return m; }
    function diff(prev, cur) {
      var p = byId(prev), out = [];
      cur.forEach(function (a) { var b = p[a.id]; if (!b) { out.push(Object.assign({}, a, { changeType: 'new' })); return; } if (b.currentStatus !== a.currentStatus || b.description !== a.description || b.nextAction !== a.nextAction || (b.quantity || '') !== (a.quantity || '')) out.push(Object.assign({}, a, { previousStatus: b.currentStatus, changeType: b.currentStatus !== a.currentStatus ? 'status' : 'update' })); });
      return out.sort(function (x, y) { return y.tourPriority - x.tourPriority; });
    }

    /* ---------- per-arm overlays on the existing corridor geometry ---------- */
    var geoC = {}, JUNC = new T.Vector3(78 - B.CX, 0, 90 - B.CZ);
    function armGeo(key, arm) {
      var id = key + arm; if (geoC[id]) return geoC[id];
      var v = [], cx = 0, cz = 0, n = 0, tip = null, tipD = -1;
      ((B.PLAN[key] || {}).carpet || []).forEach(function (c) {
        if (c[5] !== arm) return; var q = c.slice(0, 4).map(function (p) { return [p[0] - B.CX, 1.5, p[1] - B.CZ]; });
        [0, 1, 2, 0, 2, 3].forEach(function (i) { v.push(q[i][0], q[i][1], q[i][2]); });
        var mx = (q[0][0] + q[2][0]) / 2, mz = (q[0][2] + q[2][2]) / 2, d = Math.hypot(mx - JUNC.x, mz - JUNC.z); cx += mx; cz += mz; n++; if (d > tipD) { tipD = d; tip = [mx, mz]; }
      });
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
      return geoC[id] = { g: g, c: n ? new T.Vector3(cx / n, 0, cz / n) : JUNC.clone(), tip: tip ? new T.Vector3(tip[0], 0, tip[1]) : JUNC.clone() };
    }
    var F = {}; // internal floor number -> existing floor object + overlays
    B.floors.forEach(function (fl) {
      if (!fl || fl.f < 2) return; var arms = {};
      ['left', 'spine', 'right'].forEach(function (a) {
        var G = armGeo(fl.k, a), m = new T.Mesh(G.g, new T.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false, depthTest: false }));
        m.renderOrder = 6; m.visible = false; fl.g.add(m); arms[a] = { m: m, G: G };
      });
      F[fl.f] = { fl: fl, arms: arms, fx: null };
    });
    /* Documented-work overlays for the focused floor (Accomplished view). Location is schematic: the reports give the floor, not the point. */
    var SCR = new T.BoxGeometry(5, 7, 5);
    function fxOf(f) {
      var R = F[f]; if (!R) return null; if (R.fx) return R.fx;
      var wood = [], tent = [], scr = [], mk = function (g, col, y, ro) { var m = new T.Mesh(g, new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, depthTest: false })); m.position.y = y; m.renderOrder = ro; m.visible = false; R.fl.g.add(m); return m; };
      ['left', 'spine', 'right'].forEach(function (a) { var G = R.arms[a].G; wood.push(mk(G.g, 0xB98A55, 0.4, 5)); tent.push(mk(G.g, 0xffffff, 9, 7)); });
      [[-9, -6], [0, 9], [9, -6]].forEach(function (o) { var m = mk(SCR, 0x1F8A80, 6, 8); m.position.x = JUNC.x + o[0]; m.position.z = JUNC.z + o[1]; scr.push(m); });
      return R.fx = { wood: wood, tent: tent, scr: scr };
    }
    var ring = new T.Mesh(new T.TorusGeometry(4.2, 0.7, 8, 40), new T.MeshBasicMaterial({ color: 0xd64545, transparent: true, opacity: 0.95, depthTest: false })); ring.rotation.x = Math.PI / 2; ring.renderOrder = 8; ring.visible = false; B.bG.add(ring);
    var WHITE = new T.Color(0xffffff), TMP = new T.Color();

    /* ---------- UI (injected next to the existing viewer) ---------- */
    var viewer = document.querySelector('.viewer'); if (!viewer) return;
    var css = document.createElement('style');
    css.textContent = '.envbar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px;grid-column:1/-1}.envbar button,.envx button,.envseg button{font:inherit;font-weight:600;font-size:.86rem;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}' +
      '.envbar button.pri,.envx button.pri{background:#1F5A5C;border-color:#1F5A5C;color:#fff}.envbar button[aria-pressed=true]{background:#17231F;border-color:#17231F;color:#fff}' +
      '.envcard{position:absolute;right:10px;top:10px;z-index:7;width:min(340px,calc(100% - 20px));max-height:calc(100% - 76px);overflow:auto;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.14);font-size:.84rem;line-height:1.42}' +
      '.envcard .k{font-size:.68rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.envcard h4{margin:2px 0 4px;font-size:1rem;line-height:1.25}.envdot{display:none;width:9px;height:9px;border-radius:50%;margin-right:7px;vertical-align:1px}.envcard p{margin:6px 0}.envcard dl{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:8px 0 0;font-size:.78rem}.envcard dt{color:var(--muted)}.envcard dd{margin:0}' +
      '.envpill{display:inline-flex;align-items:center;gap:6px;font-weight:600;font-size:.78rem}.envpill i,.envrow i,.envleg i{width:10px;height:10px;border-radius:50%;display:inline-block;flex:none}.envproj{font-size:.68rem;font-weight:700;color:#8E6A3E;border:1px dashed #8E6A3E;border-radius:6px;padding:1px 6px;margin-left:6px}' +
      '.envsteps{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:4px}.envsteps li{display:flex;gap:8px;align-items:center;font-size:.78rem;opacity:0;animation:envin .5s forwards}@keyframes envin{to{opacity:1}}' +
      '.envx{position:absolute;left:10px;right:10px;bottom:10px;z-index:7;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.envx button{min-height:38px;padding:0 12px;background:rgba(255,255,255,.94);color:#17231F}.envx select{font:inherit;min-height:38px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.94);color:#17231F;padding:0 8px}.envx .bar{flex:1;min-width:60px;height:6px;border-radius:3px;background:rgba(23,35,31,.18);overflow:hidden}.envx .bar i{display:block;height:100%;width:0;background:#1F5A5C}.envx .inf{font-size:.72rem;font-weight:600;background:rgba(255,255,255,.9);color:#17231F;border-radius:999px;padding:4px 9px}' +
      '.envleg{position:absolute;left:10px;top:10px;z-index:6;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:8px 10px;font-size:.72rem;max-width:210px}.envleg div{display:flex;gap:7px;align-items:center;margin:2px 0}.envleg small{display:block;color:var(--muted);margin-top:4px;line-height:1.3}' +
      '.envtag{position:absolute;z-index:6;transform:translate(-50%,-50%);font-size:.72rem;font-weight:700;color:#fff;background:rgba(23,35,31,.82);border-radius:999px;padding:3px 9px;pointer-events:none;white-space:nowrap}' +
      '.envpanel{margin-top:12px;border:1px solid var(--line);border-radius:18px;background:var(--surface);color:var(--ink);padding:10px 12px}.envtabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin-bottom:8px}.envtabs button{font:inherit;font-weight:600;font-size:.82rem;border:0;background:none;color:var(--muted);padding:8px 10px;border-bottom:2px solid transparent;white-space:nowrap;cursor:pointer;min-height:40px}.envtabs button[aria-selected=true]{color:var(--ink);border-bottom-color:#1F5A5C}' +
      '.envseg{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;margin:0 0 8px}.envseg button{border:0;border-radius:0;min-height:36px;font-size:.78rem}.envseg button[aria-pressed=true]{background:#1F5A5C;color:#fff}' +
      '.envrow{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:left;font:inherit;color:inherit;border:1px solid transparent;background:none;border-radius:10px;padding:6px 8px;cursor:pointer}.envrow:hover{background:rgba(23,35,31,.05)}.envrow i{margin-top:5px}.envrow small{display:block;color:var(--muted)}.envpanel h5{font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:10px 0 4px}' +
      '.envstrip{display:grid;grid-template-columns:auto repeat(7,1fr);gap:3px 3px;align-items:center;margin:8px 0 6px;font-size:.66rem}.envstrip b{font-weight:600;color:var(--muted);padding-right:4px}.envstrip .s{text-align:center;background:var(--chip,#E8ECE9);border-radius:5px;padding:3px 0;font-weight:600}.envstrip .a{height:12px;border-radius:5px}.envstrip small{text-align:center;color:var(--muted);font-size:.6rem;overflow:hidden;white-space:nowrap}.envtbl{width:100%;border-collapse:collapse;font-size:.76rem}.envtbl th,.envtbl td{padding:5px 4px;border-bottom:1px solid var(--line);text-align:center}.envtbl th:first-child,.envtbl td:first-child{text-align:left;font-weight:600}.envtbl th{font-weight:600;color:var(--muted);font-size:.66rem}.envtbl td i{width:11px;height:11px;border-radius:50%;display:inline-block}.envnote{font-size:.76rem;color:var(--muted);border:1px dashed var(--line);border-radius:10px;padding:8px 10px;margin:8px 0}' +
      '.envkpis{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 8px}.envkpis div{border:1px solid var(--line);border-radius:12px;padding:6px 8px}.envkpis b{display:block;font-size:1.25rem;line-height:1.1}.envkpis span{font-size:.68rem;color:var(--muted)}' +
      'body.envmode #bldPanel,body.envmode #intPanel,body.envmode .vtools,body.envmode .phud,body.envmode .stamp,body.envmode .cappill,body.envmode #bChip,body.envmode .psim,body.envmode .pcard,body.envmode .pchap,body.envmode .fa-sim,body.envmode .fa-banner,body.envmode #pLeg,body.envmode #pZz,body.envmode .tourcard,body.envmode #floorSeg{display:none!important}' +
      '@media (max-width:640px){.envbar{flex-wrap:nowrap;gap:6px;overflow-x:auto;scrollbar-width:none}.envbar button{flex:1 1 auto;min-height:44px;padding:0 8px;font-size:.82rem;white-space:nowrap}.envcard{top:auto;bottom:104px;left:8px;right:8px;width:auto;max-height:50%;-webkit-overflow-scrolling:touch;padding:10px 12px;transition:max-height .3s}.envcard{max-height:62%;padding-top:34px}.envcard.mini{top:auto;bottom:106px;left:8px;right:auto;max-width:calc(100% - 16px);max-height:none;overflow:hidden;display:flex;align-items:center;gap:8px;padding:0 6px 0 12px;min-height:40px;border-radius:999px;background:rgba(255,255,255,.94);color:#17231F;box-shadow:0 4px 14px rgba(0,0,0,.14);cursor:pointer}.envcard.mini>*{display:none}.envcard.mini>h4{display:block;margin:0;font-size:.84rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.envcard.mini>h4 .envdot{display:inline-block}.envmore{display:inline-flex!important;align-items:center;justify-content:center;min-height:36px;min-width:36px;padding:0 8px;border:0;border-radius:999px;background:none;font:inherit;font-weight:700;font-size:.8rem;color:#1F5A5C;cursor:pointer;flex:0 0 auto}.envcard:not(.mini)>.envmore{position:absolute;top:2px;right:6px}.envleg{display:none}.envleg.open{display:block}.envkpis{grid-template-columns:repeat(2,1fr)}}';
    document.head.appendChild(css);
    var bar = document.createElement('div'); bar.className = 'envbar';
    bar.innerHTML = '<button type="button" id="envSched" aria-pressed="true"></button><button type="button" id="envToggle" aria-pressed="false"></button><button type="button" class="pri" id="envChanged"></button><button type="button" id="envTour"></button><button type="button" id="envMine" hidden></button>';
    viewer.parentNode.insertBefore(bar, viewer);
    var ov = document.createElement('div'); ov.hidden = true;
    ov.innerHTML = '<div class="envleg" id="envLeg"></div><div class="envtag" id="envTag" hidden></div><aside class="envcard" id="envCard" hidden aria-live="polite"></aside>' +
      '<div class="envx"><button type="button" id="envRestart" aria-label="Restart"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5h2.5v14H5zM20 5v14L9 12z"/></svg></button><button type="button" id="envPrev" aria-label="Previous">◀</button><button type="button" class="pri" id="envPlay">▶</button><button type="button" id="envNext" aria-label="Next">▶▶</button>' +
      '<select id="envSpeed" aria-label="Speed"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><button type="button" id="envLegBtn">ⓘ</button><span class="inf" id="envInf"></span><span class="bar"><i id="envFill"></i></span></div>';
    viewer.appendChild(ov);
    ov.addEventListener('click', function (e) { var c = $('envCard'), b = c.querySelector('.envmore'); if (!b || !e.target.closest) return; var onBtn = e.target.closest('.envmore'), onChip = c.classList.contains('mini') && e.target.closest('.envcard'); if (!onBtn && !onChip) return; var open = c.classList.toggle('mini') === false; if (open) { try { pause(); } catch (err) { } } b.textContent = open ? '✕ ' + L('Cerrar', 'Close') : L('Detalle', 'Details') + ' ▴'; b.setAttribute('aria-expanded', open); c.scrollTop = 0; voKey = ''; });
    var panel = document.createElement('section'); panel.className = 'envpanel'; panel.hidden = true;
    panel.innerHTML = '<div class="envseg" role="group" id="envSeg"><button type="button" data-v="before" aria-pressed="false"></button><button type="button" data-v="current" aria-pressed="true"></button><button type="button" data-v="planned" aria-pressed="false"></button></div> <span class="envpill" id="envAsOf"></span>' +
      '<div class="envtabs" role="tablist" id="envTabs"></div><div id="envPane"></div>';
    viewer.insertAdjacentElement('afterend', panel);
    var tab = 'report';
    function texts() {
      var nar = viewer.clientWidth < 640, lb = [[L('Realizado', 'Accomplished'), L('Realizado', 'Accomplished')], [L('¿Qué cambió hoy?', 'What’s changed today?'), L('Qué cambió', 'What’s changed')], [L('▶ Recorrido guiado', '▶ Guided tour'), L('▶ Recorrido', '▶ Tour')]]; ['envToggle', 'envChanged', 'envTour'].forEach(function (id, i) { var b = $(id); b.textContent = lb[i][nar ? 1 : 0]; b.setAttribute('aria-label', lb[i][0].replace('▶ ', '')); }); $('envSched').textContent = L('Programado', 'Scheduled'); $('envMine').textContent = L('▶ Mi piso', '▶ My floor'); $('envMine').hidden = !ENV.on || !myLbl(); $('envChanged').hidden = $('envTour').hidden = !ENV.on && nar;
      var s = $('envSeg').children; s[0].textContent = L('Antes', 'Before'); s[1].textContent = L('Actual', 'Current'); s[2].textContent = L('Final previsto', 'Planned completion'); s[2].hidden = true;
      $('envTabs').innerHTML = [['report',L('Hallazgos','Key findings')], ['floor', L('Mi piso', 'My floor')], ['clear', L('Programado vs. realizado', 'Scheduled vs accomplished')], ['permit', L('Permiso Class V', 'Class V permit')], ['sum', L('Resumen', 'Summary')], ['all', L('Todo', 'All items')]].map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('');
      $('envLeg').innerHTML = Object.keys(ST).map(function (k) { return '<div><i style="background:' + ST[k].color + '"></i>' + esc(label(k)) + '</div>'; }).join('') + '<small>' + L('Realizado: solo lo documentado. En el piso elegido: madera = alfombra retirada; velo blanco = contención; cajas = depuradores de aire. Posición esquemática.', 'Accomplished: documented facts only. On the chosen floor: wood = carpet removed; white veil = containment; boxes = air scrubbers. Position is schematic.') + '</small>';
    }

    var tx = function (a, k) { return B.lang === 'en' ? a[k] : (a[k + '_es'] || a[k]); };
    /* ---------- scheduled vs accomplished (schedule from the model's working schedule, facts from the data) ---------- */
    var lvl = function (f) { return f === 'PH' ? 'PH' : +f; };
    var wkr = function (w) { if (!w) return '—'; var a = Math.floor(w[0] / 5 + 1e-6) + 1, b = Math.floor((w[1] - 1e-6) / 5) + 1; return L('sem. ', 'wk ') + (a === b ? a : a + '–' + b); };
    var SMAP = { emergency: null, containment: 0, carpet: 1, drywall: 0, cleaning: 0, testing: 3, reconstruction: 5 };
    var STG_ES = { emergency: 'Limpieza de emergencia', containment: 'Contención', carpet: 'Retiro de alfombra', drywall: 'Retiro de drywall', cleaning: 'Limpieza ambiental', testing: 'Prueba de Coastal', reconstruction: 'Reconstrucción' };
    var stg = function (k) { return L(STG_ES[k] || DATA.stageLabels[k], DATA.stageLabels[k]); };
    function sva(a) {
      if (!a || !a.stages || !B.sched) return ''; var S = B.sched(lvl(a.floor)); if (!S) return ''; var sd = a.stageDates || {};
      var strip = '<div class="envstrip" role="img" aria-label="' + L('Programado y realizado por etapa', 'Scheduled and accomplished by stage') + '"><b>' + L('Prog.', 'Sched.') + '</b>' + DATA.stageOrder.map(function (k) { var i = SMAP[k]; return '<span class="s">' + (i == null ? '·' : wkr(S.trades[i]).replace(/^\D+/, '')) + '</span>'; }).join('') + '<b>' + L('Real', 'Done') + '</b>' + DATA.stageOrder.map(function (k) { var st = a.stages[k] || 'upcoming'; return '<span class="a" title="' + esc(stg(k) + ': ' + label(st)) + '" style="background:' + color(st) + '"></span>'; }).join('') + '<b></b>' + DATA.stageOrder.map(function (k) { return '<small>' + esc(stg(k).split(' ')[0].slice(0, 6)) + '</small>'; }).join('') + '</div>';
      return strip + '<table class="envtbl envsva"><tr><th>' + L('Etapa', 'Stage') + '</th><th>' + L('Programado', 'Scheduled') + '</th><th>' + L('Realizado', 'Accomplished') + '</th></tr>' + DATA.stageOrder.map(function (k) {
        var st = a.stages[k] || 'upcoming', i = SMAP[k], w = i == null ? null : S.trades[i];
        return '<tr><td style="text-align:left">' + esc(stg(k)) + '</td><td>' + (i == null ? L('fuera del plan', 'not in plan') : wkr(w)) + '</td><td style="text-align:left"><i title="' + esc(label(st)) + '" style="background:' + color(st) + '"></i> ' + (st === 'upcoming' ? '—' : esc(label(st)) + (sd[k] ? ' · ' + fmt(sd[k]) : '')) + '</td></tr>';
      }).join('') + '</table><p class="envnote">' + L('Programado: cronograma de trabajo de MTD con ' + B.conc + ' pisos abiertos a la vez, en semanas desde el inicio; sujeto al Fire Marshal, al clearance de Coastal y a las inspecciones. Realizado: solo lo documentado.', 'Scheduled: MTD working schedule with ' + B.conc + ' floors open at a time, in weeks from the start; subject to the Fire Marshal, Coastal clearance and inspections. Accomplished: documented facts only.') + '</p>';
    }

    /* ---------- cards ---------- */
    var pill = function (s, proj) { return '<span class="envpill"><i style="background:' + color(s) + '"></i>' + esc(label(s)) + '</span>' + (proj ? '<span class="envproj">' + L('Proyectado', 'Projected') + '</span>' : ''); };
    function card(a, mode) {
      var c = $('envCard'); if (!a) { c.hidden = true; return; }
      var h = '<div class="k">' + esc(a.project) + (mode === 'changed' ? ' · ' + L('cambió', 'changed') : '') + '</div><h4><i class="envdot" style="background:' + color(a.currentStatus) + '"></i>' + esc(tx(a, 'title') || tx(a, 'location')) + '</h4>' + (a.title ? '<div style="color:var(--muted);font-size:.76rem">' + esc(tx(a, 'location')) + '</div>' : '') +
        '<div style="margin-top:4px">' + (a.previousStatus && a.previousStatus !== a.currentStatus ? pill(a.previousStatus) + ' → ' : '') + pill(a.currentStatus, a.projected) + '</div><p>' + esc(tx(a, 'description')) + '</p>';
      if (a.id === 'cf-cat3-21' && !a.projected && a.currentStatus === 'critical') h += '<ol class="envsteps">' + ['Remove and discard carpet, pad and porous materials', 'Clean and disinfect the subfloor', 'Identify the water source', 'Coastal verification'].map(function (t, i) { return '<li style="animation-delay:' + (0.5 + i * 0.6) + 's"><i style="width:10px;height:10px;border-radius:50%;background:' + color('upcoming') + '"></i>' + t + ' · ' + esc(label('upcoming')) + '</li>'; }).join('') + '</ol>';
      h += '<dl>' + (a.quantity ? '<dt>' + L('Dato', 'Figure') + '</dt><dd>' + esc(a.quantity) + '</dd>' : '') + (a.progress != null ? '<dt>' + L('Avance', 'Progress') + '</dt><dd>' + esc(a.progress) + '%</dd>' : '') +
        '<dt>' + L('Actualizado', 'Updated') + '</dt><dd>' + fmt(a.lastUpdated) + '</dd><dt>' + L('Sigue', 'Next') + '</dt><dd>' + esc(tx(a, 'nextAction')) + '</dd><dt>' + L('Depende de', 'Depends on') + '</dt><dd>' + ((a.dependencies || []).map(esc).join('; ') || '—') + '</dd><dt>' + L('Fuente', 'Source') + '</dt><dd>' + esc(a.source) + ' · ' + esc(a.verificationStatus) + '</dd></dl>';
      if (a.id.indexOf('hr-f') === 0 && !a.projected) h += evid(a.floor) + sva(a);
      if (a.project.indexOf('Dewatering') === 0) h += '<p><a href="./stormwater.html" style="font-weight:700;color:#1F5A5C">' + L('Abrir el modelo de dewatering →', 'Open the dewatering model →') + '</a></p>';
      c.innerHTML = h; c.hidden = false; c.scrollTop = 0; mini(c);
    }
    function mini(c) { if (viewer.clientWidth >= 640 && !document.body.classList.contains('pf')) { c.classList.remove('mini'); return; } c.classList.add('mini'); var b = document.createElement('button'); b.type = 'button'; b.className = 'envmore'; b.textContent = L('Detalle', 'Details') + ' ▴'; b.setAttribute('aria-expanded', 'false'); c.appendChild(b); }
    function infoCard(k, title, html) { var c = $('envCard'); c.innerHTML = '<div class="k">' + esc(k) + '</div><h4>' + esc(title) + '</h4>' + html; c.hidden = false; c.scrollTop = 0; mini(c); }

    /* ---------- camera and focus on the existing model ---------- */
    var focus = null, selId = null;
    function armsOf(a) { var o = a.orientation; if (!o || o === 'all') return o === 'all' ? ['left', 'spine', 'right'] : []; return o.split(',').map(function (x) { return ARM[x]; }).filter(Boolean); }
    function aerial() { var k = viewer.clientWidth < 560 ? 1.45 : 1; B.flyTo(new T.Vector3(250 * k, 270 * k, 370 * k), new T.Vector3(0, 108, 0)); }
    function goTo(a) {
      focus = null; var p = String(a.cameraTarget || 'building').split(':');
      if (p[0] === 'floor') {
        var f = toF(p[1]), R = F[f]; if (!R) { aerial(); return; }
        var arm = armsOf(a)[0] || null, c = arm ? R.arms[arm].G.c.clone() : JUNC.clone(), y = (f - 1) * B.FH + B.FH / 2;
        var dir = arm ? R.arms[arm].G.tip.clone().sub(JUNC).setY(0).normalize() : new T.Vector3(0.5, 0, 0.86), k = viewer.clientWidth < 560 ? 1.35 : 1;
        var side = new T.Vector3(-dir.z, 0, dir.x);
        B.flyTo(new T.Vector3(c.x, y, c.z).add(dir.multiplyScalar(215 * k)).add(side.multiplyScalar(95 * k)).add(new T.Vector3(0, 150 * k, 0)), new T.Vector3(c.x, y, c.z));
        focus = { f: f, arms: armsOf(a), lbl: p[1], crit: a.currentStatus === 'critical' && !a.projected };
      } else if (p[0] === 'site') B.flyTo(new T.Vector3(210, 70, 300), new T.Vector3(0, 20, 0));
      else aerial();
    }
    function select(a, mode) { if (!a) return; selId = a.id; goTo(a); if (focus) focus.t0 = performance.now(); card(a, mode); speak(a); }

    /* ---------- narration removed (Dec 18, 2026); hush() kept so callers stay valid ---------- */
    function hush() { }
    function speak() { /* narration removed Dec 18, 2026 */ }

    /* ---------- tours, generated from data ---------- */
    var tour = { scenes: [], i: -1, t: 0, playing: false, speed: 1, kind: 'full', last: 0 };
    function myLbl() { var f = B.myFloor; return f ? B.lab(f) : null; }
    function buildFull() {
      var all = acts(), mine = myLbl(), mineA = mine ? byId(all)['hr-f' + mine] : null;
      var list = all.slice().sort(function (x, y) { return y.tourPriority - x.tourPriority; }).slice(0, 15);
      list.sort(function (x, y) { return (MODULES.indexOf(x.project) - MODULES.indexOf(y.project)) || (y.tourPriority - x.tourPriority); });
      if (mineA && list.indexOf(mineA) < 0) list.unshift(mineA);
      var per = Math.max(5, Math.min(9, 105 / (list.length + 2)));
      return [{ type: 'intro', dur: per }].concat(list.map(function (a) { return { type: 'act', act: a, dur: per }; }), [{ type: 'summary', dur: per + 3 }]);
    }
    /* Story tour: seven scenes, about 90 s, all text and lists computed from the data. No photographs (they live in Your hallway). */
    var hrOf = function (l) { return byId(acts())['hr-f' + l]; };
    var flist = function (a) { var n = a.map(function (x) { return x === 'PH' ? 'PH' : x; }); return n.length > 1 ? n.slice(0, -1).join(', ') + L(' y ', ' and ') + n[n.length - 1] : n.join(''); };
    var byFloor = function (l) { return l.slice().sort(function (x, y) { return toF(x) - toF(y); }); };
    function facts() {
      var all = acts(), hr = all.filter(function (a) { return a.id.indexOf('hr-f') === 0; }), co = all.filter(function (a) { return a.project.indexOf('Coastal') === 0 && a.floor; });
      var has = function (st) { return byFloor(hr.filter(function (a) { return a.currentStatus === st; }).map(function (a) { return a.floor; })); };
      var el = {}; hr.forEach(function (a) { if ((a.airElevated || []).length) el[a.floor] = 1; });
      return { all: all, hr: hr, co: co, elev: byFloor(Object.keys(el)), temp: has('temp_clear'), rep: byFloor(hr.filter(function (a) { return a.stages && a.stages.testing === 'reported'; }).map(function (a) { return a.floor; })), prog: has('in_progress'), pendN: byFloor(co.filter(function (a) { return /^cl-/.test(a.id) && a.currentStatus === 'pending_review'; }).map(function (a) { return a.floor; })), noClean: byFloor(hr.filter(function (a) { return el[a.floor] && a.stages && a.stages.emergency !== 'completed' && a.stages.containment !== 'completed'; }).map(function (a) { return a.floor; })), rebuilt: hr.filter(function (a) { return a.stages && a.stages.reconstruction === 'completed'; }).length };
    }
    function buildStory(mineOnly) {
      var X = facts(), mine = myLbl(), pick = mine || (X.prog.filter(function (l) { return X.elev.indexOf(l) >= 0; })[0]) || X.elev[0] || '2', hrA = hrOf(pick);
      var fA = X.co.filter(function (a) { return a.floor === pick && /finding|critical|temp_clear/.test(a.currentStatus); })[0] || hrA;
      var mid = [{ type: 's_floor', act: fA, dur: 12 }, { type: 's_evid', act: hrA, lbl: pick, dur: 11 }, { type: 's_work', act: hrA, lbl: pick, dur: 16 }];
      if (mineOnly) return mid.concat([{ type: 's_next', dur: 12, lbl: pick }]);
      return [{ type: 's_over', dur: 9 }, { type: 's_find', dur: 12, hl: X.elev }].concat(mid, [{ type: 's_clear', dur: 13, hl: X.temp.concat(X.rep) }, { type: 's_next', dur: 14 }]);
    }
    var REC = DATA.record || {}, TOT = DATA.hallwayTotals || {};
    function evid(l) { var p = (REC.floorPages || {})[l]; if (!p || !REC.viewUrl) return ''; return '<p style="margin:8px 0 2px"><a href="' + esc(REC.viewUrl) + '" target="_blank" rel="noopener" style="font-weight:700;color:#1F5A5C">' + L('Ver la evidencia de respaldo · Rev ', 'View supporting evidence · Rev ') + esc(REC.rev) + L(', páginas ', ', pages ') + p[0] + '–' + p[1] + ' →</a></p>'; }
    function steps(items) { return '<ol class="envsteps">' + items.map(function (x, i) { return '<li style="animation-delay:' + (0.4 + i * 0.9) + 's"><b style="width:14px;text-align:center;color:' + (x[0] ? '#2e7d4f' : '#9aa39e') + '">' + (x[0] ? '✓' : '◷') + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ol>'; }
    function workList(a) {
      var st = a.stages || {}, sd = a.stageDates || {}, d = function (k) { return sd[k] ? ' · ' + fmt(sd[k]) : ''; }, o = [];
      if (st.emergency === 'completed') o.push([1, L('Limpieza de emergencia reportada', 'Emergency cleaning reported') + d('emergency')]);
      if (st.carpet === 'completed') o.push([1, L('Alfombra retirada', 'Carpet removed') + d('carpet')]); else if (st.carpet === 'in_progress') o.push([0, L('Retiro de alfombra en curso', 'Carpet removal in progress') + d('carpet')]);
      if (st.containment === 'completed') o.push([1, L('Contención instalada', 'Containment installed') + d('containment')]); else if (a.currentStatus === 'in_progress') o.push([0, L('Contención: aún no instalada', 'Containment: not installed yet')]);
      if (a.firstHalf) o.push([1, L('Primera mitad del pasillo 100% (SERVPRO)', 'First half of the hallway 100% (SERVPRO)') + ' · ' + fmt(a.firstHalf)]);
      if (a.scrubbers) o.push([1, L('Depuradores de aire en sitio', 'Air scrubbers in place')]);
      if (st.testing === 'temp_clear') o.push([1, L('Coastal: liberación temporal, Oeste y Sur', 'Coastal: temporary clearance, West and South')]);
      if (st.testing === 'reported') o.push([1, L('Cierre de SERVPRO recibido', 'SERVPRO closeout received')]);
      if (st.testing !== 'completed') o.push([0, L('Resultado escrito de Coastal pendiente', 'Written Coastal results pending')]);
      if (st.reconstruction !== 'completed') o.push([0, L('Reconstrucción sin iniciar', 'Reconstruction not started')]);
      if (!o.length) o.push([0, L('Sin trabajo reportado en este piso', 'No work reported on this floor')]);
      return o;
    }
    function storyEnter(s) {
      var X = facts(), k = L('Recorrido guiado', 'Guided tour'), nm = function (l) { return floorName(l); };
      if (s.type === 's_over') { focus = null; selId = null; aerial(); infoCard(k + ' · 1', (REC.title || 'Hallway Environmental Record') + ' · Rev ' + (REC.rev || ''), '<p>' + L('Registro de MTD del ', 'MTD record of ') + fmt(REC.revisionDate || SNAPS[LAST].id) + '. ' + (TOT.floors || 20) + L(' pisos, ', ' floors, ') + (TOT.airSamples || 60) + L(' muestras de aire. Qué encontró Coastal, qué reportó SERVPRO, qué está verificado y qué sigue.', ' air samples. What Coastal found, what SERVPRO reported, what is verified and what is next.') + '</p>'); }
      else if (s.type === 's_find') { focus = null; selId = null; aerial(); infoCard(k + ' · 2', L('Lo que encontró Coastal', 'What Coastal found'), '<p><b>' + (TOT.airElevated || X.elev.length) + '</b>' + L(' de ', ' of ') + (TOT.airSamples || 60) + L(' muestras de aire sobre el nivel de referencia de Coastal, en ', ' air samples above Coastal’s reference level, on ') + X.elev.length + L(' pisos: ', ' floors: ') + esc(flist(X.elev)) + '.</p><p>' + L('Coastal también reporta moho visible en paredes de pasillo en todos los pisos.', 'Coastal also reports visible mold on hallway walls on every floor.') + '</p>'); }
      else if (s.type === 's_floor') { select(s.act); var c = $('envCard').querySelector('.k'); if (c) c.textContent = k + ' · 3 · ' + c.textContent; }
      else if (s.type === 's_evid') { goTo(s.act); selId = s.act.id; var fs = X.co.filter(function (a) { return a.floor === s.lbl && /^cf-/.test(a.id); });
        var HN = { West: L('Oeste', 'West'), North: L('Norte', 'North'), South: L('Sur', 'South') }, ae = (s.act.airElevated || []).map(function (h) { return HN[h] || h; });
        infoCard(k + ' · 4 · ' + L('Evidencia', 'Evidence'), nm(s.lbl), '<p>' + (ae.length ? L('Muestra de aire elevada (Coastal): pasillo ', 'Elevated air sample (Coastal): ') + esc(ae.join(', ')) + (B.lang === 'en' ? ' hallway' : '') + '.' : L('Las tres muestras de aire de este piso salieron normales (Coastal).', 'The three air samples on this floor were normal (Coastal).')) + '</p>' + (fs.length ? '<ul style="padding-left:18px;margin:6px 0">' + fs.map(function (a) { return '<li><b>' + esc(tx(a, 'title') || tx(a, 'location')) + '</b>' + (a.quantity ? ': ' + esc(a.quantity) : '') + '</li>'; }).join('') + '</ul>' : '') + evid(s.lbl) + '<p style="margin:2px 0"><a href="./coastal.html?floor=' + encodeURIComponent(s.lbl) + '&lang=' + (B.lang === 'en' ? 'en' : 'es') + '" target="_top" style="font-weight:700;color:#1F5A5C">' + L('Laboratorio y fotos en Tu pasillo →', 'Lab results and photos in Your hallway →') + '</a></p>'); }
      else if (s.type === 's_work') { goTo(s.act); selId = s.act.id; if (focus) focus.t0 = performance.now(); infoCard(k + ' · 5 · SERVPRO', nm(s.lbl), steps(workList(s.act)) + '<p class="envnote" style="margin-top:8px">' + L('La animación muestra solo lo reportado para este piso. La ubicación dentro del pasillo es esquemática.', 'The animation shows only what is reported for this floor. The position inside the hallway is schematic.') + '</p>' + evid(s.lbl)); }
      else if (s.type === 's_clear') { focus = null; selId = null; aerial(); infoCard(k + ' · 6', L('Liberación', 'Clearance'), steps([[X.temp.length ? 1 : 0, X.temp.length ? L('Coastal: liberación temporal, Oeste y Sur, pisos ', 'Coastal: temporary clearance, West and South, floors ') + flist(X.temp) : L('Coastal: ninguna liberación confirmada', 'Coastal: no clearance confirmed')], [0, L('Reportado por SERVPRO, sin confirmación escrita de Coastal: pisos ', 'Reported by SERVPRO, no written confirmation from Coastal: floors ') + (flist(X.rep) || '—')], [0, L('Pasillo Norte sin resultado: pisos ', 'North hallway with no result: floors ') + (flist(X.pendN) || '—')]]) + '<p class="envnote" style="margin-top:8px">' + L('“Reportado por SERVPRO” no es una liberación. Verde azulado: confirmado por Coastal, solo en los pasillos indicados.', '“Reported by SERVPRO” is not a clearance. Teal: confirmed by Coastal, only for the hallways named.') + '</p>'); }
      else if (s.type === 's_next') { focus = null; selId = null; aerial(); var it = [[0, L('Reporte escrito de Coastal de la inspección del 21 dic.', 'Coastal’s written report of the Dec 21 inspection')]];
        if (X.prog.length) it.push([0, L('Terminar el alcance en los pisos ', 'Complete the scope on floors ') + flist(X.prog) + L('; luego la prueba de Coastal', '; then Coastal’s test')]);
        if (X.noClean.length) it.push([0, L('Limpieza y prueba: ', 'Cleaning and test: ') + flist(X.noClean.map(function (l) { return l === 'PH' ? 'Penthouse' : L('piso ', 'floor ') + l; }))]);
        it.push([0, L('Inspección municipal de muros antes de cerrar', 'City wall inspection before any wall is closed')]); it.push([X.rebuilt ? 1 : 0, L('Reconstrucción: ', 'Reconstruction: ') + X.rebuilt + L(' de ', ' of ') + X.hr.length + L(' pisos', ' floors')]);
        infoCard(k + ' · 7', L('Qué sigue', 'What’s next'), steps(it) + ((REC.revisions || []).length ? '<h5 style="font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:10px 0 4px">' + L('Revisiones del reporte', 'Report revisions') + '</h5><ul style="padding-left:18px;margin:2px 0;font-size:.78rem">' + REC.revisions.map(function (r) { return '<li>Rev ' + esc(r.rev) + ' · ' + fmt(r.date) + ' · ' + r.sheets + L(' hojas', ' sheets') + (r.current ? L(' · vigente', ' · current') : '') + '</li>'; }).join('') + '</ul>' : '') + (REC.viewUrl ? '<p style="margin:8px 0 2px"><a href="' + esc(REC.viewUrl) + '" target="_blank" rel="noopener" style="font-weight:700;color:#1F5A5C">' + L('Abrir el reporte completo →', 'Open the full report →') + '</a></p>' : '')); }
      tour.hl = s.hl ? s.hl.map(toF) : null;
    }
    function buildChanged() { var prev = SNAPS[Math.max(0, LAST - 1)], ch = diff(prev.activities, SNAPS[LAST].activities); return [{ type: 'cintro', dur: 5, n: ch.length, prev: prev }].concat(ch.map(function (a) { return { type: 'act', act: a, dur: 7, mode: 'changed' }; }), [{ type: 'csum', dur: 10, ch: ch }]); }
    var total = function () { return tour.scenes.reduce(function (s, x) { return s + x.dur; }, 0); };
    function enter(i) {
      tour.i = i; tour.t = 0; var s = tour.scenes[i]; if (!s) return; tour.hl = null;
      if (s.type.indexOf('s_') === 0) { hush(); storyEnter(s); }
      else if (s.type === 'act') select(s.act, s.mode);
      else {
        focus = null; selId = null; aerial(); hush();
        if (s.type === 'intro') infoCard(L('Recorrido guiado', 'Guided tour'), L('Estado del proyecto · ', 'Project status · ') + fmt(SNAPS[view.planned ? LAST : view.index].id), '<p>' + L('Últimas condiciones verificadas, generadas desde los datos del proyecto.', 'The latest verified conditions, generated from the project data.') + '</p>' + kpis(acts()));
        if (s.type === 'cintro') infoCard(L('Qué cambió', 'What changed'), L('Desde ', 'Since ') + fmt(s.prev.id), '<p>' + s.n + L(' cambios entre ', ' items changed between ') + fmt(s.prev.id) + L(' y ', ' and ') + fmt(SNAPS[LAST].id) + '.</p>');
        if (s.type === 'summary') infoCard(L('Resumen ejecutivo', 'Executive summary'), L('Dónde está el proyecto', 'Where the project stands'), summary(acts()));
        if (s.type === 'csum') infoCard(L('Resumen ejecutivo', 'Executive summary'), L('Cambios de hoy', 'Today’s changes'), '<ul style="padding-left:18px;margin:6px 0">' + s.ch.map(function (a) { return '<li><b>' + esc(tx(a, 'title') || tx(a, 'location')) + '</b>: ' + (a.changeType === 'status' ? esc(label(a.previousStatus)) + ' → ' + esc(label(a.currentStatus)) : L('información actualizada, mismo estado', 'updated information, same status')) + '</li>'; }).join('') + '</ul>');
      }
      inf();
    }
    function inf() { $('envInf').textContent = (tour.i + 1) + '/' + tour.scenes.length + ' · ' + Math.round(total() / tour.speed) + ' s'; }
    function play() { if (tour.i < 0 || (tour.i >= tour.scenes.length - 1 && tour.t >= tour.scenes[tour.scenes.length - 1].dur)) enter(0); tour.playing = true; tour.last = performance.now(); $('envPlay').textContent = '❚❚'; }
    function pause() { tour.playing = false; $('envPlay').textContent = '▶'; }
    function load(kind) { setOn(true); tour.kind = kind; setView(LAST, false); tour.scenes = kind === 'changed' ? buildChanged() : kind === 'full' ? buildFull() : kind === 'one' ? [buildChanged()[0]].concat(buildStory(false)) : buildStory(kind === 'mine'); enter(0); play(); }

    /* ---------- panels ---------- */
    function bucket(l) { var b = { completed: [], in_progress: [], pending_review: [], critical: [], upcoming: [], finding: [] }; l.forEach(function (a) { (b[a.currentStatus] = b[a.currentStatus] || []).push(a); }); return b; }
    function kpis(l) { var b = bucket(l), k = function (s, t) { return '<div><b style="color:' + color(s) + '">' + b[s].length + '</b><span>' + t + '</span></div>'; }; return '<div class="envkpis">' + k('completed', L('Hitos completados', 'Completed milestones')) + k('in_progress', L('Trabajo activo', 'Active work')) + k('pending_review', L('Aprobaciones pendientes', 'Pending approvals')) + k('upcoming', L('Próximo', 'Upcoming')) + k('critical', L('Atención crítica', 'Critical attention')) + k('finding', L('Hallazgos', 'Findings')) + '</div>'; }
    function summary(l) {
      var b = bucket(l), top = function (arr, n) { return arr.slice().sort(function (x, y) { return y.tourPriority - x.tourPriority; }).slice(0, n).map(function (a) { return '<li><b>' + esc(tx(a, 'title') || tx(a, 'location')) + '</b>: ' + esc(a.description.split('. ')[0].replace(/\.$/, '')) + '.</li>'; }).join('') || '<li>—</li>'; };
      var sec = function (t, arr, n) { return '<h5>' + t + '</h5><ul style="padding-left:18px;margin:2px 0 6px">' + top(arr, n) + '</ul>'; };
      return kpis(l) + sec(L('Atención crítica', 'Critical attention'), b.critical, 4) + sec(L('Hitos completados', 'Completed milestones'), b.completed, 5) + sec(L('Trabajo activo', 'Active work'), b.in_progress, 5) + sec(L('Aprobaciones pendientes', 'Pending approvals'), b.pending_review, 6) + sec(L('Próximo', 'Upcoming'), b.upcoming, 4);
    }
    var row = function (a) { return '<button type="button" class="envrow" data-id="' + a.id + '"><i style="background:' + color(a.currentStatus) + '"></i><span>' + esc(tx(a, 'title') || tx(a, 'location')) + '<small>' + esc(label(a.currentStatus)) + (a.projected ? ' · ' + L('proyectado', 'projected') : '') + ' · ' + fmt(a.lastUpdated) + '</small></span></button>'; };
    var pickFloor = null;
    const findings = window.coastalPanel(DATA,L,$,pane);
    if(location.hash==='#findings') requestAnimationFrame(function(){
      tab='report';setOn(true);panel.scrollIntoView({block:'start'});
    });
    function pane() {
      var l = acts(), m = byId(l), h = '';
      if(tab==='report') h=findings();
      else if (tab === 'floor') {
        var lbl = pickFloor || myLbl();
        h = '<label style="font-size:.8rem;color:var(--muted)">' + L('Piso: ', 'Floor: ') + '<select id="envFloorSel" style="font:inherit;min-height:38px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:0 8px"><option value="">—</option>' + DATA.building.floors.map(function (f) { return '<option' + (f === lbl ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select></label>';
        if (!lbl) h += '<p class="envnote">' + L('Elige tu piso para ver su estado, los hallazgos de Coastal y lo que sigue.', 'Choose your floor to see its status, Coastal’s findings and what comes next.') + '</p>';
        else {
          var a = m['hr-f' + lbl], items = l.filter(function (x) { return x.floor === lbl && x.id !== 'hr-f' + lbl; });
          h += '<h5>' + esc(floorName(lbl)) + '</h5>' + (a ? row(a) + '<p style="margin:4px 8px;font-size:.82rem">' + esc(tx(a, 'description')) + '</p><p style="margin:4px 8px;font-size:.82rem"><b>' + L('Sigue: ', 'Next: ') + '</b>' + esc(tx(a, 'nextAction')) + '</p>' + sva(a) + '<p style="margin:6px 8px"><a href="./coastal.html?floor=' + encodeURIComponent(lbl) + '&lang=' + (B.lang === 'en' ? 'en' : 'es') + '" target="_top" style="font-weight:700;color:#1F5A5C">' + L('Abrir Tu pasillo: laboratorio, fotos y reporte →', 'Open Your hallway: lab results, photos and report →') + '</a></p>' : '');
          h += '<h5>' + L('Hallazgos y resultados en este piso', 'Findings and results on this floor') + '</h5>' + (items.map(row).join('') || '<p class="envnote">' + L('Sin hallazgos específicos registrados para este piso en el reporte de Coastal. El piso sigue el protocolo general.', 'No floor-specific finding recorded in Coastal’s report. The floor follows the general protocol.') + '</p>');
          h += '<p class="envnote">' + L('Ningún muro se cierra sin el clearance escrito de Coastal y la inspección municipal.', 'No wall is closed without Coastal’s written clearance and the City inspection.') + '</p>';
        }
        if(lbl && DATA.report.pages[lbl] && view.index===LAST && !view.planned) h+=findings(lbl);
      } else if (tab === 'clear') {
        h = '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table class="envtbl" style="min-width:560px"><tr><th>' + L('Piso', 'Floor') + '</th>' + DATA.stageOrder.map(function (k) { return '<th>' + esc(stg(k)) + '</th>'; }).join('') + '<th>' + L('Programado', 'Scheduled') + '</th><th>Clearance</th></tr>' + DATA.building.floors.slice().reverse().map(function (f) { var a = m['hr-f' + f] || {}, s = a.stages || {}; return '<tr><td>' + f + '</td>' + DATA.stageOrder.map(function (k) { return '<td><i title="' + esc(label(s[k] || 'upcoming')) + '" style="background:' + color(s[k] || 'upcoming') + '"></i></td>'; }).join('') + '<td>' + (B.sched && B.sched(lvl(f)) ? wkr([B.sched(lvl(f)).start, B.sched(lvl(f)).end]) : '—') + '</td><td>' + (a.currentStatus === 'temp_clear' ? L('Temporal: Oeste y Sur', 'Temporary: West, South') : a.currentStatus === 'reported' ? L('Reportado por SERVPRO', 'Reported by SERVPRO') : L('No registrado', 'Not on file')) + '</td></tr>'; }).join('') + '</table></div><p class="envnote">' + L('Un piso solo aparece como liberado cuando exista el clearance escrito de Coastal. Hoy: liberación temporal en Oeste y Sur de los pisos 2 y 3 (texto de Coastal del 22 dic.; PDF pendiente). “Reportado por SERVPRO” no es una liberación.', 'A floor is shown as cleared only when Coastal’s written clearance exists. Today: temporary clearance for West and South on floors 2 and 3 (Coastal text of Dec 22; PDF pending). “Reported by SERVPRO” is not a clearance.') + '</p>';
      } else if (tab === 'permit') {
        var steps = l.filter(function (a) { return a.trackerOrder; }).sort(function (x, y) { return x.trackerOrder - y.trackerOrder; });
        h = '<h5>Class V · CLV-20260370</h5>' + steps.map(function (a) { return '<div class="envrow" style="cursor:default"><i style="background:' + color(a.currentStatus) + '"></i><span><b>' + esc(a.trackerLabel) + '</b>' + (a.projected ? '<span class="envproj">' + L('Proyectado', 'Projected') + '</span>' : '') + '<small>' + esc(label(a.currentStatus)) + ' · ' + fmt(a.lastUpdated) + '</small>' + esc(tx(a, 'description')) + '</span></div>'; }).join('') + '<p class="envnote">' + L('El permiso no está emitido y el sistema temporal de dewatering no está autorizado para operar.', 'The permit is not issued and the temporary dewatering system is not authorized for operation.') + ' <a href="./stormwater.html" style="color:#1F5A5C;font-weight:700">' + L('Ver el modelo →', 'Open the model →') + '</a></p>';
      } else if (tab === 'sum') h = (view.planned ? '<p class="envnote">' + L('Condición proyectada. No verificada.', 'Projected condition. Not verified.') + '</p>' : '') + summary(l) + '<p class="envnote">' + esc(DATA.notes) + '</p>';
      else h = MODULES.map(function (mo) { return '<h5>' + esc(mo) + '</h5>' + l.filter(function (a) { return a.project === mo; }).sort(function (x, y) { return y.tourPriority - x.tourPriority; }).map(row).join(''); }).join('');
      $('envPane').innerHTML = h;
      var s = SNAPS[view.index]; $('envAsOf').innerHTML = view.planned ? '<span class="envproj">' + L('Proyectado · no verificado', 'Projected · not verified') + '</span>' : (view.index === LAST ? L('Verificado al ', 'Verified through ') : L('Histórico: ', 'Historical: ')) + fmt(s.id);
    }
    function setView(i, pl) { view.index = Math.max(0, Math.min(LAST, i)); view.planned = !!pl;[].forEach.call($('envSeg').children, function (b) { var v = b.dataset.v; b.setAttribute('aria-pressed', v === 'planned' ? view.planned : v === 'current' ? (!view.planned && view.index === LAST) : (!view.planned && view.index === 0)); }); pane(); if (selId && tour.scenes[tour.i] && tour.scenes[tour.i].type === 'act') card(byId(acts())[selId]); }

    /* ---------- on / off ---------- */
    function setOn(v) {
      if (ENV.on === v) return; ENV.on = v; document.body.classList.toggle('envmode', v); $('envToggle').setAttribute('aria-pressed', v); $('envSched').setAttribute('aria-pressed', !v); ov.hidden = !v; panel.hidden = !v;
      if (v) { B.pilotPause(); B.bldPrep(); B.bPause(); B.setSel(null); texts(); pane(); tour.scenes = buildStory(false); tour.hl = null; inf(); aerial(); }
      else { pause(); hush(); focus = null; offset(false); B.floors.forEach(function (fl) { fl.g.visible = true; fl.lineM.opacity = 0.9; }); ring.visible = false; Object.keys(F).forEach(function (k) { Object.keys(F[k].arms).forEach(function (a) { F[k].arms[a].m.visible = false; }); }); $('envCard').hidden = true; B.bRefresh(); }
      window.dispatchEvent(new Event('resize'));
    }
    window.addEventListener('resize', function () { if (!ENV.on) return; var r = viewer.getBoundingClientRect(), top = r.top + window.scrollY; if (top + r.height > window.innerHeight + 4 && window.innerHeight - top > 380) { viewer.style.setProperty('height', Math.round(window.innerHeight - top - 8) + 'px', 'important'); try { B.resize(); } catch (e) { } } voKey = ''; });
    $('envToggle').onclick = function () { if (B.mode !== 'building') { try { B.setMode('building'); } catch (e) { } } setOn(true); texts(); }; $('envSched').onclick = function () { setOn(false); texts(); };
    $('envTour').onclick = function () { load('story'); }; $('envMine').onclick = function () { load('mine'); };
    $('envChanged').onclick = function () { load('changed'); };
    $('envPlay').onclick = function () { tour.playing ? pause() : play(); };
    $('envRestart').onclick = function () { enter(0); play(); };
    $('envPrev').onclick = function () { enter(Math.max(0, tour.i - 1)); };
    $('envNext').onclick = function () { enter(Math.min(tour.scenes.length - 1, tour.i + 1)); };
    $('envSpeed').onchange = function (e) { tour.speed = +e.target.value; inf(); };
        $('envLegBtn').onclick = function () { $('envLeg').classList.toggle('open'); };
    $('envSeg').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; pause(); if (b.dataset.v === 'planned') setView(LAST, true); else setView(b.dataset.v === 'before' ? 0 : LAST, false); if (tour.kind === 'full') tour.scenes = buildFull(); };
    $('envTabs').onclick = function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; texts(); pane(); };
    $('envPane').addEventListener('click', function (e) { var b = e.target.closest('.envrow[data-id]'); if (!b) return; pause(); select(byId(acts())[b.dataset.id]); viewer.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    $('envPane').addEventListener('change', function (e) { if (e.target.id !== 'envFloorSel') return; pickFloor = e.target.value || null; pane(); if (pickFloor) { pause(); select(byId(acts())['hr-f' + pickFloor]); } });
    B.controls.addEventListener('start', function () { if (ENV.on) pause(); });

    /* ---------- per-frame: recolor the existing floors and corridors from data ---------- */
    var v3 = new T.Vector3(), lastMy = null, lastLang = B.lang, voKey = '';
    function offset(on) { var w = viewer.clientWidth, h = viewer.clientHeight, show = on && !$('envCard').hidden && !$('envCard').classList.contains('mini'), key = show ? w + 'x' + h : ''; if (key === voKey) return; voKey = key; if (!show) B.cam.clearViewOffset(); else if (w < 640) B.cam.setViewOffset(w, h, 0, Math.round(h * 0.1), w, h); else B.cam.setViewOffset(w, h, Math.round(w * 0.2), 0, w, h); B.cam.updateProjectionMatrix(); }
    ENV.tick = function (now) {
      if (B.mode !== 'building') { setOn(false); return; } offset(true);
      if (B.lang !== lastLang) { lastLang = B.lang; texts(); pane(); }
      if (B.myFloor !== lastMy) { lastMy = B.myFloor; pickFloor = null; var ml = myLbl(); if (ml && !tour.playing) { tab = 'floor'; texts(); select(byId(acts())['hr-f' + ml]); } pane(); }
      if (tour.playing) { var dt = Math.min(1, (now - tour.last) / 1000); tour.last = now; var s = tour.scenes[tour.i]; if (s) { tour.t += dt * tour.speed; if (tour.t >= s.dur) { if (tour.i < tour.scenes.length - 1) enter(tour.i + 1); else pause(); } } }
      var done = tour.scenes.slice(0, Math.max(0, tour.i)).reduce(function (a, x) { return a + x.dur; }, 0) + tour.t; $('envFill').style.width = (tour.scenes.length ? Math.min(100, done / total() * 100) : 0) + '%';
      var list = acts(), m = byId(list), t = now / 1000, pulse = 0.5 + 0.5 * Math.sin(t * 3.2), marks = {};
      list.forEach(function (a) {
        if (a.project.indexOf('Coastal') !== 0 || !a.floor || a.projected) return; if (a.currentStatus !== 'finding' && a.currentStatus !== 'critical' && a.currentStatus !== 'pending_review' && a.currentStatus !== 'temp_clear') return;
        var f = toF(a.floor); armsOf(a).forEach(function (arm) { var k = f + arm, r = { critical: 4, temp_clear: 3, finding: 2, pending_review: 1 }[a.currentStatus]; if (!marks[k] || marks[k].r < r) marks[k] = { r: r, s: a.currentStatus }; });
      });
      B.floors.forEach(function (fl) {
        var R = F[fl.f], isF = focus && focus.f === fl.f, dim = (focus && !isF) || (!focus && tour.hl && tour.hl.indexOf(fl.f) < 0); fl.g.visible = !(focus && fl.f > focus.f); if (dim) fl.balc.visible = false; fl.lineM.opacity = dim ? 0.18 : 0.9;
        fl.shellM.color.copy(WHITE); fl.shellM.opacity = dim ? 0.035 : isF ? 0.2 : 0.12; if (!fl.shellM.transparent) { fl.shellM.transparent = true; fl.shellM.depthWrite = false; fl.shellM.needsUpdate = true; }
        if (fl.shellM.emissive) fl.shellM.emissive.setScalar(0); fl.g.scale.x = fl.g.scale.z = 1;
        if (!R) return; var a = m['hr-f' + B.lab(fl.f)], s = a ? a.currentStatus : 'upcoming';
        fl.cor.visible = true; fl.corM.color.set(color(s)); fl.corM.transparent = true; fl.corM.opacity = (dim ? 0.16 : (s === 'in_progress' ? 0.7 + 0.3 * pulse : s === 'reported' ? 0.6 : 0.95)) * (view.planned ? 0.6 : 1);
        fl.lineM.color.setHex(isF ? 0x8E6A3E : 0x7D8A86);
        if (R.fx || (isF && a && a.stages)) {
          var fx = fxOf(fl.f), on = isF && a && a.stages && !view.planned, e = on ? Math.max(0, (now - (focus.t0 || now)) / 1000) : 0, st = on ? a.stages : {}, ramp = function (t0) { return Math.max(0, Math.min(1, (e - t0) / 1.6)); };
          var w = st.carpet === 'completed' ? ramp(0.4) * 0.9 : st.carpet === 'in_progress' ? ramp(0.4) * (0.35 + 0.25 * pulse) : 0, tn = st.containment === 'completed' ? ramp(2.2) * (0.26 + 0.08 * pulse) : 0, sc = on && a.scrubbers ? ramp(4) : 0;
          fx.wood.forEach(function (m) { m.visible = w > 0.01; m.material.opacity = w; }); fx.tent.forEach(function (m) { m.visible = tn > 0.01; m.material.opacity = tn; });
          fx.scr.forEach(function (m, i) { m.visible = sc > 0.01; m.material.opacity = sc * 0.95; var k = 1 + 0.12 * Math.sin(t * 4 + i * 2); m.scale.set(k, 1, k); });
        }
        Object.keys(R.arms).forEach(function (arm) {
          var o = R.arms[arm], mk = marks[fl.f + arm], hot = isF && focus.arms.indexOf(arm) >= 0;
          o.m.visible = !!(mk || hot); if (!o.m.visible) return;
          o.m.material.color.set(mk ? color(mk.s) : color(s)); o.m.material.opacity = (dim ? 0.3 : 1) * (hot || (mk && mk.s === 'critical') ? 0.55 + 0.45 * pulse : 0.9);
        });
      });
      var tag = $('envTag'); if (focus) B.roofParts.forEach(function (o) { if (o) o.visible = false; });
      if (focus && F[focus.f]) {
        var R = F[focus.f], arm = focus.arms[0], G = arm ? R.arms[arm].G : null, y = (focus.f - 1) * B.FH + 2;
        if (focus.crit && G) { var u = 0.5 - 0.5 * Math.cos(t * 1.4); ring.visible = true; ring.position.set(JUNC.x + (G.tip.x - JUNC.x) * u, y + 1, JUNC.z + (G.tip.z - JUNC.z) * u); ring.scale.setScalar(0.8 + 0.3 * pulse); } else ring.visible = false;
        var p = G ? G.tip : JUNC; v3.set(p.x, y + B.FH, p.z).project(B.cam);
        tag.hidden = v3.z > 1; tag.style.left = ((v3.x + 1) / 2 * viewer.clientWidth) + 'px'; tag.style.top = ((1 - v3.y) / 2 * viewer.clientHeight) + 'px';
        tag.textContent = floorName(focus.lbl) + (focus.arms.length === 1 ? ' · ' + ARMN[arm] : '');
      } else { ring.visible = false; tag.hidden = true; }
    };
    texts();
    window.__envTwin = { load: load, setOn: setOn, tour: tour, total: total, diff: diff, data: DATA, setView: setView, pause: pause, play: play, texts: texts, focusFloor: function (l) { var a = byId(acts())['hr-f' + l]; if (a) { tab = 'floor'; texts(); pane(); select(a); } } };
    var auto = !/[?&]env=0/.test(location.search), tries = 0;
    (function start() { if (!auto || ENV.on) return; if (B.mode !== 'building' || performance.now() < 2500) { if (++tries < 40) setTimeout(start, 400); return; } setOn(true); texts(); var l = myLbl(); if (l) { tab = 'floor'; texts(); pane(); select(byId(acts())['hr-f' + l]); } })();
  }
})();
