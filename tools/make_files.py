"""Writes js/files.js: the SECRET FILES, the reward for the personal goal of every entity. The text is the author's own, from Story-Oc (data/universe.json, "archive").
python3 tools/make_files.py [folder of Story-Oc]. After adding entities: run it again. ALIAS = keys that have another name there. PICK = which paragraph (default: the incident report). SHORT = nothing written yet: only what the author has on the sheet."""
import json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'story-oc')
C = {c['key']: c for c in json.load(open(os.path.join(src, 'data', 'universe.json')))['characters']}; ALIAS = {'ghost': 'ghost_0072', 'mushroom': 'proto_0066'}
PICK = {'tomb': 'Personnel Note', 'redwalker': 'Personnel Note', 'soundemon': 'Personnel Note', 'envival': 'Interviewer', 'doommaster': 'Personnel Note', 'hemo': 'Personnel Note'}
order = re.findall(r"'(\w+)'", re.search(r'const ORDER = \[(.*?)\]', open(os.path.join(ROOT, 'js', 'data.js')).read()).group(1)); out = {}
for k in order:
    c = C.get(ALIAS.get(k, k)); a = (c or {}).get('archive') or []; w = PICK.get(k, 'Incident Report'); t = next((x for x in a if x.startswith(w)), None) or next((x for x in a if x.startswith('Personnel Note')), None) or next((x for x in a if x.startswith('Interviewer')), None) or (a[2] if len(a) > 2 else a[1] if len(a) > 1 else (c or {}).get('look') or '')
    if t: out[k] = t.replace('{n}', c['name']).strip()
open(os.path.join(ROOT, 'js', 'files.js'), 'w').write('/* FAL125 REMAKE: the secret files. Written by tools/make_files.py out of the texts of the author. Do not edit by hand. */\nconst FILES = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'); print(len(out), 'of', len(order), [k for k in order if k not in out])
