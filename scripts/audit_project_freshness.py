"""Daily audit of public project update freshness; never changes resident posts."""
import json
import os
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
kb = json.loads((ROOT / "data/public-kb-2026-10-28.json").read_text())
notices = json.loads((ROOT / "data/notices.json").read_text())
today = datetime.now(ZoneInfo("America/New_York")).date()
aliases = {"parking": "lighting", "floor2access": "corridor", "stairs": "pressurization"}
critical = {"corridor", "elevator", "doors", "sprinkler", "alarm", "pressurization", "firewatch"}
def parsed(value):
    try:
        return date.fromisoformat(value)
    except (ValueError, TypeError):
        return None
rows = []
for p in kb["projects"]:
    pid = p["id"]
    posted = []
    for n in notices["notices"]:
        ids = [n.get("projectId"), *(n.get("relatedProjectIds") or [])]
        if pid in [aliases.get(i, i) for i in ids] and n.get("title") and n.get("message"):
            d = parsed(n.get("date"))
            if d and d <= today:
                posted.append(d)
    last = max(posted, default=None)
    documented = parsed(p.get("asOf"))
    if documented and documented > today:
        documented = None
    verified = max(filter(None, [last, documented]), default=None)
    limit = 3 if pid in critical else 7
    age = (today - verified).days if verified else None
    post_age = (today - last).days if last else None
    flags = []
    if age is None or age >= limit:
        flags.append("Follow-up due")
    if post_age is None or post_age >= 7:
        flags.append("Resident update review due")
    rows.append((p, last, verified, age, flags))
rows.sort(key=lambda r: (not bool(r[4]), -(r[3] if r[3] is not None else 99999)))
def clean(value):
    return str(value or "—").replace("|", "/").replace("\n", " ")
out = [f"# 5660 proactive project audit — {today}", "", 
       "Based on existing app records, not a live permit or contractor verification. A stale date is a follow-up trigger, not proof of delay. Never change dates without evidence.", "",
       "| Project | Last post | Latest documented date | Days since documented | Action | Next documented step |",
       "|---|---|---|---:|---|---|"]
for p, last, verified, age, flags in rows:
    out.append("| " + " | ".join(map(clean, [p["title"]["en"], last, verified, age if age is not None else "Unknown", "; ".join(flags) or "Current", p.get("next", {}).get("en")])) + " |")
flagged = sum(bool(r[4]) for r in rows)
out += ["", f"**{flagged} of {len(rows)} projects require follow-up or post review.**", "",
        "Review thresholds: 3 calendar days for designated life-safety projects; 7 for other projects and resident post review. Do not imply progress, permit issuance or clearance without evidence."]
report = "\n".join(out) + "\n"
print(report)
if os.getenv("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
        f.write(report)
if flagged and os.getenv("GITHUB_ACTIONS") == "true":
    raise SystemExit("Project follow-up required — see job summary.")
