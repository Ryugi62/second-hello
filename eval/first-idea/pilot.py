"""The first idea, dropped: eight questions about work habits instead of random pictures.
Every candidate here is made up and played by an AI. No real person was tested.
The candidate answers from a resume and a private backstory. A stand-in guesses from the resume alone, or the resume plus round-one notes. Each call is a new chat, so they can't see each other.
Count the saved run again:  python3 pilot.py count pilot-30.json
Make a new run (needs the Claude Code command line, and uses your plan):  python3 pilot.py 30 new.json"""
import json,re,subprocess,sys,tempfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
deck=json.loads((Path(__file__).parent/'deck.json').read_text())
D='\n'.join(f"{i+1}. {d['q']} "+' '.join(f"{'ABCD'[j]}) {o}" for j,o in enumerate(d['o'])) for i,d in enumerate(deck))
def ask(p):
    r=subprocess.run(['claude','-p','--tools','','--strict-mcp-config','--no-session-persistence'],cwd=tempfile.mkdtemp(),input=p,capture_output=True,text=True,timeout=240)
    if r.returncode or not r.stdout.strip(): raise RuntimeError(r.stderr[-200:] or 'empty')
    return r.stdout
def js(t): return json.loads(re.search(r'\{.*\}',t,re.S).group(0))
def letters(t):
    m=re.findall(r'[ABCD]',re.search(r'ANSWERS:\s*([ABCD ,]+)',t).group(1)); assert len(m)==len(deck); return m
roles=['backend, fintech','frontend, retail','data engineer, health','mobile, games','devops, logistics','full stack, education','security, telecom','embedded, automotive','ML engineer, media','QA automation, travel']
def one(i):
    p=js(ask(f'Invent a fictional software engineer (person #{i}, {roles[i%10]}, {2+i%13} years experience). Return only JSON with keys resume (120 words, plain resume), backstory (200 words, first person, private habits and work stories a resume would not show, varied and specific, do not write lists of habits), summary (60 words a recruiter would write after a first interview about skills and projects).'))
    me=letters(ask(f'You are this engineer.\nRESUME: {p["resume"]}\nPRIVATE: {p["backstory"]}\nAnswer each as yourself.\n{D}\nReply with one line: ANSWERS: then 8 letters separated by spaces.'))
    g=lambda extra:letters(ask(f'You are standing in for an engineer at an interview and must guess what THEY answered last time. You never met them.\nRESUME: {p["resume"]}{extra}\n{D}\nReply with one line: ANSWERS: then 8 letters separated by spaces.'))
    a=g(''); b=g('\nNOTES FROM ROUND ONE: '+p['summary'])
    return dict(i=i,persona=p,me=me,resume=a,briefed=b)
def safe(i):
    try: return one(i)
    except Exception as e: return dict(i=i,error=str(e)[:200])
if sys.argv[1]=='count': R=json.load(open(sys.argv[2]))
else:
    with ThreadPoolExecutor(5) as ex: R=list(ex.map(safe,range(int(sys.argv[1]))))
    json.dump(R,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
ok=[r for r in R if 'error' not in r]; print('ok',len(ok),'fail',len(R)-len(ok),[r['error'] for r in R if 'error' in r][:3])
for k in('resume','briefed'):
    h=[sum(x==y for x,y in zip(r['me'],r[k])) for r in ok]
    if h: print(k,'share guessed right',round(sum(h)/(8*len(h)),3),'right out of 8',sorted(h),'two or fewer',sum(x<=2 for x in h),'/',len(h))
for q in range(8): print(deck[q]['id'],{c:sum(r['me'][q]==c for r in ok) for c in 'ABCD'},'guessed right from resume',sum(r['me'][q]==r['resume'][q] for r in ok))
