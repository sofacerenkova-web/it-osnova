# Генератор theme.css. Правьте этот файл и запускайте: python3 tools/theme_gen.py
import urllib.parse
H='html:not([data-contrast="high"])'
def svg(s):
    return 'url("data:image/svg+xml,'+urllib.parse.quote(s,safe=' =:/,;()-.\'')+'")'
def ic(paths,color='#2F5BEA',w=2):
    return svg(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='{color}' stroke-width='{w}' stroke-linecap='round' stroke-linejoin='round'>{paths}</svg>")
I={
 'route':"<circle cx='6' cy='19' r='2.5'/><circle cx='18' cy='5' r='2.5'/><path d='M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5'/>",
 'doc':"<path d='M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z'/><path d='M14 3v5h5M9 13h6M9 17h4'/>",
 'cal':"<rect x='3.5' y='5' width='17' height='15' rx='3'/><path d='M3.5 10h17M8 3v4M16 3v4'/>",
 'people':"<circle cx='9' cy='8' r='3.2'/><path d='M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5'/><circle cx='17' cy='9' r='2.4'/><path d='M16.5 14.6c2.6.2 4.5 2 4.5 4.6'/>",
 'a11y':"<circle cx='12' cy='4.5' r='1.8'/><path d='M5 8.5l7 1.5 7-1.5M12 10v4.5M12 14.5l-3 6M12 14.5l3 6'/>",
 'bulb':"<path d='M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z'/>",
 'chev':"<path d='M9 6l6 6-6 6'/>",
 'check':"<path d='M5 12.5l4.5 4.5L19 7.5'/>",
 'lock':"<rect x='5' y='10.5' width='14' height='10' rx='2.5'/><path d='M8 10.5V8a4 4 0 0 1 8 0v2.5'/>",
 'phone':"<path d='M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z'/>",
 'user':"<circle cx='12' cy='8' r='4'/><path d='M4 21c0-4 3.6-7 8-7s8 3 8 7'/>",
 'pen':"<path d='M4 20h4L19 9l-4-4L4 16z'/><path d='M13.5 6.5l4 4'/>",
}
MTN=svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 120' preserveAspectRatio='xMidYMax slice'>"
 "<defs><linearGradient id='a' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#BFD3FF'/><stop offset='1' stop-color='#E9F0FF'/></linearGradient>"
 "<linearGradient id='b' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#8FB0F5'/><stop offset='1' stop-color='#D5E3FF'/></linearGradient>"
 "<linearGradient id='c' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#BDF0E0'/><stop offset='1' stop-color='#EAFBF5'/></linearGradient></defs>"
 "<path d='M0 120V78l60-30 50 22 70-52 60 40 50-24 110 50v36z' fill='url(#a)'/>"
 "<path d='M160 30l20-12 22 15-14-2-10 8-6-6z' fill='#fff' opacity='.9'/>"
 "<path d='M0 120V96l80-34 60 24 80-46 70 44 40-18 70 34v20z' fill='url(#b)' opacity='.75'/>"
 "<path d='M0 120v-14c60-10 120 6 200-4s140-8 200 2v16z' fill='url(#c)'/></svg>")
PORTAL=svg("<svg xmlns='http://www.w3.org/2000/svg' width='400' height='150' viewBox='0 0 400 150'>"
 "<defs><linearGradient id='a' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#C9DAFF'/><stop offset='1' stop-color='#EEF4FF'/></linearGradient>"
 "<linearGradient id='p' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#6E9BFF'/><stop offset='1' stop-color='#3B4FD0'/></linearGradient>"
 "<linearGradient id='r' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#7FE7C8'/><stop offset='1' stop-color='#5E8DFF'/></linearGradient></defs>"
 "<path d='M0 150V95l70-35 60 25 80-55 70 45 50-22 70 40v57z' fill='url(#a)'/>"
 "<rect x='262' y='38' width='54' height='86' rx='8' fill='url(#p)' opacity='.9'/><rect x='274' y='50' width='30' height='74' rx='4' fill='#EAF2FF'/>"
 "<circle cx='289' cy='80' r='5' fill='#3B4FD0'/><path d='M284 88h10l2 22h-14z' fill='#3B4FD0'/>"
 "<path d='M0 150c80-6 150-20 220-18s70-10 70-10l10 0c-20 10-60 18-120 26S60 150 0 150z' fill='url(#r)' opacity='.85'/></svg>")

out=[]
def r(sel,body):
    sels=[];d=0;cur=''
    for ch in sel:
        if ch in '([':d+=1
        if ch in ')]':d-=1
        if ch==',' and d==0: sels.append(cur.strip());cur=''
        else: cur+=ch
    sels.append(cur.strip())
    out.append(','.join(H+(' '+s if not s.startswith('{') else '') if s!=':root' else H for s in sels)+'{'+body+'}')
def raw(t): out.append(t)

raw("""/* =====================================================================
   ОСНОВА · тема «Навигатор» (2026-12, по референсу владельца)
   Светлый голубовато-белый фон, белые карточки с мягкой синей тенью,
   королевский синий (между лазурью и индиго логотипа) — главные кнопки,
   активная вкладка, текущий этап; мята — сделано и прогресс;
   малиново-красный — только экстренная помощь. Фиолет — мелкие акценты.
   Файл собирается скриптом, всё ограничено html:not([data-contrast="high"]).
   ===================================================================== */""")
r(':root',"""
  --azure:#0B6FC4;--indigo:#3B4FD0;--violet:#7B3F9D;--rose:#D92B49;
  --ink:#0F1B3D;--navy:#0F1B3D;--navy-2:#1E2C5C;
  --blue:#2F5BEA;--blue-700:#2447C9;--blue-50:#EAF1FF;
  --sky:#DCE7FF;--sky-2:#B9CCF7;
  --mist:#F3F7FF;--surface:#FFFFFF;--line:#E4EBF7;
  --slate:#5B6785;--slate-2:#5B6785;
  --gold:#B86E00;--ok:#0B7C5E;--alert:#D92B49;
  --n-blue:#2F5BEA;--n-blue-2:#3B4FD0;--n-ice:#EAF1FF;--n-ice-2:#F5F8FF;
  --n-mint:#34CFA4;--n-mint-ink:#0B7C5E;--n-mint-50:#E6FAF3;
  --n-red:linear-gradient(120deg,#F0435A 0%,#D92B49 55%,#C21E3C 100%);
  --grad:linear-gradient(135deg,#3366F0 0%,#3B4FD0 100%);
  --grad-logo:linear-gradient(135deg,#0B6FC4 0%,#3B4FD0 34%,#7B3F9D 68%,#D92B49 100%);
  --grad-r:linear-gradient(135deg,#3A6CF2 0%,#3B4FD0 70%,#5A4BC6 100%);
  --grad-soft:linear-gradient(135deg,#EEF4FF 0%,#F3F1FF 100%);
  --glow:0 8px 20px rgba(47,91,234,.28);
  --r-sm:14px;--r:20px;--r-lg:24px;--r-xl:30px;
  --shadow-sm:0 1px 2px rgba(15,27,61,.04),0 10px 30px rgba(47,91,234,.08);
  --shadow:0 2px 6px rgba(15,27,61,.05),0 22px 50px rgba(47,91,234,.14);
  --display:'Onest',system-ui,-apple-system,sans-serif;
  --fl-h:#0B7C5E;--fl-d:#2F5BEA;--fl-p:#B85508;--fl-s:#C2255C;--fl-m:#6B3FA8;
  --fl-amb:#9A5B00;--fl-warn:#C42638;--fl-ok:#0B7C5E;""")

# base
r('body','background:var(--mist);color:var(--ink)')
r('body::before',"""background:
  radial-gradient(420px 340px at 105% -4%, rgba(120,165,255,.30), transparent 70%),
  radial-gradient(380px 320px at -12% 30%, rgba(150,190,255,.22), transparent 70%),
  radial-gradient(460px 360px at 110% 75%, rgba(110,230,200,.16), transparent 70%),
  radial-gradient(420px 320px at -10% 105%, rgba(140,170,255,.20), transparent 70%)""")
r(':focus-visible','outline:3px solid var(--n-blue);outline-offset:3px')
r('h1,h2,h3,h4','font-weight:800;letter-spacing:-.02em')
r('.screen h2','font-size:1.55rem;line-height:1.18')
r('.muted','color:var(--slate)')
r('.small','font-size:.92rem;line-height:1.5')
r('.grad-text','color:var(--n-blue)')
r('.num','font-weight:500')
r(':is(.eyebrow,.td-num,.fl-li-k,.fl-kv>span,.fl-kv span,.hero-lv,.fl-h2,.fl-qg,.fl-next>span,.fl-age b,.brand-sub,.pg-here,.pg-lbl,.count-sub,.qb-lv)',
  'text-transform:none !important;letter-spacing:0 !important;font-family:var(--text)')
r('.eyebrow','font-weight:600;font-size:.95rem;color:var(--slate);-webkit-text-fill-color:currentColor;background:none')
r('.fl-h2,.fl-qg','font-size:1.05rem;font-weight:800;color:var(--ink)')
r('.fl-next>span,.fl-kv>span','font-size:.9rem !important;font-weight:700;color:var(--slate)')
r('.fl-li-k,.pg-k,.qb-tag','font-size:.88rem;font-weight:700')
r('.fl-li-s,.fl-pp,.td-link span,.ex span,.fl-dir-c,.pm-n,.pg-s,.pg-more,.pg-dir,.qb-d,.fl-li-w,.fl-who','font-size:.92rem')
r('.fl-li-s,.td-link span,.ex span,.fl-dir-c,.pg-s,.pg-more,.qb-d','color:var(--slate)')

# topbar
r('.topbar','background:rgba(243,247,255,.85);border-bottom:0')
r('.topbar.stuck','box-shadow:0 6px 20px rgba(47,91,234,.06)')
r('.brand-name','font-family:var(--text);font-weight:800;letter-spacing:.02em;color:var(--ink);font-size:1.12rem')
r('.brand-sub','font-size:.82rem;font-weight:600;color:var(--slate);margin-top:3px')
r('.icon-btn,#ttsBtn,#helpBtn','background:#fff;border:0;box-shadow:0 4px 14px rgba(47,91,234,.12);backdrop-filter:none')
r('.icon-btn:hover','transform:none;box-shadow:0 6px 18px rgba(47,91,234,.2)')

# tabbar
r('.tabbar','background:#fff;border-top:0;box-shadow:0 -8px 30px rgba(47,91,234,.08);padding:8px 6px calc(8px + env(safe-area-inset-bottom))')
r('#tabbar','grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)')
r('.tab','color:var(--slate);font-weight:600;font-size:clamp(12px,.72rem,15px);letter-spacing:0')
r('.tab[aria-current="page"]','color:var(--n-blue);background:none')
r('.tabdot','width:20px;height:4px;background:var(--n-blue)')
r('.tab.has-notif::after','background:#E23B55;box-shadow:0 0 0 2px #fff')
raw('@media(min-width:900px){')
r('.sidenav','background:rgba(255,255,255,.7);border-right:0;box-shadow:8px 0 30px rgba(47,91,234,.06)')
r('.snav','color:var(--slate);font-weight:600')
r('.snav:hover','background:var(--n-ice-2);color:var(--ink)')
r('.snav[aria-current="page"]','background:var(--n-ice);color:var(--n-blue);box-shadow:none')
r('.topbar','background:transparent;box-shadow:none')
r('.screen','padding-bottom:40px')
raw('}')
r('.screen','padding-bottom:96px')

# cards
r('.card','background:#fff;border:0;border-radius:var(--r-lg);box-shadow:var(--shadow-sm)')
r('.card + .card','margin-top:14px')
r('.accent-card','background:var(--grad-soft)')

# bright blocks -> light cards
r(':is(.cabinet-hero,.registration-hero,.handbook-intro,.community-hero,.support-hero,.hero,.grad-hero)',
  'background:#fff;color:var(--ink);border:0;box-shadow:var(--shadow-sm)')
r(':is(.cabinet-hero,.registration-hero,.handbook-intro,.hero,.grad-hero)::after','display:none')
r(':is(.cabinet-hero,.registration-hero,.handbook-intro,.community-hero,.hero,.grad-hero) :is(h1,h2,h3)','color:var(--ink)')
r(':is(.cabinet-hero,.registration-hero,.handbook-intro,.community-hero,.hero,.grad-hero) p','color:var(--slate)')
r(':is(.cabinet-hero,.registration-hero,.handbook-intro,.community-hero,.hero,.grad-hero) .eyebrow','color:var(--n-blue);-webkit-text-fill-color:var(--n-blue)')
r(':is(.cabinet-hero,.registration-hero,.handbook-intro,.hero,.grad-hero) :focus-visible','outline-color:var(--n-blue)')
r('.hero .tag','background:var(--n-ice);color:var(--n-blue)')
r('.hero .ring .track','stroke:var(--n-ice)')
r('.hero .ring-label span','color:var(--slate)')
r('.grad-stats div','background:var(--n-ice-2)')
r('.fl-hero','background:#fff;color:var(--ink)')
r('.fl-hero p','color:var(--slate)')

# registration (onboarding) — «Начнём путь вместе?»
r('.registration-hero h1','font-size:1.85rem;line-height:1.12;font-weight:800')
r('.registration-hero .eyebrow','font-weight:700')
r('.registration-close','background:var(--n-ice);border:0;color:var(--n-blue)')
r('.registration-input','border:1.5px solid #DCE5F5;background:#F7FAFF;border-radius:16px')
r('.registration-input:focus','border-color:var(--n-blue);background:#fff;box-shadow:0 0 0 4px rgba(47,91,234,.14)')
r('.registration-field>span','font-weight:700;color:var(--ink);font-size:.95rem')
r('.registration-consent','color:var(--slate);font-size:.92rem')
r('.registration-consent input','accent-color:var(--n-blue)')
r('.onb','background:var(--mist)')
r('.onb-foot','background:linear-gradient(180deg,rgba(243,247,255,0),var(--mist) 45%)')
r('.onb-q','font-weight:800;font-size:1.8rem')
r('.onb-steps i','height:6px;background:#DCE5F5')
r('.onb-steps i.on','background:var(--n-blue)')
r('.onb-foot .btn-primary::after','content:"→";font-weight:700;margin-left:2px')

# buttons
r('.btn','border-radius:999px;font-weight:700;font-size:1rem;border:1.5px solid transparent;transition:transform .12s ease,box-shadow .2s,filter .2s')
r('.btn-primary,.pros-actions .btn-primary','background:var(--n-blue);color:#fff;border-color:var(--n-blue);box-shadow:0 8px 20px rgba(47,91,234,.28)')
r('.btn-primary:hover','filter:brightness(1.06);transform:translateY(-1px)')
r('.btn-primary:active','transform:scale(.98)')
r('.btn-ghost','background:#fff;color:var(--n-blue);border-color:#D3DFF8;box-shadow:none')
r('.btn-ghost:hover','border-color:var(--n-blue);background:var(--n-ice-2)')
r('.btn-quiet','color:var(--n-blue);font-weight:700')
r('.btn[disabled],.btn:disabled','opacity:1;background:#E3EAF7;border-color:#E3EAF7;color:#7D88A3;box-shadow:none')
r('.btn[data-quick-done],.td-acts .btn-ghost:has(.ck)','color:var(--n-mint-ink);border-color:#BDEBDB;background:#fff')
r('.td-acts .btn','white-space:nowrap')

# chips etc
r('.chip','border:1.5px solid #DCE5F5;background:#fff;font-weight:600;border-radius:999px')
r('.chip:hover','border-color:var(--sky-2)')
r('.chip[aria-pressed="true"],.chip[aria-checked="true"]','background:var(--n-blue);color:#fff;border-color:var(--n-blue);box-shadow:0 6px 16px rgba(47,91,234,.25)')
r('.opt','border:1.5px solid #DCE5F5;border-radius:18px;background:#fff')
r('.opt[aria-checked="true"]','background:var(--n-blue);color:#fff;border-color:var(--n-blue);box-shadow:0 6px 16px rgba(47,91,234,.25)')
r('.scale-btn[aria-checked="true"],.pros-tab[aria-selected="true"]','background:var(--n-blue);color:#fff;border-color:var(--n-blue)')
r('.fl-opt','border:1.5px solid #DCE5F5;border-radius:14px')
r('.fl-opt[aria-pressed=true]','background:var(--n-blue);border-color:var(--n-blue);color:#fff')
r('.fl-seg','border:1.5px solid #DCE5F5;border-radius:16px')
r('.fl-seg button[aria-pressed=true]','background:var(--n-blue);color:#fff')
r('.role-sw','background:var(--n-ice);border-radius:999px')
r('.role-sw button[aria-pressed=true]','background:#fff;color:var(--n-blue);box-shadow:0 4px 12px rgba(47,91,234,.15)')
r('.tts-btn','border:0;background:var(--n-ice);color:var(--n-blue);font-size:.88rem')
r('.tts-btn[aria-pressed=true]','background:var(--n-mint);color:#05382A')
r('.tag','border-radius:99px;font-weight:700')

# progress
r('.bar,.fl-track,.hero-bar,.plan-bar,.pg-bar,.qb-bar','background:#E6EEFB;border-radius:99px')
r('.bar i,.hero-bar i,.plan-bar i,.pg-bar i,.qb-bar i','background:linear-gradient(90deg,#34CFA4,#2F5BEA);border-radius:99px')
r('.ring .track','stroke:#E6EEFB')
r('.ring .fill','stroke:var(--n-mint)')
r('.td-dots span,.hero-today span','background:#E6EEFB')
r('.td-dots span.on,.hero-today span.on','background:var(--n-mint)')
r('.hero-lv,.qb-lv','background:var(--n-ice);color:var(--n-blue);font-weight:700;font-size:.88rem;box-shadow:none')
r('.qb-xp','background:var(--n-mint-50);color:var(--n-mint-ink);font-size:.84rem;font-weight:700')
r('.qb-reward','background:var(--n-mint);color:#05382A')

# SOS / emergency
r('.td-sos,.fl-sos',f'background:var(--n-red);color:#fff;border:0;border-radius:22px;box-shadow:0 12px 26px rgba(217,43,73,.28)')
r('.fl-sos a','color:#fff;padding:14px 14px 14px 64px;position:relative;font-size:.96rem')
r('.fl-sos a::before',f'content:"";position:absolute;left:14px;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:13px;background:rgba(255,255,255,.2) {ic(I["phone"],"#fff")} no-repeat center/21px')
r('.fl-sos a b','display:block')
r('.fl-sos-i','color:#fff;border-left:1px solid rgba(255,255,255,.3)')
r('.fl-alert','background:#FFF0F2;border:0')
r('.help-hub .hh-sos','background:var(--n-red);color:#fff;border-radius:22px')
r('.help-hub .hh-sos :is(b,h3,p,span)','color:#fff')
r('.help-hub .hh-sos .td-acts .btn','background:#fff!important;color:#C21E3C!important;border-color:#fff!important;box-shadow:none')
r('.hh-row','border:0;border-radius:20px;box-shadow:var(--shadow-sm)')
r('.hh-row .hh-ic','background:var(--n-ice);border-radius:14px')

# help FAB
r('#a11yFab.help-fab','background:var(--n-red)!important;color:#fff!important;border:0!important;height:54px;border-radius:999px;box-shadow:0 10px 24px rgba(217,43,73,.32)!important')
r('#a11yFab.help-fab:hover','transform:translateY(-1px)')
r('#a11yFab.help-fab .fab-sub','font-size:.8rem;color:#FFE8EC')
raw('@media(max-width:899px){'+H+' #a11yFab.help-fab{bottom:calc(var(--tap) + 30px + env(safe-area-inset-bottom))}}')

# ---------- TODAY ----------
for M in range(1,11):
    for N in range(0,M+1):
        r(f'.qb-bar[aria-valuemax="{M}"][aria-valuenow="{N}"]',f'--p:{round(N*100/M,2)}')
r('.qb-star','color:#F2A900')
r('.td-num','background:var(--n-blue);color:#fff;font-size:.86rem;box-shadow:none')
r('.td-block .td-dir','font-weight:700')
r('.td-ex .hero-av','background:linear-gradient(180deg,#E3ECFF,#F5F8FF);border-radius:18px')

# ---------- ROUTE ----------
r('.pg-top .eyebrow','font-size:.98rem')
r('.pg-prog-t','font-size:.95rem;color:var(--slate)')
r('.pg-bar','height:10px')
r('.pg-path::before','left:21px;width:4px;background:linear-gradient(180deg,#34CFA4 0%,#2F5BEA 40%,#D6E2FA 70%)')
r('.pg-node','padding:6px 0 6px 4px;min-height:64px')
r('.pg-node>*','position:relative;z-index:1')
r('.pg-node:not(.is-cur)::before','content:"";position:absolute;z-index:0;top:4px;bottom:4px;left:50px;right:0;border-radius:20px;background:#fff;box-shadow:var(--shadow-sm)')
r('.pg-node:not(.is-cur) .pg-tx','padding:10px 0 10px 16px')
r('.pg-node .fl-chev','margin-right:14px;color:#8A97B6')
r('.pg-dot','width:36px;height:36px;border:3px solid #D6E2FA;background:#fff;color:var(--slate);box-shadow:0 0 0 5px var(--mist)')
r('.pg-node.is-next .pg-dot','border-color:#C5D5F6')
r('.pg-node.is-next .pg-dot:empty','background:#fff radial-gradient(circle,#9DB6EE 0 5px,transparent 5.5px)')
r('.pg-node.is-done::before','background:var(--n-mint-50)!important;box-shadow:none!important')
r('.pg-node.is-done .pg-dot',f'background:var(--n-mint) {ic(I["check"],"#fff",3)} no-repeat center/18px;border-color:var(--n-mint);color:transparent;font-size:0')
r('.pg-node.is-done b','opacity:1')
r('.pg-node.is-cur .pg-dot','width:40px;height:40px;margin-left:-2px;background:var(--n-blue);color:#fff;box-shadow:0 0 0 5px rgba(47,91,234,.18)')
r('.pg-here','background:var(--n-ice);color:var(--n-blue);font-size:.92rem;font-weight:700;padding:5px 12px')
r('.pg-lbl','font-size:1rem;font-weight:800;color:var(--ink);margin:14px 0 4px 54px')
r('.pg-tx b','font-size:1rem;font-weight:700')
r('.pg-path .fl-main','background:linear-gradient(135deg,#3A6CF2 0%,#2F5BEA 45%,#3B4FD0 100%);color:#fff;border:0;border-radius:24px;box-shadow:0 16px 36px rgba(47,91,234,.32);margin-left:50px;padding:20px')
r('.pg-path .fl-main :is(h2,b)','color:#fff')
r('.pg-path .fl-main>p,.pg-path .fl-main .fl-kv','color:#EEF3FF')
r('.pg-path .fl-main .fl-li-k','color:#CFE0FF')
r('.pg-path .fl-main .fl-kv','border-top-color:rgba(255,255,255,.22)')
r('.pg-path .fl-main .fl-kv>span','color:#CFE0FF!important')
r('.pg-path .fl-main .btn-primary','background:#fff;color:var(--n-blue);border-color:#fff;box-shadow:0 8px 18px rgba(10,30,120,.25)')
r('.pg-path .fl-main .btn-ghost','background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.55)')
r('.pg-path .fl-main .btn-ghost:hover','background:rgba(255,255,255,.2)')
r('.pg-path .fl-main .tts-btn','background:rgba(255,255,255,.16);color:#fff')
r('.pg-path .fl-main :is(.fl-inl,.fl-kbn,a:not(.btn))','color:#fff')
r('.pg-path .fl-main :focus-visible','outline-color:#fff')
raw('@media(max-width:420px){'+H+' .pg-path .fl-main{margin-left:0}}')
r('.fl-ask','border:1.5px dashed #B9CCF7;background:var(--n-ice-2);border-radius:22px;box-shadow:none')
r('.fl-badge','background:#E23B55')
r('.fl-main','border:0;border-top:0;border-radius:24px')
r('.fl-dir','border-left:0')
r('.fl-dir-h b','font-weight:800;font-size:1.12rem')
r('.fl-dot,.fl-num','border-width:2.5px')
r('.fl-tile,.fl-tool,.fl-art','border:0;border-radius:20px;box-shadow:var(--shadow-sm)')
r('.fl-tile','border-top:4px solid var(--c)')
r('.fl-link','border:1.5px solid #D3DFF8;border-radius:999px;color:var(--n-blue)')
r('.fl-back,.fl-inl,.fl-kbn,.fl-det>summary','color:var(--n-blue)')
r('.fl-next','background:var(--n-ice-2);border-radius:18px')
r('.fl-mi','background:var(--n-ice);color:var(--n-blue);border-radius:14px')
r('.fl-chip','background:var(--n-ice)')
r('.fl-st','border-radius:99px;font-size:.85rem')
r('.fl-unk','background:#EEF2FA;color:var(--slate);font-size:.82rem')
r('.fl-age','background:var(--n-ice-2);border-radius:16px')
r('.fl-appts','border-left:5px solid var(--n-mint)')
r('.dt-day','background:var(--n-ice);border-radius:16px')
r('.dt-day b','color:var(--n-blue)')
r('.pm-dot.pm-cur','box-shadow:0 0 0 4px rgba(47,91,234,.25)')
r('.fl-sticky','background:linear-gradient(to top,#fff 70%,rgba(255,255,255,0))')

# ---------- PRACTICE ----------
r('.hero-card','background:#fff;border-radius:26px;padding:16px')
r('.hero-card .hero-av','background:radial-gradient(circle at 50% 30%,#FFFFFF 0%,#E6EEFF 70%);border-radius:22px;overflow:hidden')
r('.hero-card h3','font-size:1.25rem;font-weight:800')
r('.lv-path::before','background:#E1E9F8;height:4px')
r('.lv-dot','border:2px solid #DCE5F5;color:var(--slate)')
r('.lv-path li.done .lv-dot','background:var(--n-mint);color:#05382A;border-color:var(--n-mint)')
r('.lv-path li.cur .lv-dot','background:var(--n-blue);color:#fff;box-shadow:0 0 0 5px rgba(47,91,234,.16)')
r('.lv-t','font-size:.82rem')
r('.hero-note','font-size:.95rem')
r('.ex-ic','background:var(--n-ice);border-radius:16px')
r('.ex b','font-weight:700;font-size:1.02rem')
r('.ex-play','background:var(--n-blue);color:#fff;box-shadow:0 6px 14px rgba(47,91,234,.3)')
r('.ex.is-done .ex-done,.doc.is-done .doc-box','background:var(--n-mint);border-color:var(--n-mint)')
r('.node.now .node-dot','background:var(--n-blue)')
r('details.day-repeat>summary','color:var(--ink)')
r('.counter','font-family:var(--text);font-weight:800;color:var(--n-blue);letter-spacing:-.02em')
r('.count-sub','font-size:.95rem;font-weight:600;color:var(--slate)')
r('.player-stage,.vidbox','background:linear-gradient(160deg,#EAF1FF 0%,#D7E4FF 60%,#E7FBF4 100%)')
r('.player-stage::after,.vidbox::after','background:radial-gradient(300px 200px at 50% 0%,rgba(255,255,255,.6),transparent 70%)')

# ---------- ME ----------
r('.cabinet-hero','grid-template-columns:76px minmax(0,1fr) auto;padding:20px;border-radius:26px')
r('.cabinet-avatar','background:linear-gradient(180deg,#E3ECFF,#F5F8FF);border-radius:50%;box-shadow:0 0 0 4px #fff,0 6px 16px rgba(47,91,234,.18)')
r('.cabinet-hero .eyebrow','font-size:.9rem;font-weight:600')
r('.cabinet-hero h2','font-size:1.4rem')
r('.cabinet-edit','background:var(--n-ice);color:var(--n-blue);border:0;border-radius:999px;font-weight:700;box-shadow:none')
r('.cabinet-edit:hover','background:#DCE7FF')
r('.cabinet-bell','color:var(--n-blue)')
r('.cabinet-badge','background:#E23B55;color:#fff;box-shadow:0 0 0 2px #fff')
r('.me-game','border-radius:26px')
r('.me-game .me-av','background:linear-gradient(180deg,#E3ECFF,#F5F8FF);border-radius:20px')
r('.me-stats','font-size:.92rem')
r('.me-ach li','border:0;background:var(--n-ice-2);font-size:.88rem;opacity:.8;border-radius:16px')
r('.me-ach li.on','background:var(--n-mint-50);color:var(--n-mint-ink);opacity:1')

# ---------- DOCS ----------
r('.doc','position:relative;padding-right:34px')
r('.doc::after',f'content:"";position:absolute;right:4px;top:50%;transform:translateY(-50%);width:18px;height:18px;background:{ic(I["chev"],"#8A97B6",2.2)} no-repeat center/contain')
r('.doc-box','background:var(--n-ice);border:0;border-radius:14px')
r('.doc b','font-weight:700')
r('.aftercare-card,.handbook-card,.video-guide-card,.handbook-category-card','border:0;box-shadow:var(--shadow-sm)')
r('.aftercare-card .ex-ic,.handbook-card .ex-ic','background:var(--n-ice)')
r('.handbook-inline-link','color:var(--n-blue)')
r('details.card>summary','font-weight:700')
r('.dcal-day.is-full','background:var(--n-mint)')

# ---------- sheet / toast ----------
r('.sheet','border-radius:30px 30px 0 0;box-shadow:0 -10px 40px rgba(15,27,61,.16)')
raw('@media(min-width:900px){'+H+' .sheet{border-radius:30px}}')
r('.sheet-grab','background:#DCE5F5;width:48px')
r('.sheet-head h2','font-weight:800')
r('.sheet-bg','background:rgba(15,27,61,.38)')
r('.toast','background:#0F1B3D;color:#fff;border-radius:20px;box-shadow:0 16px 40px rgba(15,27,61,.3)')

# =====================================================================
# REF3 — ближе к референсу: линейные иконки (маски), строки заданий,
# кольцо прогресса, медиа-карточка «Практики», плитки «Я» по data-kind.
# Иллюстрации и иконки берутся из img/ill и img/ic (webp предпочтительнее svg),
# если файла нет — встроенная замена.
# =====================================================================
import os, re as _re
import pathlib as _pl
ROOT=str(_pl.Path(__file__).resolve().parent.parent)+'/'
FB={'today':"<rect x='4' y='5' width='16' height='15' rx='3'/><path d='M4 10h16M9 3v4M15 3v4M9.5 15l2 2 3.5-3.5'/>",
 'route':I['route'],'practice':"<path d='M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11'/>",'me':I['user'],
 'health':"<path d='M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z'/><path d='M8 12.5h2.2l1.2-2 2 3.6 1.1-1.6H16'/>",
 'docs':I['doc'],'prosthesis':"<path d='M9.5 3h5v7.5l-.8 4.5h-3.4l-.8-4.5z'/><path d='M10.4 15v3.5H7.5V21h8v-6'/>",
 'support':"<path d='M4 5.5h16v10.5H10l-6 4z'/><path d='M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01'/>",
 'exercise':"<path d='M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11'/>",
 'diary':"<rect x='5' y='3' width='14' height='18' rx='2.5'/><path d='M9 8h6M9 12h6M9 16h3.5'/>",'calendar':I['cal'],
 'settings':"<circle cx='12' cy='12' r='3.2'/><path d='M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1'/>",
 'phone':I['phone'],'lock':I['lock'],'check':I['check'],'chevron':I['chev'],'play':"<path d='M8 5.5v13l10.5-6.5z'/>",
 'bell':"<path d='M18 9a6 6 0 0 0-12 0c0 6.5-3 8.5-3 8.5h18S18 15.5 18 9'/><path d='M13.7 21a2 2 0 0 1-3.4 0'/>",
 'edit':I['pen'],'lightbulb':I['bulb'],'accessibility':I['a11y'],'people':I['people'],
 'star':"<path d='M12 3.5l2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.3 9.9l6-.9z'/>",
 'home':"<path d='M4 11l8-7 8 7v9.5H4z'/><path d='M10 20.5v-6h4v6'/>",'clock':"<circle cx='12' cy='12' r='8.5'/><path d='M12 7.5V12l3 2'/>"}
def icon_uri(n):
    f=f'{ROOT}img/ic/{n}.svg'
    if os.path.exists(f) and os.path.getsize(f)>40:
        t=open(f).read(); t=_re.sub(r'<\?xml.*?\?>','',t); t=_re.sub(r'<!--.*?-->','',t,flags=_re.S)
        t=_re.sub(r'\s+',' ',t).strip().replace('currentColor','#000').replace('"',"'")
        if 'xmlns' not in t: t=t.replace('<svg',"<svg xmlns='http://www.w3.org/2000/svg'",1)
        return svg(t)
    return ic(FB[n],'#000')
def ill(name):
    for ext in ('webp','png','svg'):
        if os.path.exists(f'{ROOT}img/ill/{name}.{ext}'): return f'url("img/ill/{name}.{ext}")'
    return None
def u(sel,body): out.append(sel+'{'+body+'}')
def M(v): return f'-webkit-mask:{v} center/contain no-repeat;mask:{v} center/contain no-repeat;background-color:currentColor'
NAMES=list(FB)
raw(':root{'+';'.join(f'--i-{n}:{icon_uri(n)}' for n in NAMES)+'}')
for k in ['health','docs','prosthesis','support','exercise','diary','calendar','route','people','accessibility','lightbulb','me','settings','today','practice']:
    u(f'[data-kind="{k}"]',f'--ic:var(--i-{k})')
u('[data-kind="prosthesis-arm"]','--ic:var(--i-prosthesis)')

# --- вкладки и боковое меню: линейные иконки
u('.tab .i3d,.snav .i3d','display:none')
u('.tab[data-go]::before,.snav[data-go]::before','content:"";flex:none;width:26px;height:26px;'+M('var(--ic,var(--i-home))'))
u('.snav[data-go]::before','width:22px;height:22px')
for k,v in {'today':'today','route':'route','practice':'practice','me':'me','docs':'docs','help':'people'}.items():
    u(f'.tab[data-go="{k}"],.snav[data-go="{k}"]',f'--ic:var(--i-{v})')
u('html[data-scale="1.5"] .tab[data-go]::before,html[data-scale="1.75"] .tab[data-go]::before','width:32px;height:32px')
r('.tab','color:#6B7693;gap:4px')
r('.tab[aria-current="page"]','color:var(--n-blue)')
r('.tabdot','display:none')
r('.tabbar','padding-top:10px')

# --- шапка
r('.brand-name','text-transform:uppercase;letter-spacing:.03em;font-size:1.2rem;font-weight:800')
r('.topbar .brand-sub','display:none')
u('#ttsBtn .i3d,#hdrBell .i3d','display:none')
u('#ttsBtn::before,#hdrBell::before','content:"";width:22px;height:22px;'+M('var(--i-accessibility)'))
u('#hdrBell::before','--x:0;'+M('var(--i-bell)'))
u('#hdrBell','position:relative')
u('#hdrBell.has-notif::after','content:"";position:absolute;top:9px;right:10px;width:10px;height:10px;border-radius:50%;background:#E23B55;box-shadow:0 0 0 2px #fff')
r('#ttsBtn,#hdrBell','color:var(--ink)')
u('.topbar #hdrBell','margin-right:8px')

# --- регистрация: «Начнём путь вместе?» с порталом
P=ill('portal')
r('.registration-hero','padding:24px 22px 18px;background:#fff;margin-bottom:16px')
r('.registration-hero h1','font-size:2.05rem;line-height:1.08;padding-right:0;margin:8px 0 10px;color:var(--ink)')
r('.registration-hero .eyebrow','padding-right:0;color:var(--n-blue);-webkit-text-fill-color:var(--n-blue)')
u('.reg-art',f'height:210px;margin:14px -8px 0;border-radius:20px;background:{P or PORTAL} no-repeat center bottom/contain')
r('#onbNext','min-height:58px;font-size:1.08rem')
u('.onb-foot','flex-wrap:wrap;justify-content:center')
u('.onb-foot .fl-sos-pre:not([hidden])','position:static!important;transform:none!important;display:block;width:max-content;max-width:100%;margin:8px auto 0;padding:8px 12px;background:none!important;box-shadow:none!important;font-size:.95rem;font-weight:600;text-decoration:underline;text-underline-offset:3px')
r('.onb-foot .fl-sos-pre','color:#B3123A!important')
u('html[data-contrast="high"] .onb-foot .fl-sos-pre','color:#FFE100!important')

# --- экстренная помощь: одна красная карточка «Экстренная помощь · 112 / 103»
u('.td-sos','display:flex;align-items:center;gap:14px;text-decoration:none;padding:16px 18px;min-height:78px;margin:0 0 16px')
r('.td-sos','border-radius:24px;color:#fff')
u('.td-sos-ic','flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.22)')
u('.td-sos-ic::after','content:"";width:24px;height:24px;'+M('var(--i-phone)'))
u('.td-sos-tx','display:flex;flex-direction:column;line-height:1.2')
u('.td-sos-tx b','font-size:1.14rem;font-weight:800')
u('.td-sos-tx span','font-size:1.14rem;font-weight:700;margin-top:3px')
r('.fl-sos','border-radius:18px;margin:0 0 14px;box-shadow:0 8px 18px rgba(217,43,73,.22)')
r('.fl-sos a','padding:10px 12px 10px 58px;font-size:1rem;min-height:54px;display:flex;align-items:center;gap:6px;font-weight:700')
r('.fl-sos a b','display:block')
r('.fl-sos a','font-size:.98rem;min-width:0;padding-right:8px;flex-direction:column;align-items:flex-start;justify-content:center;gap:0;line-height:1.25')
r('.fl-sos-i','flex:none;min-width:48px')
r('.fl-sos a::before','width:34px;height:34px;left:12px;border-radius:50%')
r('.help-hub .hh-sos>b','font-size:1.1rem')

# --- помощь: компактная кнопка, контент прокручивается выше неё
r('#a11yFab.help-fab','height:48px;padding:0 18px')
r('#a11yFab.help-fab .fab-sub','display:none')
raw('@media(max-width:899px){'+H+' .screen{padding-bottom:150px}}')

# --- «Сегодня»: героическая карточка с кольцом и горами, строки заданий
MT=ill('mountains')
u('#scr-today .td-hero','position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:0 12px;padding:20px 18px 20px;margin:4px 0 16px;overflow:hidden')
r('#scr-today .td-hero','padding-bottom:112px')
r('#scr-today .td-hero',f'background:#fff {MT or MTN} no-repeat center bottom/100% auto')
u('.td-hero-tx','min-width:0;position:relative;z-index:1')
u('.td-hero h2','margin:0;font-size:1.8rem;line-height:1.1')
u('.td-date','font-size:1rem;color:var(--slate);margin-top:4px;font-weight:600')
u('.td-hi','margin:12px 0 0;font-weight:700;font-size:1rem')
u('.td-hero-note','grid-column:1;margin:4px 0 0;position:relative;z-index:1')
r('.td-hero-note','position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap')
u('#scr-today .td-ring','position:relative;grid-column:2;grid-row:1/3;width:116px;height:116px;margin:0;border-radius:50%;overflow:visible;display:block;'
  'background:conic-gradient(from -90deg,#34CFA4 0%,#2F5BEA calc(var(--p,0)*1%),#E6EEFB calc(var(--p,0)*1%) 100%)')
r('#scr-today .td-ring','box-shadow:0 10px 24px rgba(47,91,234,.18)')
u('#scr-today .td-ring i','display:none')
u('.td-ring-in','position:absolute;inset:11px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;text-align:center')
u('html[data-contrast="high"] .td-ring-in','background:#000')
u('.td-ring-in b','font-size:1.4rem;font-weight:800;white-space:nowrap')
u('.td-ring-in span','font-size:.86rem;color:var(--slate);font-weight:600')
u('.td-list','display:flex;flex-direction:column;gap:12px;margin:0 0 16px')
u('#scr-today .td-list .td-row','padding:0;margin:0;position:relative')
u('.td-row-main','display:flex;align-items:center;gap:14px;width:100%;min-height:78px;padding:14px 14px 14px 16px;background:none;border:0;font:inherit;color:inherit;text-align:left;cursor:pointer;text-decoration:none;border-radius:inherit')
u('.td-ic','flex:none;width:48px;height:48px;border-radius:15px;display:grid;place-items:center;border:2px solid currentColor')
r('.td-ic','border:0;background:var(--n-blue);color:#fff;box-shadow:0 6px 14px rgba(47,91,234,.28)')
u('.td-ic::after','content:"";width:24px;height:24px;'+M('var(--ic,var(--i-today))'))
u('.td-row.is-done .td-ic::after',M('var(--i-check)'))
r('.td-row.is-done .td-ic','background:var(--n-mint);color:#05382A;box-shadow:none')
r('.td-row.is-urgent .td-ic','background:#D92B49;box-shadow:0 6px 14px rgba(217,43,73,.3)')
r('.td-row.is-urgent','box-shadow:0 0 0 2px #F3B4C0,var(--shadow-sm)')
u('.td-row-tx','flex:1;min-width:0;display:flex;flex-direction:column;gap:3px')
u('.td-row-tx b','font-size:1.06rem;font-weight:800;line-height:1.25')
u('.td-row-s','font-size:.95rem;color:var(--slate);line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden')
u('html[data-simple="on"] .td-row-s','display:block;-webkit-line-clamp:unset')
u('.td-chev','flex:none;width:20px;height:20px;color:#7D88A3;'+M('var(--i-chevron)'))
u('#scr-today .td-row-sub','display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:0 14px 14px 78px;margin:-6px 0 0')
u('html:not([data-simple="on"]) #scr-today .td-row .tts-mini','display:none')
u('html:not([data-simple="on"]) #scr-today .td-row-sub:not(:has(> :not(.tts-mini)))','display:none')
u('.td-mini','display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 16px;border-radius:999px;font:inherit;font-size:.95rem;font-weight:700;cursor:pointer;border:2px solid currentColor;background:transparent;color:inherit')
r('.td-mini','background:#fff;color:var(--n-blue);border:1.5px solid #D3DFF8')
r('.td-mini-ok','color:var(--n-mint-ink);border-color:#BDEBDB')
u('.td-mini .ck','width:18px;height:18px')
# плитки (Сегодня — ярлыки, Я — разделы): квадрат с иконкой по data-kind
r('.td-link','border:0;border-radius:22px;box-shadow:var(--shadow-sm);background:#fff')
u('.td-link[data-kind]','position:relative;padding:66px 14px 14px;min-height:120px;justify-content:flex-start')
u('.td-link[data-kind]::before','content:"";position:absolute;left:14px;top:14px;width:42px;height:42px;border-radius:14px;border:2px solid currentColor;box-sizing:border-box')
r('.td-link[data-kind]::before','border:0;background:var(--n-ice)')
u('.td-link[data-kind]::after','content:"";position:absolute;left:25px;top:25px;width:20px;height:20px;'+M('var(--ic)'))
r('.td-link[data-kind]::after','background-color:var(--n-blue)')
r('.td-link b','font-size:1rem;font-weight:800;color:var(--ink)')
u('#scr-today .qb-links','grid-template-columns:repeat(3,minmax(0,1fr));gap:10px')
u('#scr-today .qb-links .td-link[data-kind]','min-height:112px;padding:62px 10px 12px')
u('#scr-today .qb-links .td-link b','font-size:.92rem')
raw('@media(max-width:340px){#scr-today .qb-links{grid-template-columns:1fr}}')

# --- «Маршрут»: шапка-иллюстрация, будущие шаги с мягким замком
RT=ill('route')
u('.pg-art','flex:0 0 100%;display:none')
if RT: r('.pg-art',f'display:block;height:150px;margin:0 0 6px;border-radius:24px;background:#EAF1FF {RT} no-repeat center/cover')
r('.pg-top h2','font-size:1.6rem!important')
u('.pg-node.is-next .fl-chev','font-size:0;flex:none;width:32px;height:32px;border-radius:50%;position:relative;display:grid;place-items:center')
r('.pg-node.is-next .fl-chev','background:var(--n-ice);color:#7D88A3')
u('.pg-node.is-next .fl-chev::after','content:"";width:16px;height:16px;'+M('var(--i-lock)'))
r('.pg-node.is-next:not(.is-cur)::before','background:#F7F9FE!important')
r('.pg-node.is-done .fl-chev','color:var(--n-mint-ink)')

# --- «Практика»: медиа-карточка
PR=ill('practice')
u('.px-media','padding:12px 12px 16px;margin:4px 0 14px')
u('.px-art','position:relative;height:210px;border-radius:20px;overflow:hidden;display:grid;place-items:center;border:2px solid currentColor')
r('.px-art',f'border:0;background:{PR + " center/cover no-repeat," if PR else ""}linear-gradient(160deg,#EAF1FF 0%,#D7E4FF 60%,#E7FBF4 100%)')
u('.px-chip','position:absolute;top:12px;right:12px;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-weight:700;font-size:.95rem;background:#fff;color:#0F1B3D')
u('.px-chip-ic','width:16px;height:16px;'+M('var(--i-clock)'))
u('.px-play','width:72px;height:72px;border-radius:50%;cursor:pointer;display:grid;place-items:center;border:2px solid currentColor;background:transparent;color:inherit')
r('.px-play','border:0;background:rgba(255,255,255,.96);color:var(--n-blue);box-shadow:0 12px 28px rgba(15,27,61,.22)')
u('.px-play::after','content:"";width:28px;height:28px;margin-left:4px;'+M('var(--i-play)'))
if PR:
    r('.px-art','height:auto;aspect-ratio:720/440;display:block;background-size:100% 100%!important')
    r('.px-play','position:absolute;left:49.3%;top:27.3%;transform:translate(-50%,-50%);width:25%;height:auto;aspect-ratio:1;background:transparent;box-shadow:none;border-radius:50%')
    r('.px-play::after','display:none')
    r('.px-play:hover','box-shadow:0 0 0 4px rgba(255,255,255,.7)')
u('.px-t','margin:14px 6px 6px;font-size:1.25rem;font-weight:800;line-height:1.25')
u('.px-ok','display:flex;align-items:center;gap:10px;margin:0 6px;font-size:.98rem;color:var(--slate)')
u('.px-ok-ic','flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;border:2px solid currentColor')
r('.px-ok-ic','border:0;background:var(--n-mint);color:#05382A')
u('.px-ok-ic::after','content:"";width:15px;height:15px;'+M('var(--i-check)'))
u('.px-wait','margin:0 6px')

# --- «Я»: профиль, прогресс, плитки
PF=ill('profile')
r('.cabinet-hero','grid-template-columns:72px minmax(0,1fr);padding:20px;border-radius:26px')
r('.cabinet-hero>.cabinet-actions','position:absolute;top:50%;right:16px;transform:translateY(-50%);display:flex;gap:8px;grid-column:auto')
r('.cabinet-hero>div:nth-child(2)','padding-right:104px')
r('.cabinet-hero .cabinet-bell','position:relative!important;top:auto;right:auto')
r('.cabinet-hero .eyebrow','display:none')
r('.cabinet-hero h2','font-size:1.45rem;margin:0 0 4px')
u('.cabinet-actions .cabinet-pen','min-width:44px!important;display:grid!important;width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;display:grid;place-items:center;position:relative')
r('.cabinet-actions .cabinet-pen','width:44px!important;padding:0!important;background:var(--n-blue)!important;color:#fff;box-shadow:0 6px 14px rgba(47,91,234,.3)')
u('.cabinet-pen-t','position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap')
u('.cabinet-pen::before','content:"";width:20px;height:20px;'+M('var(--i-edit)'))
u('.cabinet-avatar','border-radius:50%!important;width:72px;height:72px;display:grid;place-items:center;overflow:hidden')
u('.cabinet-ini','font-weight:800;font-size:1.6rem;letter-spacing:.02em')
r('.cabinet-avatar','background:linear-gradient(135deg,#5B8CFF,#3B4FD0)!important;color:#fff')
u('.me-prog','display:flex;align-items:center;gap:16px;padding:18px 20px')
u('.me-prog-h','display:block;font-size:1.15rem;font-weight:800;margin-bottom:4px')
u('.me-ring','flex:none;position:relative;width:88px;height:88px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#34CFA4 calc(var(--p,0)*1%),#E6EEFB 0)')
u('.me-ring::before','content:"";position:absolute;inset:9px;border-radius:50%;background:#fff')
u('html[data-contrast="high"] .me-ring::before','background:#000')
u('.me-ring b','position:relative;font-size:1.25rem;font-weight:800')
u('#scr-me .me-tiles,#scr-me .td-links','gap:12px')

# --- «Документы»: строки с бледно-голубыми квадратами-иконками
DC=ill('docs')
if DC: r('.docs-top',f'padding-top:150px;background:{DC} no-repeat center top/auto 140px')
u('.doc .doc-box','position:relative;display:grid;place-items:center')
u('.doc .doc-box .i3d','display:none')
u('.doc .doc-box::after','content:"";width:22px;height:22px;'+M('var(--i-docs)'))
u('.doc.is-done .doc-box::after',M('var(--i-check)'))
r('.doc .doc-box','width:44px;height:44px;border:0;border-radius:14px;background:var(--n-ice);color:var(--n-blue)')
r('.doc.is-done .doc-box','background:var(--n-mint);color:#05382A')
r('.doc','align-items:center')


# =====================================================================
# PREMIUM — цветные иконки владельца (img/icp, osnova_web_icons_premium)
# =====================================================================
PK={'today':'day_plan','route':'route','practice':'practice','me':'profile','health':'health','docs':'documents',
 'prosthesis':'prosthesis','prosthesis-arm':'prosthesis_arm','support':'support','exercise':'exercise','diary':'health','calendar':'calendar','settings':'settings',
 'people':'community','accessibility':'accessibility','lightbulb':'knowledge','help':'community'}
def PI(n): return f'url("img/icp/{n}.svg")'
for k,v in PK.items():
    u(f'[data-kind="{k}"]',f'--pi:{PI(v)}')
for k,v in {'today':'day_plan','route':'route','practice':'practice','me':'profile','docs':'documents','help':'community'}.items():
    u(f'.tab[data-go="{k}"],.snav[data-go="{k}"]',f'--pi:{PI(v)}')
NOM='-webkit-mask:none;mask:none;background:var(--pi) no-repeat center/contain;background-color:transparent'
# вкладки
u(H+' .tab[data-go]::before,'+H+' .snav[data-go]::before',NOM+';width:30px;height:30px;filter:grayscale(1) opacity(.55);transition:filter .2s')
u(H+' .tab[data-go][aria-current="page"]::before,'+H+' .snav[data-go][aria-current="page"]::before','filter:none')
u(H+' .snav[data-go]::before','width:24px;height:24px')
# шапка
u(H+' #hdrBell::before',f'-webkit-mask:none;mask:none;background:{PI("notifications")} no-repeat center/contain;width:26px;height:26px')
u(H+' #ttsBtn::before',f'-webkit-mask:none;mask:none;background:{PI("accessibility")} no-repeat center/contain;width:26px;height:26px')
# строки заданий «Сегодня»
u(H+' .td-ic','background:#EAF1FF!important;box-shadow:none!important;width:52px;height:52px;border-radius:16px')
u(H+' .td-ic::after',NOM+';width:36px;height:36px')
u(H+' .td-row.is-urgent .td-ic','background:#FDE8EC!important')
u(H+' .td-row.is-urgent .td-ic::after',f'background-image:{PI("emergency")}')
u(H+' .td-row.is-done .td-ic','background:var(--n-mint)!important')
u(H+' .td-row.is-done .td-ic::after','background:none;background-color:#05382A;width:24px;height:24px;-webkit-mask:var(--i-check) center/contain no-repeat;mask:var(--i-check) center/contain no-repeat')
# плитки «Я» и ссылки
u(H+' .td-link[data-kind]::before','width:52px;height:52px;border-radius:16px;background:#EAF1FF')
u(H+' .td-link[data-kind]::after',NOM+';left:20px;top:20px;width:36px;height:36px')
u(H+' .td-link[data-kind]','padding-top:78px')
# документы
u(H+' .doc .doc-box::after',f'-webkit-mask:none;mask:none;background:{PI("documents")} no-repeat center/contain;width:32px;height:32px')
u(H+' .doc.is-done .doc-box::after','background:none;background-color:#05382A;width:22px;height:22px;-webkit-mask:var(--i-check) center/contain no-repeat;mask:var(--i-check) center/contain no-repeat')
# экстренная помощь
u(H+' .td-sos-ic','background:#fff!important')
u(H+' .td-sos-ic::after',f'-webkit-mask:none;mask:none;background:{PI("emergency")} no-repeat center/contain;width:34px;height:34px')

u(H+' .fl-sos a::before',f'background:#fff {PI("emergency")} no-repeat center/26px!important')
# ---------- ICP2: дорисованные в стиле набора иконки (img/icp: prosthesis, check, lock, clock, edit, star, play…) ----------
def BG(n,size='contain'): return f'-webkit-mask:none;mask:none;background:{PI(n)} no-repeat center/{size};background-color:transparent'
# «Сделано» в строках «Сегодня» и в документах — премиальная галочка на светло-мятном
u(H+' .td-row.is-done .td-ic','background:#E6FAF3!important')
u(H+' .td-row.is-done .td-ic::after',BG('check')+';width:34px;height:34px')
u(H+' .doc.is-done .doc-box','background:#E6FAF3')
u(H+' .doc.is-done .doc-box::after',BG('check')+';width:30px;height:30px')
# «Практика»: время, «выполнено», кнопки «играть» в списке
u(H+' .px-chip-ic',BG('clock')+';width:20px;height:20px')
u(H+' .px-ok-ic','background:none!important;width:28px;height:28px')
u(H+' .px-ok-ic::after',BG('check')+';width:28px;height:28px')
u(H+' .ex-play','background:transparent!important;border:0!important;box-shadow:none!important;padding:0')
u(H+' .ex-play .i3d','width:46px;height:46px;filter:drop-shadow(0 6px 10px rgba(47,91,234,.25))')
u(H+' .ex-ic.ic-dark,'+H+' .video-guide-thumb.ic-dark','background:var(--n-ice)!important;box-shadow:none!important')
# «Маршрут»: будущий шаг — замок, пройденный — галочка, «Вы здесь» — звезда
u(H+' .pg-node.is-next .fl-chev::after',BG('lock')+';width:20px;height:20px')
u(H+' .pg-node.is-done .pg-dot',f'background:#fff {PI("check")} no-repeat center/30px;border-color:#BDEBDB')
u(H+' .pg-node.is-cur .pg-dot',f'font-size:0;color:transparent;background:var(--n-blue) {PI("star")} no-repeat center/24px')
# «Я»: кнопка «изменить» — белая с премиальным карандашом
u(H+' .cabinet-actions .cabinet-pen','background:#fff!important;box-shadow:0 4px 14px rgba(47,91,234,.18)!important')
u(H+' .cabinet-pen::before',BG('edit')+';width:24px;height:24px')
# «Прочитать вслух» на синей карточке — белая подложка под динамиком
u(H+' .pg-path .fl-main .tts-btn .tts-i,'+H+' .pg-node.is-cur .tts-btn .tts-i','background:#fff;border-radius:50%;padding:2px;box-sizing:border-box;width:22px;height:22px')
# «Помощь»: строки с цветными иконками
u(H+' .hh-row .hh-ic','width:46px;height:46px;background:#EAF1FF')
u(H+' .hh-row .hh-ic img','width:32px;height:32px')

u('.reg-err','color:#B3123A;font-size:.95rem;font-weight:600;margin:-6px 0 12px;line-height:1.35')
u('html[data-contrast="high"] .reg-err','color:#FFE100')
u('@media(max-width:899px){'+H+' .reg-art','height:150px!important}')

# выбранный вариант ответа: весь текст внутри — белый, подпись чуть мягче (раньше серый сливался с синим)
SELS=['.chip[aria-pressed="true"]','.opt[aria-checked="true"]','[role="radio"][aria-checked="true"]','.sel','.fl-opt[aria-pressed="true"]','.fl-opt.on','.fl-seg button[aria-pressed="true"]']
u(','.join(H+' '+x+' *' for x in SELS),'color:inherit!important;-webkit-text-fill-color:currentColor')
u(','.join(H+' '+x for x in SELS),'color:#fff!important')
u(','.join(H+' '+x+' .small,'+H+' '+x+' .muted,'+H+' '+x+' span' for x in SELS),'color:rgba(255,255,255,.88)!important;opacity:1')

# ---------- мобильная доводка ----------
MQ='@media(max-width:899px){'
# шапка непрозрачная — текст не просвечивает при прокрутке
u(H+' .topbar','background:#F3F7FF!important;backdrop-filter:none;-webkit-backdrop-filter:none')
# «Помощь» на телефоне — круглая кнопка, не закрывает карточки
raw(MQ+H+' #a11yFab.help-fab{width:58px!important;height:58px!important;padding:0!important;border-radius:50%!important;justify-content:center;right:14px!important}'
    +H+' #a11yFab.help-fab>span:last-child{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'
    +H+' #a11yFab.help-fab>span:first-child{font-size:1.5rem!important;margin:0}}')
# анкета: многострочные варианты — скруглённые карточки, а не «овалы»
u(H+' #onbBody .chips .chip','border-radius:20px!important;min-height:56px;padding:14px 18px')
u(H+' #onbBody .chips .chip b','font-size:1.02rem')
# «Сегодня»: три ссылки внизу — аккуратные строки вместо тесных плиток
u(H+' #scr-today .qb-links','display:flex!important;flex-direction:column;gap:10px')
u(H+' #scr-today .qb-links .td-link[data-kind]','display:flex;flex-direction:column;justify-content:center;min-height:76px;padding:12px 44px 12px 84px!important;text-align:left')
u(H+' #scr-today .qb-links .td-link[data-kind]::before','top:50%;transform:translateY(-50%);left:16px')
u(H+' #scr-today .qb-links .td-link[data-kind]::after','top:50%;transform:translateY(-50%);left:24px')
u(H+' #scr-today .qb-links .td-link','position:relative')
u(H+' #scr-today .qb-links .td-link b','font-size:1.04rem')
# «Я»: плитки всегда в две колонки
u(H+' #scr-me .me-tiles','display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important')
u(H+' #scr-me .me-tiles .td-link','min-width:0')
u(H+' #scr-me .me-tiles .td-link b','font-size:1rem;overflow-wrap:break-word;hyphens:manual')
# маршрут: текущая карточка без лишнего сдвига вправо
raw(MQ+H+' .pg-node.is-cur{margin-right:0}}')

# ---------- ровные отступы между блоками ----------
u(H+' #scr-me .me-prog','margin:14px 0!important')
u(H+' #scr-me .me-tiles','margin:0 0 14px!important')
u(H+' .cabinet-actions','display:flex!important;flex-direction:row!important;align-items:center;gap:8px;align-self:start')
raw('@media(min-width:900px){'+H+' #scr-today .td-hero{min-height:240px;background-size:100% 150px!important;background-position:center bottom!important;padding-bottom:150px!important}}')

raw('@media(max-width:899px){'+H+' .cabinet-hero .cabinet-bell{display:none!important}}')  # на телефоне колокольчик уже есть в шапке

# ---------- «Обсудить с куратором» в «Практике» ----------
u('.px-cur','margin-top:14px;padding-top:14px;border-top:1px solid var(--line)')
u('.px-cur .btn','display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px;font-weight:700')
u('.px-cur p','margin:8px 2px 0;font-size:.92rem;line-height:1.4')
u('.px-cur-ic',f'flex:none;width:28px;height:28px;background:{PI("support")} no-repeat center/contain')
u('.ex-cur','display:flex!important;align-items:center;justify-content:center;gap:10px')
# ---------- текущий шаг маршрута (синяя карточка): весь текст светлый ----------
CUR=':is(.pg-node.is-cur,.pg-path)>'
u(H+f' {CUR} .fl-main','color:#fff!important')
u(H+f' {CUR} .fl-main :is(p,span,b,strong,em,small,div,a,li,h2,h3,label):not(.btn):not(.btn *)','color:#fff!important;-webkit-text-fill-color:#fff')
u(H+f' {CUR} .fl-main .fl-w,'+H+f' {CUR} .fl-main .fl-st,'+H+f' {CUR} .fl-main [class*="fl-w"]','color:#FFE7A3!important;-webkit-text-fill-color:#FFE7A3;font-weight:700')
u(H+f' {CUR} .fl-main a','text-decoration-color:rgba(255,255,255,.7)')

# ---------- экстренная помощь — только в кнопке «Помощь» в углу (решение владельца 09.12) ----------
u('#scr-today .td-sos,#scr-route .fl-sos,.screen .td-sos,.screen .fl-sos','display:none!important')
# белые кнопки в синей карточке: текст своего цвета, не белый
u(H+f' {CUR} .fl-main .btn,'+H+f' {CUR} .fl-main .btn *','-webkit-text-fill-color:currentColor')


# =====================================================================
# «Практика»: список дня + пошаговый тренер (вариант владельца 10.12)
# Раскладка — u() (для всех схем), цвета обычной темы — r(), контрастная — отдельно
# =====================================================================
HC='html[data-contrast="high"]'
NOMO='html[data-motion="off"]'
u('.px-head','margin:6px 0 14px')
u('.px-sub','margin:4px 0 0;font-size:1.02rem;font-weight:600;color:var(--slate)')
u('.px-prog','display:flex;align-items:center;gap:14px;padding:16px 18px')
u('.px-prog-n','display:block;font-size:1.35rem;font-weight:800;line-height:1.2;margin:4px 0 6px')
u('.px-prog-who','display:flex;align-items:center;gap:8px;font-size:.9rem;color:var(--slate);line-height:1.3')
u('.px-prog-who .px-ok-ic','width:22px;height:22px')
u('.px-prog-who .px-ok-ic::after','width:13px;height:13px')
u('.px-ring','position:relative;flex:none;width:76px;height:76px')
u('.px-ring svg','width:100%;height:100%;transform:rotate(-90deg);display:block')
u('.px-ring circle','fill:none')
u('.px-ring-tr','stroke:var(--line)')
u('.px-ring-fi','stroke:var(--ok);stroke-linecap:round;transition:stroke-dashoffset .8s ease')
u('.px-ring b','position:absolute;inset:0;display:grid;place-items:center;font-size:1rem;font-weight:800')
r('.px-ring-tr','stroke:var(--n-mint-50)')
r('.px-ring-fi','stroke:var(--n-mint)')
r('.px-ring b','color:var(--n-mint-ink)')
u('.card.px-list','padding:8px')
u('.px-rows','list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px')
u('.px-row','display:flex;align-items:center;gap:12px;width:100%;min-height:var(--tap);padding:12px 12px;border-radius:18px;border:2px solid transparent;background:transparent;font:inherit;color:inherit;text-align:left;cursor:pointer')
u('.px-row:hover','background:var(--mist)')
u('.px-row.is-cur','border-color:var(--blue)')
r('.px-row.is-cur','border-color:var(--n-blue);background:#F5F8FF;box-shadow:0 6px 18px rgba(47,91,234,.12)')
r('.px-row:hover','background:var(--n-ice-2)')
u('.px-st','flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:.95rem;border:2px solid var(--line);color:var(--slate)')
u('.px-st img','width:40px;height:40px;display:block')
u('.px-row.is-done .px-st,.px-row.is-cur .px-st','border:0')
r('.px-st','border-color:#D3DFF8;background:#fff;color:#7D88A3')
u('.px-tx','flex:1;min-width:0;display:flex;flex-direction:column;gap:2px')
u('.px-tx b','font-size:1.02rem;font-weight:800;line-height:1.25')
u('.px-tx span','font-size:.9rem;color:var(--slate);line-height:1.3')
u('.px-row.is-done .px-tx b','color:var(--slate)')
r('.px-row.is-done .px-tx b','color:#4A5675')
u('.px-chev','flex:none;width:20px;height:20px;color:#7D88A3;'+M('var(--i-chevron)'))
u('.px-start','margin-top:14px;min-height:60px;font-size:1.08rem;font-weight:800;gap:10px')
u('.px-start .ck','width:24px;height:24px')
u('.px-curbtn','display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px;min-height:54px;font-weight:700')
u('.px-note','margin:16px 4px 14px')
u('.px-repeat','margin-top:14px')
# компактный персонаж под списком
u('.hero-card.hero-compact','grid-template-columns:84px 1fr;gap:12px;padding:14px 16px;margin-top:16px')
u('.hero-compact .hero-av','width:84px')
u('.hero-compact h3','font-size:1.05rem;margin:6px 0 2px')
u('.hero-compact .hero-bar','height:8px;margin:8px 0 4px')
# --- тренер: шторка почти во весь экран
raw('@media(max-width:899px){.sheet:has(.tr){max-height:none;height:96dvh}}')
raw('@media(min-width:900px){.sheet:has(.tr){height:auto;max-height:92dvh;width:min(560px,92vw)}}')
u('.tr','display:flex;flex-direction:column;min-height:100%')
u('.tr-top','display:flex;align-items:flex-start;gap:12px;margin-bottom:12px')
u('.tr-top .eyebrow','font-size:.9rem')
u('.tr-x','flex:none')
u('.tr-seg','list-style:none;margin:10px 0 0;padding:0;display:flex;gap:5px')
u('.tr-seg li','flex:1;height:8px;border-radius:99px;background:var(--line)')
u('.tr-seg li.done','background:var(--ok)')
u('.tr-seg li.cur','background:var(--blue)')
r('.tr-seg li','background:#DCE5F5')
r('.tr-seg li.done','background:var(--n-mint)')
r('.tr-seg li.cur','background:var(--n-blue)')
u('.tr-fig','position:relative;margin:0 0 14px;border-radius:24px;overflow:hidden;background:var(--mist);aspect-ratio:720/440')
u('.tr-fig img','width:100%;height:100%;object-fit:cover;display:block')
u('.tr-fig.is-ill','aspect-ratio:720/260')  # общая иллюстрация: без нарисованной кнопки «play», чтобы не путать с видео
u('.tr-fig.is-ill img','object-position:50% 92%')
r('.tr-fig','background:linear-gradient(160deg,#EAF1FF 0%,#D7E4FF 60%,#E7FBF4 100%)')
u('.tr-vid','position:absolute;right:12px;bottom:12px;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;min-height:44px;border-radius:999px;background:#fff;color:#0F1B3D;font-weight:700;text-decoration:none;box-shadow:0 6px 16px rgba(15,27,61,.18)')
u('.tr-t','font-size:1.6rem;font-weight:800;line-height:1.2;margin:0 0 6px')
u('.tr-d','margin:0 0 10px;font-size:1.05rem;color:var(--slate)')
u('.tr-tools','display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px')
u('.tr-tools:empty','display:none')
u('.tr-box','text-align:center;padding:18px 14px;border-radius:24px;border:1.5px solid var(--line);margin:0 0 14px')
r('.tr-box','border:0;background:var(--n-ice-2)')
u('.tr-count','font-family:var(--data);font-weight:300;font-size:4rem;line-height:1.05;font-variant-numeric:tabular-nums;color:var(--ink)')
u('.tr-count small','font-size:.5em;color:var(--slate)')
r('.tr-count','color:#0F1B3D')
u('.tr-sub','margin:4px 0 12px;font-size:.95rem;color:var(--slate)')
u('.tr-ctl','display:flex;justify-content:center;gap:16px')
u('.tr-run','min-width:170px;gap:8px;font-weight:700')
u('.tr-pm','width:72px;height:72px;min-height:var(--tap);border-radius:50%;font:inherit;font-size:2rem;font-weight:700;line-height:1;cursor:pointer;border:2px solid var(--line);background:var(--surface);color:var(--ink)')
u('.tr-plus','width:96px;height:72px;border-radius:999px')
r('.tr-pm','border-color:#D3DFF8;background:#fff;color:var(--n-blue)')
r('.tr-plus','border:0;background:var(--n-blue);color:#fff;box-shadow:0 8px 20px rgba(47,91,234,.28)')
u('.tr-acts','display:flex;flex-direction:column;gap:10px;margin-bottom:14px')
u('.tr-acts .btn','margin:0;gap:8px')
u('.tr-done','white-space:normal;text-align:center;padding:8px 20px;min-height:60px;font-size:1.08rem;font-weight:800')
u('.tr-done .ck','width:24px;height:24px')
u('.tr-done.tr-ready','outline:4px solid var(--ok);outline-offset:3px')
r('.tr-done.tr-ready','outline-color:var(--n-mint);animation:trPulse 1.4s ease-in-out 3')
raw('@keyframes trPulse{0%,100%{box-shadow:0 8px 20px rgba(47,91,234,.28)}50%{box-shadow:0 0 0 10px rgba(52,207,164,.28)}}')
u('.tr-pain','font-weight:700')
r('.tr-pain','color:#B4233F;border-color:#F3C6CF')
u('.tr-painbox','padding:14px;border-radius:18px;border:2px solid var(--alert)')
r('.tr-painbox','border:0;background:#FDECEF')
u('.tr-painbox b','display:block;font-size:1rem')
u('.tr-painbox p','margin:6px 0 10px')
u('.tr-painacts','display:flex;gap:8px;flex-wrap:wrap')
u('.tr-painacts .btn','flex:1 1 140px')
u('.tr-more','border-top:1px solid var(--line);padding:4px 0')
u('.tr-more summary','cursor:pointer;font-weight:800;font-size:1.02rem;min-height:var(--tap);display:flex;align-items:center')
u('.tr-how','margin:0 0 10px;padding-left:1.4em;display:flex;flex-direction:column;gap:8px')
u('.tr-how li','line-height:1.45')
u('.tr-more p','margin:0 0 10px;line-height:1.5')
u('.tr-link','display:flex;align-items:center;justify-content:center;gap:8px;margin:8px auto 0;min-height:var(--tap);padding:6px 12px;border:0;background:none;font:inherit;font-weight:700;color:var(--blue);cursor:pointer;text-decoration:underline;text-underline-offset:3px')
r('.tr-link','color:var(--n-blue)')
u('.tr-link .px-cur-ic','width:24px;height:24px')
u('.tr-end','text-align:left')
u('.tr-end-ic','width:112px;height:112px;margin:28px auto 14px;border-radius:50%;display:grid;place-items:center;font-size:2.4rem;font-weight:800')
u('.tr-end-ic img','width:112px;height:112px')
u('.tr-end-ic.part','border:3px solid var(--blue);color:var(--blue)')
r('.tr-end-ic.part','border:0;background:var(--n-ice);color:var(--n-blue)')
u('.tr-end .tr-acts','margin-top:12px')
# простой режим и крупный текст
u('html[data-simple="on"] .tr-t','font-size:1.8rem')
u('html[data-simple="on"] .px-row','padding:16px 12px')
raw('@media(max-width:380px){.tr-count{font-size:3.4rem}.tr-t{font-size:1.4rem}.px-prog-n{font-size:1.2rem}}')
u('html[data-scale="1.5"] .px-ring,html[data-scale="1.75"] .px-ring','width:64px;height:64px')
u('html[data-scale="1.5"] .tr-count,html[data-scale="1.75"] .tr-count','font-size:3rem')
# контрастная схема
u(HC+' .px-row.is-cur,'+HC+' .tr-seg li.cur','border-color:#FFE100;background:transparent')
u(HC+' .tr-seg li.cur','background:#FFE100')
u(HC+' .tr-seg li.done','background:#7CFFB2')
u(HC+' .tr-seg li','background:#3A3A3A')
u(HC+' .px-ring-fi','stroke:#FFE100')
u(HC+' .px-ring-tr','stroke:#3A3A3A')
u(HC+' .tr-plus','background:#000;color:#FFE100;border-color:#FFE100')
u(HC+' .tr-done.tr-ready','outline-color:#7CFFB2')
u(HC+' .tr-painbox','border-color:#ff8a80')
u(HC+' .tr-link,'+HC+' .tr-pain','color:#FFE100')
# без анимации
u(NOMO+' .tr-done.tr-ready,'+NOMO+' .px-ring-fi','animation:none!important;transition:none!important')
raw('@media (prefers-reduced-motion:reduce){.tr-done.tr-ready{animation:none!important}.px-ring-fi{transition:none}}')

# связь с куратором в шапке
u('#hdrCur::before','content:"";width:22px;height:22px;'+M('var(--i-bell)'))
u(H+' #hdrCur::before',f'-webkit-mask:none;mask:none;background:{PI("chat")} no-repeat center/contain;width:26px;height:26px')
u('html[data-contrast="high"] #hdrCur::before','-webkit-mask:none;mask:none;background:url("img/icp/chat.svg") no-repeat center/contain;width:26px;height:26px')

# «Почему такие шаги» на маршруте
u('.fl-basis','padding:14px 16px;margin:0 0 12px')
u('.fl-basis>summary','text-align:left;list-style:none;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding-right:28px;position:relative')
u('.fl-basis>summary::-webkit-details-marker','display:none')
u('.fl-basis>summary::after','content:"›";position:absolute;right:4px;top:50%;transform:translateY(-50%) rotate(90deg);font-size:1.4rem;color:var(--muted,#64748b)')
u('.fl-basis[open]>summary::after','transform:translateY(-50%) rotate(-90deg)')
u('.fl-basis>summary .small','font-weight:400')
u('.fl-basis-l','list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px')
u('.fl-basis-l li','padding:10px 12px;border-radius:14px;background:rgba(37,99,235,.06);line-height:1.35')
u('.fl-basis-l li span','display:block;font-size:.9rem;color:var(--muted,#475569);margin-top:2px')


# =====================================================================
# АНКЕТА В ФОРМАТЕ ЧАТА (#onb): сообщения «Основы» слева, ответы человека справа
# =====================================================================
u('.onb-foot[hidden]','display:none!important')
u('.onb-top','max-width:660px;width:100%;margin:0 auto;padding-bottom:10px')
u('.oc-prog','display:flex;flex-direction:column;gap:6px;min-width:0')
u('.oc-prog-t','font-size:.8rem;font-weight:700;color:var(--slate);letter-spacing:.01em')
u('.oc-prog-bar','display:block;height:4px;border-radius:99px;background:var(--line);overflow:hidden')
u('#onbSteps .oc-prog-bar i','display:block;flex:none;height:100%;border-radius:inherit;background:var(--n-blue,var(--blue))!important;transition:width .4s var(--ease)')
u('html[data-contrast="high"] #onbSteps .oc-prog-bar i','background:#FFE100!important')
u('html[data-contrast="high"] .oc-prog-bar','background:#3A3A3A')
u('html[data-contrast="high"] .oc-prog-t','color:#fff')
u('#onbBody','padding-top:6px;padding-bottom:calc(28px + env(safe-area-inset-bottom));overflow-x:hidden;scroll-padding-top:8px')
u('.oc-log','display:flex;flex-direction:column;gap:14px')
u('.oc-pair','display:flex;flex-direction:column;gap:8px')
u('.oc-pair[hidden],.oc-ctrl[hidden]','display:none!important')
u('.oc-row','display:flex;align-items:flex-end;gap:8px;min-width:0')
u('.oc-col','display:flex;flex-direction:column;gap:6px;min-width:0;max-width:min(88%,520px)')
u('.oc-ai .oc-col','align-items:flex-start')
u('.oc-me','justify-content:flex-end')
u('.oc-me .oc-col','align-items:flex-end;max-width:min(84%,460px)')
u('.oc-name','font-size:.74rem;font-weight:700;color:var(--slate);margin:0 0 -2px 4px')
# аватар — знак логотипа в белом круге
u('.oc-ava','flex:none;width:34px;height:34px;border-radius:50%;background:#fff;border:1px solid var(--line);display:grid;place-items:center;box-shadow:0 2px 8px rgba(47,91,234,.12);align-self:flex-start;margin-top:2px')
u('.oc-ava i','display:block;width:22px;height:22px;background:url("img/logo/osnova.webp") no-repeat 0 50%/auto 22px')
u('html[data-contrast="high"] .oc-ava','background:#000;border-color:#FFE100;box-shadow:none')
u('html[data-contrast="high"] .oc-ava i','background-image:url("img/logo/osnova-white.webp")')
# пузырьки
u('.oc-b','padding:12px 16px;border-radius:20px;font-size:1rem;line-height:1.45;overflow-wrap:break-word;min-width:0')
u('.oc-ai .oc-b','background:var(--surface,#fff);border:1px solid var(--line);color:var(--ink);border-top-left-radius:6px')
r('.oc-ai .oc-b','box-shadow:0 1px 2px rgba(13,19,50,.04),0 6px 16px rgba(47,91,234,.07)')
u('.oc-me .oc-b','background:var(--n-blue,var(--blue));color:#fff;border-bottom-right-radius:6px;font-weight:600')
r('.oc-me .oc-b','box-shadow:0 6px 16px rgba(47,91,234,.22)')
u('html[data-contrast="high"] .oc-me .oc-b','background:#000;color:#FFE100;border:2px solid #FFE100')
u('html[data-contrast="high"] .oc-ai .oc-b','background:#000;color:#fff;border:2px solid #fff')
u('.oc-q','margin:0;font-weight:700;font-size:1.06rem;line-height:1.35;color:inherit')
u('.oc-h','margin:6px 0 0;font-size:.92rem;line-height:1.45;color:var(--slate)')
u('html[data-contrast="high"] .oc-h','color:#fff')
u('.oc-skip','font-weight:500;opacity:.85')
u('.oc-edit','display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 10px;margin:-2px -4px 0 0;border:0;background:none;color:var(--n-blue,var(--blue));font:inherit;font-size:.86rem;font-weight:700;cursor:pointer;border-radius:12px')
u('.oc-edit::before','content:"";width:16px;height:16px;background:url("img/icp/edit.svg") no-repeat center/contain')
u('.oc-edit:hover','background:var(--blue-50)')
u('html[data-targets="large"] .oc-edit','min-height:var(--tap);font-size:1rem')
u('html[data-contrast="high"] .oc-edit','color:#FFE100;text-decoration:underline')
u('html[data-contrast="high"] .oc-edit::before','display:none')
# «печатает…»
u('.oc-dots','display:inline-flex;gap:5px;align-items:center;height:20px')
u('.oc-dots i','width:7px;height:7px;border-radius:50%;background:var(--slate);opacity:.35;animation:ocDot 1s infinite ease-in-out')
u('.oc-dots i:nth-child(2)','animation-delay:.15s')
u('.oc-dots i:nth-child(3)','animation-delay:.3s')
raw('@keyframes ocDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:.9;transform:translateY(-3px)}}')
raw('@media (prefers-reduced-motion:reduce){.oc-dots i{animation:none}}')
u('html[data-motion="off"] .oc-dots i','animation:none')
u('html[data-contrast="high"] .oc-dots i','background:#fff')
# появление нового сообщения
raw('@keyframes ocIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}')
u('.oc-now:not([hidden]),.oc-ctrl:not([hidden]) .oc-in','animation:ocIn .28s var(--ease) both')
u('html[data-motion="off"] .oc-now,html[data-motion="off"] .oc-ctrl .oc-in','animation:none!important')
raw('@media (prefers-reduced-motion:reduce){.oc-now,.oc-ctrl .oc-in{animation:none!important}}')
# поле ответа под вопросом
u('.oc-ctrl','margin-top:12px')
u('.oc-card','padding:16px;border-radius:24px;background:var(--surface,#fff);border:1px solid var(--line)')
r('.oc-card','box-shadow:0 2px 6px rgba(13,19,50,.04),0 14px 32px rgba(47,91,234,.08)')
u('html[data-contrast="high"] .oc-card','border:2px solid #FFE100;background:#000')
u('.oc-card .card','box-shadow:none;border:1px solid var(--line);background:var(--mist)')
u('.oc-card .bodywrap','box-shadow:none;border:0;margin:-6px -10px 0;padding:4px')
u('.oc-ans-level .chips','gap:8px')
u('.oc-ans .chips','gap:10px')
u('.oc-ans-pros .pros-form','margin-bottom:12px')
u('.oc-send-row','display:flex;justify-content:flex-end;margin-top:14px')
u('.oc-send','min-width:min(220px,100%);min-height:var(--tap)')
u('.oc-send.btn-primary::after','content:"→";font-weight:700;margin-left:8px')
u('html[data-hand="left"] .oc-send-row','justify-content:flex-start')
u('.oc-ctrl .reg-err.oc-err','margin:12px 0 0;text-align:right')
u('html[data-hand="left"] .oc-ctrl .reg-err.oc-err','text-align:left')
u('.oc-ctrl .registration-form','padding:18px')
u('.oc-ctrl .registration-form .oc-send-row','margin-top:16px')
u('.oc-ctrl .registration-form .oc-send','width:100%')
u('.oc-done .ring','display:none')
# быстрые ответы: варианты-«пилюли» справа (как ответы в мессенджере), длинные — карточками на всю ширину
u('.oc-ans-role .chips,.oc-ans-gender .chips,.oc-ans-svo .chips','align-items:flex-end!important')
u('.oc-ans-role .chips .chip,.oc-ans-gender .chips .chip,.oc-ans-svo .chips .chip','min-width:min(260px,100%);justify-content:center!important;text-align:center')
u('html[data-hand="left"] .oc-ans-role .chips,html[data-hand="left"] .oc-ans-gender .chips,html[data-hand="left"] .oc-ans-svo .chips','align-items:flex-start!important')
u(H+' .oc-ans .chip:not([aria-pressed="true"]):not([aria-checked="true"])','border-color:#C9D6F6;color:var(--n-blue)')
u(H+' .oc-ans .chip:not([aria-pressed="true"]):not([aria-checked="true"]) .muted,'+H+' .oc-ans .chip:not([aria-pressed="true"]) span.small','color:var(--slate)')
u(H+' .oc-ans-cause .chips .chip,'+H+' .oc-ans-state .chips .chip','border-radius:999px!important;min-height:48px;padding:10px 16px')
u('html[data-targets="large"] .oc-ans .chip','min-height:var(--tap)!important')
raw('@media(min-width:560px){.oc-ctrl{padding-left:42px}html[data-hand="left"] .oc-ctrl{padding-left:0;padding-right:42px}}')

# после «Сделано» — плашка над следующим шагом
u('.fl-next-ok','display:flex;flex-direction:column;gap:2px;padding:12px 14px;margin:0 0 12px;border-radius:16px;background:#e7f8f1;border:1px solid #b7ead6;color:#0f5132')
u('.fl-next-ok span','font-size:.92rem;color:#1d6b4c')
u('html[data-contrast="high"] .fl-next-ok','background:#000;border-color:#FFE100;color:#fff')

# «Как устроен путь» на маршруте
u('.fl-how','padding:14px 16px;margin:0 0 12px')
u('.fl-how>b','display:block;font-size:1.02rem;margin-bottom:8px')
u('.fl-how-d','display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px')
u('.fl-how p','margin:6px 0 0;font-size:.95rem;line-height:1.45')

u('.td-plan','margin:0 4px 12px;font-size:.95rem;line-height:1.45;color:var(--ink-2,#334155)')
u('html[data-contrast="high"] .td-plan','color:#fff')

# закрываемые пояснения
u('.hint-box','position:relative;padding-right:44px')
u('.hint-x','position:absolute;top:6px;right:6px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(15,23,42,.06);color:var(--ink,#0f172a);font-size:1.3rem;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center')
u('.hint-x:hover','background:rgba(15,23,42,.12)')
u('.hint-x:focus-visible','outline:3px solid var(--blue,#2563eb);outline-offset:2px')
u('html[data-contrast="high"] .hint-x','background:#000;color:#fff;border:2px solid #FFE100')
u('html[data-targets="large"] .hint-x','width:48px;height:48px')

# без разрывов слов: ширина колонок и размер шрифта подстраиваются, слова целиком
raw('html{overflow-wrap:break-word;word-break:normal}')
raw('.cabinet-hero>div:nth-child(2){min-width:0;width:100%}')
raw('.cabinet-hero h2{width:auto;max-width:100%;font-size:clamp(1.05rem,4.6vw,1.4rem)!important;line-height:1.2}')
raw('@media (max-width:899px){.cabinet-hero{grid-template-columns:56px minmax(0,1fr)!important;grid-template-areas:"ava act" "txt txt";gap:12px!important;align-items:center}.cabinet-hero>.cabinet-avatar{grid-area:ava;width:56px!important;height:56px!important;font-size:1.2rem!important}.cabinet-hero>div:nth-child(2){grid-area:txt;padding-right:0!important}.cabinet-hero>.cabinet-actions{grid-area:act;position:static!important;display:flex!important;justify-content:flex-end;gap:8px}}')
raw('@media (max-width:400px){.ex b{font-size:clamp(.92rem,4.3vw,1.02rem)!important}}')

# крупный шрифт: длинные слова переносятся по слогам с дефисом, плитки — в одну колонку
raw('html:is([data-scale="1.5"],[data-scale="1.75"]) :is(h2,h3,.ex b){-webkit-hyphens:auto!important;hyphens:auto!important}')
raw('html:is([data-scale="1.5"],[data-scale="1.75"]) #scr-me .me-tiles{grid-template-columns:1fr!important}')

# «Часто нужно» — иконки как в остальных плитках
u(H+' .ex-ic.aq-ic','position:relative;width:52px!important;height:52px!important;border-radius:16px;background:#EAF1FF!important;box-shadow:none!important;filter:none!important')
u(H+' .aq-ic>svg','display:none')
u(H+' .ex-ic.aq-ic::before,'+H+' .ex-ic.aq-ic::after','content:none!important')
u(H+' .ex-ic.aq-ic','background-image:var(--pi)!important;background-repeat:no-repeat!important;background-position:center!important;background-size:36px 36px!important')

# карточка «Справочник» на светлом фоне — тёмный текст
u(H+' .handbook-card','color:var(--ink)')
u(H+' .handbook-card .eyebrow','color:var(--n-blue);-webkit-text-fill-color:var(--n-blue)')
u(H+' .handbook-card .muted','color:var(--slate)')
u(H+' .handbook-card .handbook-arrow','color:var(--n-blue)')

# кабинет куратора: группы упражнений
u('.cx-sub','margin:8px 0;border:1px solid rgba(15,23,42,.08);border-radius:14px;padding:4px 10px;background:#fff')
u('.cx-sub>summary','cursor:pointer;font-weight:700;padding:10px 2px;list-style:none')
u('.cx-sub>summary::-webkit-details-marker','display:none')
u('.cx-sub>summary::before','content:"›";display:inline-block;margin-right:8px;transition:transform .15s;color:var(--n-blue,#2563eb)')
u('.cx-sub[open]>summary::before','transform:rotate(90deg)')
u('.cx-sub .muted','font-weight:400')
u('html[data-contrast="high"] .cx-sub','background:#000;border-color:#FFE100')

# план упражнений на 2 недели: шапка плана, полоска дней, отдых / план закончился, назначение в карточке упражнения
u('.xp-head','display:flex;flex-direction:column;gap:4px')
u('.xp-period','font-size:1.08rem;font-weight:800;line-height:1.3')
u('.xp-by','display:block')
u('.xp-strip','list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px')
u('.xp-c','position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 0 8px;border-radius:12px;border:1.5px solid var(--line);background:#fff;min-height:58px')
u('.xp-wd','font-size:.72rem;color:var(--slate);font-weight:600')
u('.xp-dd','font-size:1rem;font-weight:800;line-height:1.1')
u('.xp-mk','width:16px;height:16px;border-radius:50%;display:block')
u('.xp-c.is-sched .xp-mk','width:8px;height:8px;margin:4px 0;background:var(--n-blue)')
u('.xp-c.is-part .xp-mk','width:14px;height:14px;margin:1px 0;background:linear-gradient(90deg,var(--n-mint) 50%,#D3DFF8 50%)')
u('.xp-c.is-done .xp-mk','width:16px;height:16px;margin:0;background:var(--n-mint-ink)')
u('.xp-c.is-done .xp-mk::after','content:"✓";display:block;color:#fff;font-size:.7rem;font-weight:900;line-height:16px;text-align:center')
u('.xp-c.is-today','border-color:var(--n-blue);box-shadow:0 0 0 2px rgba(47,91,234,.18)')
u('.xp-c.is-past:not(.is-today)','background:var(--n-ice-2)')
u('.xp-c.is-off','opacity:.45')
u('.xp-legend','display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:8px 0 0')
u('.xp-lg','display:inline-block;border-radius:50%;vertical-align:middle')
u('.xp-lg-s','width:8px;height:8px;background:var(--n-blue)')
u('.xp-lg-d','width:12px;height:12px;background:var(--n-mint-ink);margin-left:6px')
u('.xp-lg-d::after','content:"✓";display:block;color:#fff;font-size:.55rem;font-weight:900;line-height:12px;text-align:center')
u('html[data-contrast="high"] .xp-lg-d::after','color:#000')
u('.xp-end,.xp-rest','border-left:5px solid #e8a33a')
u('.xp-end-t','display:block;font-size:1.08rem;line-height:1.35')
u('.xp-next','list-style:none;margin:6px 0 0;padding:0')
u('.xp-next li','padding:8px 0;border-top:1px solid var(--line);font-size:.95rem')
u('.xp-next li:first-child','border-top:0')
u('.px-tx .px-load,.px-tx .px-cmt,.ex .px-load,.ex .px-cmt','display:block;font-size:.86rem;color:#4A5675')
u('.xp-rx','border-left:5px solid var(--n-blue)')
u('.xp-rx-d','margin:6px 0 0;font-size:1.02rem')
u('.tr-rx','display:flex;flex-direction:column;gap:2px;margin:4px 0 0;color:#4A5675')
u('.tr-free','font-size:1rem;line-height:1.4;padding:6px 4px')
# кабинет службы: редактор плана
u('.xp-f','display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;margin:4px 0 6px')
u('.xp-f label:last-child','grid-column:1/-1')
u('.xp-f input,.xp-f select','width:100%;min-height:48px')
u('.xp-per','margin:0 0 10px;font-weight:700;color:#0B5E47')
u('.xp-q','width:100%;margin:0 0 8px')
u('.xp-selnum','margin:0 0 8px;font-weight:700')
u('.xp-lh','font-size:1.05rem;margin:16px 0 6px;padding-top:10px;border-top:2px solid var(--line)')
u('.xp-row .cx-tx','flex:1')
u('.xp-row label','cursor:pointer')
u('.xp-row .cx-cb','width:26px;height:26px;margin-top:0')
u('.xp-w','display:inline-block;align-self:flex-start;margin-top:3px;padding:2px 8px;border-radius:8px;background:#FFF3E0;color:#8A4B00;font-size:.84rem;font-weight:600')
u('.xp-unfit .cx-tx>label b','color:#4A5675')
u('.xp-src','font-weight:600;color:#3B4FD0')
u('.xp-more-b p','margin:6px 0')
u('.xp-dose','margin:10px 0 2px;padding:10px 12px;border:1.5px solid #D3DFF8;border-radius:14px;background:var(--n-ice-2,#F5F8FF);display:flex;flex-direction:column;gap:8px;min-width:0')
u('.xp-lg-t','font-weight:800;font-size:.9rem;padding:0 4px')
u('.xp-dg','display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px')
u('.xp-dg label:nth-child(2)','grid-column:1/-1;order:3')
u('.xp-dose label','display:flex;flex-direction:column;gap:4px;font-weight:600;min-width:0')
u('.xp-dose input,.xp-dose select','min-height:46px;width:100%;min-width:0;padding:8px 10px')
u('.xp-ru','display:flex;gap:4px')
u('.xp-ru input','flex:1 1 55%')
u('.xp-ru select','flex:1 1 45%;padding:8px 6px')
u('.xp-chips','display:flex;flex-wrap:wrap;gap:6px')
u('.xp-chips .chip','min-height:44px;padding:8px 12px;font-size:.9rem;flex:1 1 auto')
u('.xp-wdc .chip','min-width:48px;padding:8px 6px;justify-content:center')
u('.xp-hint','margin:0')
u('.xp-val','margin:12px 0 0;padding:10px 12px;border-radius:14px;background:#FFF6E5;color:#7A4600;font-weight:600')
u('.xp-val p','margin:2px 0')
u('.xp-val.cx-err','background:#FDE8EC;color:#B3123A')
u('.xp-sum-p','margin:0 0 8px')
u('.xp-flag','margin:0 0 10px;padding:8px 12px;border-radius:12px;background:#FFF3E0;color:#8A4B00;font-weight:700')
u('.xp-sum-l','margin:0 0 12px;padding-left:22px')
u('.xp-sum-l li','padding:6px 0;border-top:1px solid var(--line)')
u('.xp-sum-l li .small','display:block;color:#4A5675')
u('.xp-bk','font-size:.75rem;font-weight:700;color:#3B4FD0;background:var(--n-ice);border-radius:6px;padding:1px 6px')
u('.xp-acts','display:flex;flex-wrap:wrap;gap:8px')
u('.xp-acts .btn','flex:1 1 160px;min-height:48px')
raw('@media (min-width:700px){.xp-dg{grid-template-columns:1fr 1.6fr 1fr}.xp-dg label:nth-child(2){grid-column:auto;order:0}}')
raw('@media (min-width:900px){.xp-strip{gap:8px}.xp-c{min-height:64px}}')
# высокий контраст
u('html[data-contrast="high"] .xp-c','background:#000;border-color:#FFE100;color:#FFE100')
u('html[data-contrast="high"] .xp-c.is-sched .xp-mk','background:#FFE100')
u('html[data-contrast="high"] .xp-c.is-done .xp-mk','background:#FFE100')
u('html[data-contrast="high"] .xp-c.is-done .xp-mk::after','color:#000')
u('html[data-contrast="high"] .xp-c.is-today','outline:3px solid #FFE100;outline-offset:2px')
u('html[data-contrast="high"] .xp-wd,html[data-contrast="high"] .px-load,html[data-contrast="high"] .px-cmt,html[data-contrast="high"] .tr-rx,html[data-contrast="high"] .xp-sum-l li .small','color:#FFE100')
u('html[data-contrast="high"] .xp-w,html[data-contrast="high"] .xp-flag,html[data-contrast="high"] .xp-val,html[data-contrast="high"] .xp-bk','background:#000;color:#FFE100;border:2px solid #FFE100')
u('html[data-contrast="high"] .xp-dose','background:#000;border-color:#FFE100')
u('html[data-contrast="high"] .xp-lg-s,html[data-contrast="high"] .xp-lg-d','background:#FFE100')
u('html[data-contrast="high"] .xp-src,html[data-contrast="high"] .xp-per','color:#FFE100')

# точка на вкладке кабинета: есть задачи (согласовать упражнения)
raw('#curTabbar .tab .tabdot.on{display:block!important;position:absolute;top:6px;left:calc(50% + 8px);width:9px;height:9px;border-radius:50%;background:#D94848;opacity:1;transform:none}')
raw('#curTabbar .tab{position:relative}')
u('.px-req','margin:8px 0 0;font-size:.92rem;color:var(--slate,#475569);text-align:center')

# Новый интерфейс координатора (.dr) оформлен coord.css; старая тема — только вне него
import sys as _sys; _sys.path.insert(0, ROOT+'tools')
from scope_css import scope as _scope
open(ROOT+'theme.css','w').write('/* Старая тема «Навигатор»: действует только вне нового интерфейса координатора (.dr) — см. tools/scope_css.py */\n'+_scope('\n'.join(out)+'\n'))
print(len(out))
