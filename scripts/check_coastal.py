"""Refresh the public index from the authorized final PDF locally. Requires Poppler."""
import sys,re,json,subprocess
from pathlib import Path
pages=subprocess.check_output(['pdftotext','-layout',sys.argv[1],'-'],stderr=subprocess.DEVNULL).decode().split('\f')
if len(pages)!=403 or 'December 14, 2026' not in pages[0]: raise ValueError('Expected the Dec 14 final report (402 pages)')
out={'pages':{},'air':{},'normal':0,'elevated':0}
for i,t in enumerate(pages,1):
 if i<286 and 'Moisture:' in t:
  m=re.search(r'^\s*(?:(\d+)(?:ND|RD|TH|ST) FLOOR|PENTHOUSE)\s*$',t,re.M)
  out['pages'][m[1] or 'PH']=i
 if 287<=i<=291:
  for f,d,status in re.findall(r'Air\s+(?:(\d+)\w\w Floor|Penthouse) (West|South|North) Hallway.*?(Normal|Elevated)',t):
   out[status.lower()]+=1
   if status=='Elevated':out['air'].setdefault(f or 'PH',[]).append([d,i])
assert (out['normal'],out['elevated'],len(out['pages']))==(51,9,20)
assert all(k in pages[286] for k in ['21st Floor West','positive for both','17th floor, 7th floor and 4th floor'])
(Path(__file__).resolve().parents[1]/'data/coastal-summary.json').write_text(json.dumps(out,indent=2)+'\n')
