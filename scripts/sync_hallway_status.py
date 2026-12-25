#!/usr/bin/env python3
"""One place to edit hallway status by floor.

Master: data/hallway-progress.json (dates per floor, follow-up test request, planned work).
This script rewrites what is derived from it:
  - data/public-schedule-2026-10-28.json -> residentFloorSchedule (floor status, detail, window text, asOf)
  - index.html -> the embedded copy of that block (residentFloorScheduleBackup)
and checks that data/hallway-report.json agrees on cleaning and planned-work dates.

Usage:  python3 scripts/sync_hallway_status.py           write
        python3 scripts/sync_hallway_status.py --check   verify only, exit 1 if something is out of date
Floors with no event recorded in the master keep the text already in the schedule file.
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
MASTER, SCHED, REPORT, INDEX = (ROOT/'data/hallway-progress.json', ROOT/'data/public-schedule-2026-10-28.json', ROOT/'data/hallway-report.json', ROOT/'index.html')
MON_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
# Spanish month abbreviations end with a period, so templates do not add one after a date that closes a sentence.
MON_ES = ['ene.','feb.','mar.','abr.','may.','jun.','jul.','ago.','sep.','oct.','nov.','dic.']
def en(d): y, m, dd = d.split('-'); return f"{MON_EN[int(m)-1]} {int(dd)}"
def es(d): y, m, dd = d.split('-'); return f"{int(dd)} {MON_ES[int(m)-1]}"
def es_y(d): return es(d) + ' ' + d[:4]

def test_sentence(m, f):
    """What is known about the air test after cleaning, for one floor."""
    t = m.get('followUpTest') or {}
    if f.get('cleared'):
        return (f" Coastal reported acceptable results in writing on {en(f['cleared'])}.", f" Coastal reportó por escrito resultados aceptables el {es(f['cleared'])}")
    if f.get('airTestAfter'):
        return (f" Coastal took the follow-up air test on {en(f['airTestAfter'])}; the written result has not been received. The hallway is not cleared until Coastal reports acceptable results in writing.",
                f" Coastal tomó la prueba de aire de seguimiento el {es(f['airTestAfter'])}; no se ha recibido el resultado escrito. El pasillo no está liberado hasta que Coastal reporte por escrito resultados aceptables.")
    if t.get('requestedFor') and f['floor'] in t.get('floors', []):
        who = t.get('requestedBy', 'SERVPRO')
        if t.get('confirmed'):
            return (f" Coastal’s follow-up air test is scheduled for {en(t['requestedFor'])}. The hallway is not cleared until Coastal reports acceptable results in writing.",
                    f" La prueba de aire de seguimiento de Coastal está programada para el {es(t['requestedFor'])} El pasillo no está liberado hasta que Coastal reporte por escrito resultados aceptables.")
        return (f" {who} has requested Coastal’s follow-up air test for {en(t['requestedFor'])}; Coastal has not confirmed the date. The hallway is not cleared until Coastal reports acceptable results in writing.",
                f" {who} solicitó a Coastal la prueba de aire de seguimiento para el {es(t['requestedFor'])}; Coastal no ha confirmado la fecha. El pasillo no está liberado hasta que Coastal reporte por escrito resultados aceptables.")
    return (" The follow-up air test has no date. The hallway is not cleared until Coastal reports acceptable results in writing.",
            " La prueba de aire de seguimiento no tiene fecha. El pasillo no está liberado hasta que Coastal reporte por escrito resultados aceptables.")

def work_sentence(start):
    return (f"SERVPRO is scheduled to start on {en(start)}: removal of carpet, pad, baseboards and designated drywall and insulation, followed by cleaning. The work is done one half of the hallway at a time, behind a containment barrier. The end date is not confirmed.",
            f"SERVPRO tiene programado iniciar el {es(start)}: retiro de alfombra, bajo alfombra, zócalos y el drywall y aislamiento designados, seguido de limpieza. El trabajo se hace por mitades del pasillo, detrás de una barrera de contención. La fecha de terminación no está confirmada.")

def derive(m, f, cur):
    """Return the fields to set on one schedule floor, or {} to leave it as it is."""
    c, pw, cont = f.get('cleaned'), (f.get('plannedWork') or {}).get('start'), f.get('containmentComplete')
    t_en, t_es = test_sentence(m, f)
    pend = ('follow-up air test pending', 'prueba de aire de seguimiento pendiente')
    if f.get('cleared'): pend = (f"cleared by Coastal {en(f['cleared'])}", f"liberado por Coastal el {es(f['cleared'])}")
    elif f.get('airTestAfter'): pend = ('air test taken, result pending', 'prueba de aire tomada, resultado pendiente')
    out = {}
    if f.get('summary'):  # the summary written for this floor is the card text; the short status line is edited by hand
        o = {'detail': {'en': f['summary']['en'], 'es': f['summary']['es']}}
        w = f.get('scheduleWeeks')
        if w:  # weeks from the start of MTD's working schedule; never calendar dates
            o['windowText'] = {'en': f"Working schedule: weeks {w[0]}–{w[1]} from the start · dates not confirmed", 'es': f"Cronograma de trabajo: semanas {w[0]}–{w[1]} desde el inicio · fechas sin confirmar"}
            pw0 = (f.get('plannedWork') or {}).get('start')
            if pw0 and f.get('containmentComplete'):
                o['windowText'] = {'en': f"Started {en(pw0)} · working schedule: weeks {w[0]}–{w[1]} · end not confirmed", 'es': f"Inició el {es(pw0)} · cronograma de trabajo: semanas {w[0]}–{w[1]} · fin sin confirmar"}
        return o
    if c and pw:
        w_en, w_es = work_sentence(pw)
        out['status'] = {'en': f"Cleaned {en(c)} · removal and cleaning work starts {en(pw)}", 'es': f"Limpiado el {es(c)} · retiro y limpieza inician el {es(pw)}"}
        out['detail'] = {'en': f"SERVPRO reported the hallway cleaning complete on {en(c)}. {w_en} No hallway is cleared until Coastal reports acceptable results in writing.",
                         'es': f"SERVPRO reportó la limpieza del pasillo completa el {es(c)} {w_es} Ningún pasillo está liberado hasta que Coastal reporte por escrito resultados aceptables."}
    elif c:
        out['status'] = {'en': f"Hallway cleaned {en(c)} · {pend[0]}", 'es': f"Pasillo limpiado el {es(c)} · {pend[1]}"}
        if cont:
            out['detail'] = {'en': f"SERVPRO reported the hallway cleaning complete on {en(c)} and its work inside the containment complete ({en(cont)} update).{t_en}",
                             'es': f"SERVPRO reportó la limpieza del pasillo completa el {es(c)} y su trabajo dentro de la contención completo (actualización del {es(cont)}).{t_es}"}
        else:
            out['detail'] = {'en': f"SERVPRO reported the hallway cleaning complete on {en(c)}.{t_en}", 'es': f"SERVPRO reportó la limpieza del pasillo completa el {es(c)}{t_es}"}
    elif pw:
        w_en, w_es = work_sentence(pw)
        out['status'] = {'en': f"Removal and cleaning scheduled to start {en(pw)}", 'es': f"Retiro y limpieza programados para iniciar el {es(pw)}"}
        out['detail'] = {'en': w_en, 'es': w_es}
    elif cont:
        out['status'] = {'en': f"Work inside containment reported complete · {pend[0]}", 'es': f"Trabajo dentro de la contención reportado completo · {pend[1]}"}
        out['detail'] = {'en': f"SERVPRO reported its work inside the containment complete ({en(cont)} update).{t_en}", 'es': f"SERVPRO reportó su trabajo dentro de la contención completo (actualización del {es(cont)}).{t_es}"}
    elif f.get('airElevated'):
        n = len(f['airElevated']); where_en = ' and '.join(f['airElevated']); tr = {'North': 'Norte', 'South': 'Sur', 'West': 'Oeste', 'East': 'Este'}
        where_es = ' y '.join(tr.get(x, x) for x in f['airElevated'])
        num_en = {1: 'an air sample', 2: 'two air samples', 3: 'three air samples'}.get(n, f'{n} air samples'); num_es = {1: 'una muestra', 2: 'dos muestras', 3: 'tres muestras'}.get(n, f'{n} muestras')
        out['status'] = {'en': 'No cleaning date reported', 'es': 'Sin fecha de limpieza reportada'}
        place = 'the Penthouse' if f['floor'] == 'PH' else 'this floor'; lugar = 'del Penthouse' if f['floor'] == 'PH' else 'de este piso'
        out['detail'] = {'en': f"Coastal’s final report (Dec 14) includes {num_en} above its reference level on this floor ({where_en}). MTD has not received a cleaning report or date from SERVPRO for {place} and is following up.",
                         'es': f"El reporte final de Coastal (14 dic.) incluye {num_es} de aire por encima de su nivel de referencia en este piso ({where_es}). MTD no ha recibido de SERVPRO reporte ni fecha de limpieza {lugar} y está dando seguimiento."}
        cap = num_en[0].upper() + num_en[1:]; cap_es = num_es[0].upper() + num_es[1:]
        out['priority'] = {'en': f"{cap} above Coastal’s reference level, {where_en} (Coastal final report, Dec 14).", 'es': f"{cap_es} de aire por encima del nivel de referencia de Coastal, {where_es} (reporte final de Coastal, 14 dic.)."}
    if out.get('detail') and f.get('note'): out['detail'] = {k: out['detail'][k] + ' ' + f['note'][k] for k in ('en', 'es')}
    if pw: out['windowText'] = {'en': f"Starts {en(pw)}, {pw[:4]} · end date not confirmed", 'es': f"Inicia el {es_y(pw)} · fecha de terminación sin confirmar"}
    return out

def main():
    check = '--check' in sys.argv
    m = json.loads(MASTER.read_text(encoding='utf-8')); s = json.loads(SCHED.read_text(encoding='utf-8')); r = s['residentFloorSchedule']
    problems = []
    for f in m['floors']:
        cur = r['floors'].get(f['floor'])
        if cur is None: problems.append(f"floor {f['floor']} missing in schedule"); continue
        new = derive(m, f, cur)
        if 'windowText' not in new and 'windowText' in cur and not f.get('summary'): new['windowText'] = None
        for k, v in new.items():
            if v is None:
                if k in cur: problems.append(f"floor {f['floor']}: {k} should be removed"); cur.pop(k, None)
            elif cur.get(k) != v: problems.append(f"floor {f['floor']}: {k} out of date"); cur[k] = v
    if r.get('asOf') != m['asOf']: problems.append('schedule floor asOf out of date'); r['asOf'] = m['asOf']
    # totals in the master
    tot = m['totals']; calc = dict(floorsCleaned=sum(1 for f in m['floors'] if f.get('cleaned')), floorsElevated=sum(1 for f in m['floors'] if f.get('airElevated')),
                                   airElevated=sum(len(f.get('airElevated') or []) for f in m['floors']), airTestsAfterCleaning=sum(1 for f in m['floors'] if f.get('airTestAfter')))
    for k, v in calc.items():
        if tot.get(k) != v: problems.append(f"master totals.{k}: {tot.get(k)} -> {v}"); tot[k] = v
    # the detailed report must agree on dates
    rep = {x['floor']: x for x in json.loads(REPORT.read_text(encoding='utf-8'))['floors']}
    warn = []
    for f in m['floors']:
        x = rep.get(f['floor'], {}); sp = (x.get('servpro') or {}).get('date'); pl = (x.get('planned') or {}).get('start')
        if f.get('cleaned'):
            y, mo, dd = f['cleaned'].split('-')
            if sp != f"{int(mo):02d}/{int(dd):02d}/{y}" and sp != f"{int(mo)}/{int(dd)}/{y}": warn.append(f"hallway-report.json floor {f['floor']}: SERVPRO date {sp} vs cleaned {f['cleaned']}")
        elif sp: warn.append(f"hallway-report.json floor {f['floor']}: has a SERVPRO record but the master has no cleaning date")
        if ((f.get('plannedWork') or {}).get('start')) != pl: warn.append(f"hallway-report.json floor {f['floor']}: planned start {pl} vs master")
    html = INDEX.read_text(encoding='utf-8'); tag = '<script type="application/json" id="residentFloorScheduleBackup">'
    a = html.index(tag) + len(tag); b = html.index('</script>', a)
    emb = json.dumps(r, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    if html[a:b] != emb: problems.append('index.html embedded floor schedule out of date')
    for w in warn: print('WARNING:', w)
    if check:
        for p in problems: print('OUT OF DATE:', p)
        print('OK: schedule matches data/hallway-progress.json' if not problems and not warn else f"{len(problems)} item(s) out of date, {len(warn)} warning(s)")
        sys.exit(1 if problems or warn else 0)
    SCHED.write_text(json.dumps(s, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    MASTER.write_text(json.dumps(m, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    INDEX.write_text(html[:a] + emb + html[b:], encoding='utf-8')
    print(f"Updated {len(problems)} item(s)." if problems else 'Nothing to change.')
    print('Also review by hand: the dated notice in data/notices.json, scheduleNotice in the schedule file, and the 3D twin snapshot (scripts/build_project_state.py).')
if __name__ == '__main__': main()
