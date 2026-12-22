// TVS NOW × CP concept: the now-app home (ใหม่) with "ใหม่บน NOW" moved up into the header pills, and its tab-bar
// slot given to True Privilege, a space for what being a True / CP customer unlocks, with a game layer (points and
// level, daily check-in, weekly quests). A "ดูในฐานะ" switch in the demo ribbon (?as=true|cp|ais) shows the same app
// to a True customer, a CP-group member who isn't on True, and someone on another network, who sees what they're
// missing and a way in. Uses app.js globals (NAV, EXTRA_SHELVES, esc, img, link, row, render, wire).
// Privilege wears the True | dtac CI: the red → magenta → violet → blue gradient and its light ribbon.

// app.js draws the pills once the feed has loaded, so this lands before the first draw
NAV.new.unshift(['ใหม่บน NOW', navIcon('<rect x="4" y="7" width="16" height="10" rx="1.5"/><path d="M6 4h12M6 20h12"/>')]);

const ico = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  check: ico('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 12),
  crown: ico('<path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 9.5H5.3z"/>'),
  play: ico('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>'),
  ball: ico('<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 5h-5L8 10z"/>'),
  flame: ico('<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5 1 1.5 2 2 2 2s-1-4 1-7z"/>'),
  gift: ico('<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9c2 0 6 0 6-1.5S14 5 12 9"/>'),
  friends: ico('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
  hd: ico('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M7 9.5v5M7 12h3M10 9.5v5M13.5 9.5v5h1.5a2.5 2.5 0 0 0 0-5z"/>'),
  lock: ico('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  ticket: ico('<path d="M3 7h18v3.2a1.8 1.8 0 0 0 0 3.6V17H3v-3.2a1.8 1.8 0 0 0 0-3.6z"/><path d="M15 7.5v1.5M15 11.2v1.6M15 15v1.5"/>'),
  bag: ico('<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>'),
  clock: ico('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  qr: ico('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><rect x="8" y="8" width="3" height="3"/><rect x="13" y="8" width="3" height="3"/><rect x="8" y="13" width="3" height="3"/><path d="M13 13h3v3M14.5 16h1.5"/>', 30),
};
// The CI's light ribbon (the streak across the True | dtac 5G key visual): a soft coloured glow with a white core
const swoosh = cls => `<svg class="swoosh" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="sw-${cls}" x1="0" x2="1"><stop offset="0" stop-color="#ff3b4e" stop-opacity="0"/><stop offset=".3" stop-color="#ff3b8a"/><stop offset=".65" stop-color="#9fe3ff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>
  <path d="M-10 90 C 90 20, 170 120, 260 60 S 380 10, 420 40" stroke="url(#sw-${cls})" stroke-width="18" fill="none" opacity=".45" filter="blur(6px)"/>
  <path d="M-10 90 C 90 20, 170 120, 260 60 S 380 10, 420 40" stroke="url(#sw-${cls})" stroke-width="5" fill="none"/>
  <path d="M-10 96 C 90 30, 170 126, 260 68 S 380 18, 420 48" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/>
</svg>`;

// ---------- who's watching: the demo's "ดูในฐานะ" switch ----------
// Every privilege has a level it needs: 1 = CP-group members and True customers, 2 = True customers only.
// sim = a True prepaid content SIM (The Voice SIM, sold at 7-Eleven to people not on True): CP-level privileges plus its
// franchise, and it makes them a True customer. free = a NOW account with no package (any network): anything they
// play opens the in-app purchase flow (iap.js)
const RANK = { ais: 0, free: 0, cp: 1, sim: 1, true: 2 };
const PERSONAS = {
  true: {
    linked: { 'True 5G': true, 'ALL member': true, TrueMoney: false }, since: 2019,
    game: { points: 2480, expiring: 320, next: 3000, level: 12, tier: 'RED', nextTier: 'BLACK', streak: 4, today: 4, watched: 42, mult: 2 },
  },
  cp: {
    linked: { 'ALL member': true, 'True 5G': false, TrueMoney: false }, since: 2024,
    game: { points: 640, expiring: 120, next: 1000, level: 3, tier: 'CP', nextTier: 'RED', streak: 1, today: 1, watched: 18, mult: 1 },
  },
  sim: {
    linked: { 'The Voice SIM': true, 'ALL member': false, TrueMoney: false }, since: 2026,
    game: { points: 120, next: 500, level: 1, tier: 'VOICE', nextTier: 'RED', streak: 0, today: 0, watched: 0, mult: 1 },
  },
  ais: {},
  free: {},
};
const AS_KEY = 'now-cp-as';
let AS = (() => {
  const q = new URLSearchParams(location.search).get('as');
  let saved = null;
  try { if (q) localStorage.setItem(AS_KEY, q); saved = localStorage.getItem(AS_KEY); } catch (e) {}
  return (q || saved) in PERSONAS ? q || saved : 'true';
})();
// ---------- test variants (demo panel, desktop): ?poster=full|blur and ?offer=privilege|price, remembered ----------
// Two of the framework's bets, switchable per test participant: locked posters shown in full or blurred (choice 6),
// and the privilege pitch or a plain price offer to non-members (choice 1)
const TEST = {};
[['poster', ['full', 'blur']], ['offer', ['privilege', 'price']]].forEach(([k, opts]) => {
  const q = new URLSearchParams(location.search).get(k);
  let saved = null;
  try { if (q) localStorage.setItem(`now-cp-${k}`, q); saved = localStorage.getItem(`now-cp-${k}`); } catch (e) {}
  TEST[k] = opts.includes(q || saved) ? q || saved : opts[0];
});
// ?clean hides the demo panel, so a test participant sees only the app (the variants still come from the link)
if (new URLSearchParams(location.search).has('clean')) document.body.classList.add('clean');
const PRICE_TXT = '฿149/เดือน';
let PAID = false;   // bought the package in the price variant: member-level content, no membership
const can = need => RANK[AS] >= need || (PAID && need <= 1);   // what you can watch
const member = need => RANK[AS] >= need;                         // the club's own perks: rewards, events, points
const priceFor = need => TEST.offer === 'price' && need <= 1 && !can(need);
const GAME = () => PERSONAS[AS].game;
const outsider = () => RANK[AS] === 0;   // neither True nor CP: other networks and free users
isFree = () => AS === 'free';   // iap.js's gate: the free persona gets the purchase flow
const onlyFor = need => need === 2 ? 'เฉพาะลูกค้าทรู' : 'เฉพาะลูกค้าทรูและสมาชิก CP';
const onlyForShort = need => need === 2 ? 'เฉพาะลูกค้าทรู' : 'ลูกค้าทรู · CP';   // for poster tags and benefit tiles
// the True wordmark (the tab bar's), for the gradient circles that stand for True Privilege
const TRUE_MARK = '<svg class="true-mark" viewBox="30 -45 428 318" aria-hidden="true"><g transform="translate(0,-832.36214) matrix(3.1204896,0,0,-3.1204896,-618.19688,2087.6059) matrix(2.3776479,0,0,2.3776479,259.74721,381.07242)"><path fill="currentColor" fill-rule="evenodd" d="m 0,0 -0.632,0 c -3.584,0 -6.484,-2.896 -6.484,-6.489 l 0,-9.248 4.671,0 0,9.022 c 0,1.355 1.088,2.434 2.445,2.434 l 2.731,0 L 2.731,0 0,0 Z m 23.511,-6.16 c 0.05,1.455 1.395,2.636 3.06,2.636 1.694,0 3.048,-1.168 3.072,-2.636 l -6.132,0 z m 10.667,-2.179 c -0.035,4.872 -2.685,8.707 -7.607,8.707 -4.222,0 -7.64,-3.416 -7.64,-8.119 0,-5.074 3.104,-8.078 7.674,-8.168 2.968,0 5.565,1.666 6.89,4.113 l -4.274,1.118 c -0.52,-0.778 -1.515,-1.318 -2.65,-1.318 -1.665,0 -3.01,1.195 -3.06,2.644 l 10.667,0 c 0.009,0.228 0,0.782 0,1.023 m -20.79,-1.045 c 0,-1.335 -1.089,-2.44 -2.449,-2.44 -1.346,0 -2.424,1.105 -2.424,2.44 l 0,7.13 C 8.515,-1.013 7.511,0 6.256,0 l -2.434,0 0,-8.773 c 0,-3.95 2.137,-7.146 7.117,-7.146 4.993,0 7.123,3.196 7.123,7.146 l 0,8.773 -4.674,0 0,-9.384 m -26.805,13.25 -4.67,0 0,-3.866 -2.205,0 0,-4.281 2.205,0 0,-5.018 c 0,-3.933 3.183,-6.438 7.114,-6.438 l 2.757,0 0,4.096 -2.764,0 c -1.344,0 -2.437,1.094 -2.437,2.438 l 0,4.922 3.061,0.011 c 1.191,0.051 2.14,1.028 2.14,2.244 l 0,2.026 -5.201,0 0,3.866"/></g></svg>';
const lockMark = `<span class="lk">${I.lock}</span>`;

// ---------- game layer (in-memory: a demo, nothing is saved) ----------
// a week of check-ins: days before `today` are done, the 7th is a bigger gift
const CHECKIN = [10, 10, 10, 20, 10, 10, 100];
// This week's mission: finish the episode before the live show, for a coffee at 7-Eleven, not points nobody can price.
// Tied to what's airing (Thai-first), resumed in one tap from home; `at` = minutes watched of the player's EP_MIN
const MISSION = { ep: 4, at: 32, done: false };
// Prize first, then how: `r` is what you win (the card's title), `t` the way to get it
const QUESTS = [
  { logo: '7eleven.svg', t: 'ดู The Voice EP.4 ให้จบก่อนไลฟ์วันอาทิตย์', mission: true, r: 'กาแฟ All Café ฟรี 1 แก้ว' },
  { i: I.ball, t: 'ดูไลฟ์กีฬา 1 แมตช์', n: 0, of: 1, r: 'ลุ้นตั๋วชมขอบสนาม' },
  { i: I.qr, t: 'สแกน QR ที่ 7-Eleven', n: 0, of: 1, r: 'แต้ม x2 นาน 7 วัน', scan: true },
  { i: I.friends, t: 'ชวนเพื่อนลูกค้าทรูมาดูด้วย 3 คน', n: 1, of: 3, r: '200 แต้ม' },
];
// Watch to earn: minutes watched today pay out at each milestone, True customers at double rate (`mult`)
const WATCH = [[15, 5], [30, 10], [60, 20], [120, 40]];
const WATCH_MAX = WATCH[WATCH.length - 1][0];
// the stops sit evenly along the track, and the fill runs piecewise between them
const watchPos = min => {
  const at = [0, ...WATCH.map(([m]) => m)], i = at.findIndex((m, k) => k && min <= m);
  if (i < 0) return '100%';
  return `${((i - 1 + (min - at[i - 1]) / (at[i] - at[i - 1])) * 100 / WATCH.length).toFixed(1)}%`;
};
const earnedBy = (min, mult) => WATCH.filter(([m]) => m <= min).reduce((t, [, p]) => t + p * mult, 0);
const pct = (n, of) => `${Math.round(100 * Math.min(n, of) / of)}%`;
const num = n => n.toLocaleString('en-US');

// Ready to use this month: free ones are claimed, the rest are paid for with TruePoint (`cost`)
const REWARDS = [
  { id: 'movie', i: I.ticket, t: 'ตั๋วหนังฟรี 1 ที่', s: 'ดูในโรงภาพยนตร์ที่ร่วมรายการ', need: 1 },
  // the whole home on one account: more people watching = harder to leave (was 4K, which most phones can't show)
  { id: 'family', i: I.friends, t: 'เพิ่มจอให้คนในบ้าน', s: 'ฟรี 1 เดือน · ดูพร้อมกัน 4 จอ', need: 2 },
  { id: 'cafe', logo: '7eleven.svg', t: 'คูปอง All Café 25 บาท', s: 'ใช้ได้ที่ 7-Eleven ทุกสาขา', need: 1, cost: 300 },
  { id: 'tmn', logo: 'truemoney.png', icon: true, t: 'ลด 50 บาท แพ็กเกจ NOW', s: 'เมื่อจ่ายผ่าน TrueMoney', need: 1, cost: 500 },
];
const USED = new Set();     // used up (a coupon scanned at the counter)
const CLAIMED = new Map();  // reward id -> what was claimed: { code, pick, invites }
// Members-only events, the club part money can't buy: limited seats, booked in the app. Pictures come from the feed's
// own shelves (`shelf`) or the rail's first premium title; dates are days from today.
// Booking: a sheet with when / where / what to know and 1–2 seats (bring a friend) -> a ticket with a QR to show at
// the door, add to calendar, cancel. A full event (seats 0) takes a waitlist instead
const EVENTS = [
  { id: 'premiere', from: 'rail', kind: 'รอบฉายพิเศษ', t: 'ดูตอนจบพร้อมนักแสดงบนจอใหญ่', where: 'โรงภาพยนตร์ในกรุงเทพฯ', days: 9, seats: 38, need: 2,
    time: '19:30', open: '19:00', venue: 'โรงภาพยนตร์ในกรุงเทพฯ (แจ้งโรงในบัตร)', know: ['ฉายพร้อมออกอากาศ', 'พูดคุยกับนักแสดงหลังฉาย'] },
  { id: 'voice', shelf: 'The Voice Thailand 2026', kind: 'ชมสดในสตูดิโอ', t: 'The Voice Thailand 2026', where: 'รอบไลฟ์ · ทรูวิชั่นส์ สตูดิโอ', days: 12, seats: 120, need: 1,
    time: '20:30', open: '18:30', venue: 'ทรูวิชั่นส์ สตูดิโอ', know: ['เข้างานก่อนไลฟ์ 2 ชั่วโมง', 'งดถ่ายวิดีโอระหว่างออกอากาศ'] },
  { id: 'af', shelf: 'True Academy Fantasia 2026', kind: 'แฟนมีตติ้ง', t: 'True AF2026 Fan Meet', where: 'พบน้อง ๆ AF แบบใกล้ชิด', days: 16, seats: 0, need: 1,
    time: '14:00', open: '13:00', venue: 'ทรูวิชั่นส์ สตูดิโอ', know: ['ถ่ายรูปและรับลายเซ็น', 'ของที่ระลึกสำหรับผู้เข้าร่วม'] },
];
const BOOKED = new Map();   // event id -> { n: seats, code }
const WAIT = new Map();     // event id -> place in the queue
const dayTh = n => { const d = new Date(Date.now() + n * 864e5); return d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' }); };
const eventPic = (e, shelves) => e.from === 'rail' ? (storeItem() || {}).poster : ((shelves.find(x => x.title === e.shelf) || { items: [] }).items.find(it => it.land) || {}).land;
// an event as a ticket row, date first (events are about when): a date tile over the event's picture, the kind and
// time, the title, the seats (amber when few are left) and one small action; the whole row opens it
const evDate = n => { const d = new Date(Date.now() + n * 864e5), f = o => d.toLocaleDateString('th-TH', o); return [d.getDate(), f({ month: 'short' }), f({ weekday: 'short' })]; };
const eventCard = (e, shelves) => {
  const pic = eventPic(e, shelves), bk = BOOKED.get(e.id), booked = !!bk, seats = e.seats - (bk ? bk.n : 0), full = !booked && seats <= 0;
  const [d, m, wd] = evDate(e.days), open = member(e.need);
  const st = !open ? `${I.lock}${onlyFor(e.need)}` : booked ? `<span class="ok">${I.check}จองแล้ว ${bk.n} ที่</span>`
    : full ? (WAIT.has(e.id) ? `เต็มแล้ว · คุณอยู่คิวที่ ${WAIT.get(e.id)}` : 'เต็มแล้ว · ลงชื่อรอได้')
    : `<span class="${seats <= 50 ? 'few' : ''}">เหลือ ${seats} ที่</span>`;
  const act = !open ? '' : booked ? ['data-ticket', 'ดูบัตร', 'on'] : full ? ['data-wait', WAIT.has(e.id) ? 'ในคิว' : 'ลงชื่อรอ', WAIT.has(e.id) ? 'on' : ''] : ['data-book', 'จอง', ''];
  const at = open ? `${act[0]}="${e.id}"` : `data-join-sheet data-club data-need="${e.need}" data-t="${esc(e.t)}"${pic ? ` data-img="${esc(pic)}"` : ''}`;
  return `<a class="evr${booked ? ' booked' : ''}${full ? ' full' : ''}${open ? '' : ' off'}" ${at}>
      <span class="evr-date">${pic ? `<img src="${esc(pic)}" alt="">` : ''}<b>${d}</b><small>${m}</small></span>
      <span class="evr-body"><small class="evr-kind">${e.kind} · ${wd} ${e.time} น.</small><b>${e.t}</b><span class="evr-st">${st}</span></span>
      ${act ? `<em class="evr-go ${act[2]}">${act[1]}</em>` : ''}</a>`;
};
const monthEnd = () => { const d = new Date(); d.setMonth(d.getMonth() + 1, 0); return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }); };
// More ways to earn TruePoint across the CP group, told as the benefit first and the partner second. One currency:
// ALL member is where TruePoint is spent at 7-Eleven, not a second set of points; the 7-Eleven scan is a quest.
// Logos in site/img/cp: 7-Eleven from Wikimedia Commons, the ALL mark cropped from 7-Eleven TH's own member-card icon
// (7eleven.co.th), TrueMoney and True from their Thai App Store icons. `mark` sits on a white tile, `icon` fills it.
const CP = [
  { mark: 'allmember.svg', t: 'รับ 1 แต้ม ทุก ฿25', k: 'ช้อปที่ 7-Eleven ด้วย ALL member', a: 'ดูแต้ม' },
  { icon: 'truemoney.png', t: 'รับแต้ม x2', k: 'จ่ายผ่านวอลเล็ต TrueMoney', a: 'เชื่อมบัญชี' },
  { icon: 'true.png', t: 'รับ 1,000 แต้ม', k: 'ซื้อมือถือใหม่ที่ True Shop', a: 'ดูสิทธิ์' },
];

const ciTag = t => `<i class="pv-tag">${t}</i>`;
// a poster behind a privilege: open as usual, or blurred with a lock that offers the way in
const joinAttrs = it => `data-join-sheet data-t="${esc(it.t)}" data-img="${esc(it.poster || it.land)}"`;
const pvPoster = (it, tag, need) => can(need)
  ? `<a class="poster" ${link(it)}>${ciTag(tag)}${img(it.poster || it.land, it.t, 320)}</a>`
  : `<a class="poster locked" ${joinAttrs(it)} data-need="${need}">${ciTag(priceFor(need) ? PRICE_TXT : onlyForShort(need))}${img(it.poster || it.land, it.t, 320)}${lockMark}</a>`;

const checkins = g => CHECKIN.map((p, d) => {
  const state = g && d < g.today ? 'done' : g && d === g.today ? 'today' : '';
  const gift = d === 6 && g && state !== 'done';
  return `<button class="ck ${state}${gift ? ' gift' : ''}" ${state === 'today' ? 'data-checkin' : gift ? 'data-box' : 'disabled'}>
    <i>${state === 'done' ? I.check : d === 6 ? I.gift : `+${p}`}</i><span>${state === 'today' ? 'วันนี้' : `วันที่ ${d + 1}`}</span></button>`;
}).join('');

// the ways in, for anyone not yet on True postpaid: switch network or upgrade (everything), a Voice SIM from 7-Eleven
// (no switching), or join ALL member free (the CP level)
const SIM_BTN = `<button class="pv-cta2" data-sim><b>ซื้อ The Voice SIM ฿99</b><span>ไม่ต้องย้ายค่าย · eSIM ผ่านแอปทรู หรือรับที่ 7-Eleven</span></button>`;
// the SIM only unlocks The Voice, so it's offered for The Voice titles and on the card, not for other locked titles
const joinButtons = (t = '') => `<div class="pv-join">
    ${outsider() || AS === 'cp' ? `<button class="pv-cta2" data-verify><b>เป็นลูกค้าทรูอยู่แล้ว?</b><span>ยืนยันเบอร์ด้วยรหัส SMS · 1 นาที</span></button>` : ''}
    ${AS === 'sim' ? `<button class="pv-cta" data-join="true"><b>อัปเกรดเป็นทรูรายเดือน</b><span>ปลดล็อก True Exclusive ทุกเรื่อง จอเพิ่มให้คนในบ้าน และแต้ม x2</span></button>`
      : AS !== 'true' ? `<button class="pv-cta" data-join="true"><b>ย้ายมาทรู เบอร์เดิม</b><span>ออนไลน์ 15 นาที · ปลดล็อกทุกสิทธิ์</span></button>` : ''}
    ${(outsider() || AS === 'cp') && (!t || /voice/i.test(t)) ? SIM_BTN : ''}
    ${outsider() ? `<button class="pv-cta2" data-join="cp"><b>สมัคร ALL member ฟรี</b><span>ดูซีรีส์พรีเมียมได้เลย</span></button>` : ''}
  </div>`;

// My entitlements: every right this account holds, the plan or membership it came from, the apps it plays on and its
// state. Rights come from many places (postpaid, a content SIM, ALL member) and play across NOW, TrueID and the TV box,
// so one list shows them together. Just joined → "กำลังเปิดใช้" for a moment, as activation crosses systems.
const SRC = {
  post: { name: 'True 5G รายเดือน', logo: 'true.png' },
  sim: { name: 'The Voice SIM', sim: true },
  all: { name: 'ALL member', logo: 'allmember.svg', mark: true },
};
const ENTITLEMENTS = {
  true: [
    { t: 'True Exclusive ทุกเรื่อง', src: 'post', on: ['NOW', 'TrueID', 'ทีวี'] },
    { t: 'ไม่มีโฆษณา', src: 'post', on: ['NOW', 'TrueID'] },
    { t: 'แต้ม x2 ทุกครั้งที่ดู', src: 'post', on: ['NOW', 'ทีวี'] },
  ],
  cp: [
    { t: 'ซีรีส์พรีเมียม · ไม่มีโฆษณา', src: 'all', on: ['NOW', 'TrueID'] },
    { t: 'กิจกรรมเฉพาะสมาชิก', src: 'all', on: ['NOW'] },
  ],
  sim: [
    { t: 'The Voice ทุกรายการ · Teens · Celebrity', src: 'sim', on: ['NOW', 'TrueID'], until: 270 },
    { t: 'ดู The Voice ไม่เปลืองเน็ต', src: 'sim', on: ['NOW', 'TrueID'], until: 270 },
    { t: 'โหวตและดูหลังเวที', src: 'sim', on: ['NOW'], until: 270 },
  ],
};
let JOINED_AT = 0;
const ACTIVATE_MS = 6000;   // outlasts the welcome screen, so the switch to active is seen
// Info lists stay folded to one line; tap to see the detail
const CHEV = '<svg class="fold-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
const srcIcon = k => { const x = SRC[k]; return x.sim ? '<i class="ent-src sim">SIM</i>' : `<i class="ent-src${x.mark ? ' mark' : ''}"><img src="/img/cp/${x.logo}" alt=""></i>`; };
// what you have, then what True postpaid would add, locked, so the list itself makes the case to move
function entitlements() {
  const list = ENTITLEMENTS[AS] || [];
  const locked = AS === 'true' ? [] : ENTITLEMENTS.true.filter(e => !(e.src === 'all' && AS === 'cp'));
  const busy = Date.now() - JOINED_AT < ACTIVATE_MS;
  const srcs = [...new Set(list.map(e => e.src))];
  const ent = e => `<div class="ent"${e.src === 'sim' ? ' data-voice' : ''}>${srcIcon(e.src)}
        <span class="ent-body"><b>${e.t}</b><small>จาก ${SRC[e.src].name}${e.until ? ` · ถึง ${dayTh(e.until)}` : ''}</small>
          <span class="ent-on">${e.on.map(a => `<i>${a}</i>`).join('')}</span></span>
        <em class="ent-state${busy ? ' busy' : ''}" data-ent-state>${busy ? 'กำลังเปิดใช้' : 'ใช้งานอยู่'}</em></div>`;
  const lockedEnt = e => `<a class="ent off" data-join-sheet data-need="2" data-t="${esc(e.t)}"><i class="ent-src lock">${I.lock}</i>
        <span class="ent-body"><b>${e.t}</b><small>${e.src === 'all' ? 'สมัคร ALL member ฟรี' : 'สำหรับลูกค้าทรูรายเดือน'}</small>
          <span class="ent-on">${e.on.map(a => `<i>${a}</i>`).join('')}</span></span>
        <em class="ent-go">${e.src === 'all' ? 'สมัคร' : 'ย้ายมาทรู'} ›</em></a>`;
  const note = [list.length ? `${list.length} สิทธิ์` : 'ยังไม่มีสิทธิ์', locked.length ? `<span class="fold-lk">${I.lock}ล็อกอยู่ ${locked.length}</span>` : 'ใช้ได้ทุกแอปในเครือ'].join(' · ');
  return `<details class="pv-fold">
      <summary><span class="fold-ico">${srcs.length ? srcs.map(srcIcon).join('') : `<i class="ent-src lock">${I.lock}</i>`}</span>
        <span class="fold-t"><b>สิทธิ์ของฉัน</b>${note}</span>
        ${list.length ? `<em class="ent-state${busy ? ' busy' : ''}" data-ent-state>${busy ? 'กำลังเปิดใช้' : 'ใช้งานอยู่'}</em>` : ''}${CHEV}</summary>
      <div class="pv-ents">${list.map(ent).join('')}
        ${locked.length ? `<p class="ent-more">${AS === 'sim' ? 'อัปเกรดเป็นทรูรายเดือน' : 'ย้ายมาทรู'} ปลดล็อกเพิ่ม</p>${locked.map(lockedEnt).join('')}` : ''}</div>
    </details>`;
}

function card(tray = '') {
  const g = GAME(), p = PERSONAS[AS];
  if (!g) return `<div class="pv-card off">
      <div class="pv-card-top"><b>TRUE PRIVILEGE</b><span>${I.lock}ยังไม่ได้รับสิทธิ์</span></div>
      <div class="pv-off-copy"><b>ลูกค้าทรูดูซีรีส์พรีเมียมได้ทุกเรื่อง</b>ไม่มีโฆษณา และสะสมแต้มทุกครั้งที่ดู · เฉลี่ย 2,480 แต้มต่อปี</div>
      ${joinButtons()}
    </div>`;
  // one slim strip: which card and the points; the line under the name is the points running out when some are
  // (tap: the rewards), else since when. Red and Black wear their own colours (cp.css)
  return `<div class="pv-card ${g.tier.toLowerCase()}">
      <i class="pv-wm">${TRUE_MARK}</i><i class="pv-chip">${TRUE_MARK}</i>
      <span class="pv-card-id"><b>${CARD_NAME[g.tier] || g.tier}</b>${expiry(g) || `<small>TRUE PRIVILEGE · ตั้งแต่ ${p.since}</small>`}</span>
      <span class="pv-points"><b data-points>${num(g.points)}</b><small>TruePoint</small></span>
    </div>
    ${tray}`;
}
// Points run out at the end of the year: how many, when, and a tap to spend them (rewards use the oldest first)
function expiry(g) {
  if (!g.expiring) return '';
  const end = new Date(new Date().getFullYear(), 11, 31), days = Math.ceil((end - Date.now()) / 864e5);
  return `<a class="pv-card-exp" data-exp>${I.clock}<span>${num(g.expiring)} แต้มหมดอายุ${days <= 60 ? ` ใน ${days} วัน` : ` ${end.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}`}</span> ›</a>`;
}

const reward = r => {
  const used = USED.has(r.id), g = GAME();
  const pic = r.logo ? `<i class="rw-logo${r.icon ? ' icon' : ''}"><img src="/img/cp/${r.logo}" alt=""></i>` : `<i class="rw-ico">${r.i}</i>`;
  if (!member(r.need)) return `<a class="rw off" data-join-sheet data-club data-need="${r.need}" data-t="${r.t}">${pic}<b>${r.t}</b><span>${r.s}</span>
      <em class="rw-foot">${I.lock}${onlyFor(r.need)}</em></a>`;
  const c = CLAIMED.get(r.id), short = !c && r.cost && g.points < r.cost;
  // claimed: what it became (the movie, the screens, the coupon) and a way back to it
  const sub = c && r.id === 'movie' ? 'รับตั๋วแล้ว · แสดง QR ที่โรง' : c && r.id === 'family' ? `เปิดใช้แล้ว · เชิญแล้ว ${c.invites} คน` : r.s;
  const btn = used ? `<button disabled>${I.check}ใช้แล้ว</button>`
    : c ? `<button class="on" data-use="${r.id}">${{ movie: 'ดูตั๋ว', family: 'จัดการ', tmn: 'ดูโค้ด' }[r.id] || 'ดูคูปอง'}</button>`
    : `<button data-use="${r.id}" ${short ? 'disabled' : ''}>${short ? 'แต้มไม่พอ' : r.cost ? 'แลกเลย' : 'ใช้สิทธิ์'}</button>`;
  return `<div class="rw${used ? ' used' : ''}${c ? ' claimed' : ''}">${pic}<b>${r.t}</b><span>${sub}</span>
      <em class="rw-foot"><small>${c ? 'ใช้ได้' : r.cost ? `${num(r.cost)} แต้ม ·` : 'ฟรี ·'} ถึง ${c && r.id === 'family' ? dayTh(30).replace(/^\S+ /, '') : monthEnd()}</small>${btn}</em></div>`;
};

// The NOW packages anyone can buy in the app, on top of (or without) the True / CP rights above. One tap on a plan
// goes straight to the App Store sheet of the Figma "IAP" flow (iap.js's appStoreSheet -> "You're all set."): the
// section is already the plan list, so no Package page in between. Then the plan shows as current, the rest as change-to
const PLAN_ICO = {
  mobile: ico('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>'),
  tv: ico('<rect x="2.5" y="4.5" width="19" height="13" rx="2"/><path d="M8 21h8"/>'),
  sport: ico('<rect x="2.5" y="4.5" width="19" height="13" rx="2"/><path d="M8 21h8"/><circle cx="12" cy="11" r="3.2"/>'),
  duo: ico('<rect x="2" y="6.5" width="14" height="10" rx="1.6"/><rect x="8" y="3" width="14" height="10" rx="1.6"/><path d="M6 20h6"/>'),
};
// special True price: `price` is what True customers pay, `was` the regular price everyone else pays (see `cost`)
const PLANS = [
  { id: 'mobile', name: 'NOW Mobile', price: 79, was: 99, what: 'บันเทิง', where: 'มือถือเท่านั้น', screens: 1 },
  { id: 'tv', name: 'NOW TV', price: 159, was: 199, what: 'บันเทิง', where: 'ทุกอุปกรณ์', screens: 1 },
  { id: 'sport', name: 'NOW TV + Sports', price: 259, was: 299, what: 'บันเทิง + กีฬาทั้งหมด', where: 'ทุกอุปกรณ์', screens: 1, rec: 1, sport: 1 },
  { id: 'duo', name: 'NOW TV + Sports Duo', price: 459, was: 499, what: 'บันเทิง + กีฬาทั้งหมด', where: 'ทุกอุปกรณ์', screens: 2, sport: 1 },
];
// the package you already have: none, or one picked in the demo panel's แพ็กเกจ switch (?plan=mobile|tv|sport|duo)
let MY_PLAN = (() => { const q = new URLSearchParams(location.search).get('plan'); return ['mobile', 'tv', 'sport', 'duo'].includes(q) ? q : null; })();
let NEXT_PLAN = null;
// True Privilege's two cards for True customers: Red (a True number) and Black (a True number + TrueOnline at home).
// Black watches NOW TV free (any bigger plan costs only the difference), earns x3 and books events first; Red gets
// the way up (`blackSec`: add TrueOnline, or link the TrueOnline it already has). Demo panel's บัตร switch, ?card=red|black
const CARD_NAME = { RED: 'Red Card', BLACK: 'Black Card', CP: 'ALL member', VOICE: 'The Voice SIM' };
const CARD_KEY = 'now-cp-card';
let CARD = (() => {
  const q = new URLSearchParams(location.search).get('card');
  let saved = null;
  try { if (q) localStorage.setItem(CARD_KEY, q); saved = localStorage.getItem(CARD_KEY); } catch (e) {}
  return (q || saved) === 'black' ? 'black' : 'red';
})();
const black = () => AS === 'true' && CARD === 'black';
const TOL = { name: 'TrueOnline 1Gbps', price: 599 };
let GRANTED = false;   // NOW TV came with the Black card (dropped again if the demo goes back to Red)
function applyCard() {
  Object.assign(PERSONAS.true.game, CARD === 'black' ? { tier: 'BLACK', mult: 3 } : { tier: 'RED', mult: 2 });
  if (black() && (!MY_PLAN || MY_PLAN === 'mobile')) { MY_PLAN = 'tv'; NEXT_PLAN = null; GRANTED = true; SUB = planOf('tv'); }
  else if (!black() && GRANTED) { MY_PLAN = null; NEXT_PLAN = null; GRANTED = false; SUB = null; }
}
function setCard(c) {
  CARD = c;
  try { localStorage.setItem(CARD_KEY, c); } catch (e) {}
  const u = new URL(location.href);
  if (u.searchParams.has('card')) { u.searchParams.set('card', c); history.replaceState(null, '', u.pathname + u.search); }
  applyCard(); paintAs();
}
const blackPerks = () => [
  [PLAN_ICO.tv, 'ดู NOW TV ฟรี', `ไม่ต้องจ่าย ${baht(planOf('tv').price)}/เดือน`],
  [I.flame, 'แต้ม x3 ทุกครั้งที่ดู', 'ตอนนี้ได้ x2'],
  [I.ticket, 'จองกิจกรรมก่อนใคร', 'ก่อนเปิดให้สมาชิกทั่วไป 48 ชม.'],
];
const bkPerks = () => `<ul class="bk-perks">${blackPerks().map(([i, b, t]) => `<li><i>${i}</i><span><b>${b}</b><small>${t}</small></span></li>`).join('')}</ul>`;
const miniCard = (t, big) => `<span class="bk-card${big ? ' big' : ''}"><i class="pv-chip">${TRUE_MARK}</i><b>${t}</b></span>`;
// Red: Black mentioned once, quietly: one row under the card; the perks and the sign-up live in its sheet
const blackSec = () => `<a class="pv-black" data-black>${miniCard('Black')}
    <span><b>ดู NOW TV ฟรีด้วย Black Card</b><small>สำหรับลูกค้าทรูที่ใช้เน็ตบ้าน TrueOnline</small></span><em>ดูเพิ่ม ›</em></a>`;
// the upgrade: sign up for TrueOnline (pick an install slot, billed with True) or link an existing line; the card turns
// Black at once (no waiting for the install)
function blackSheet(start) {
  let view = start === 'link' ? 'link' : 'offer', slot = 0, how = view;
  const slots = [1, 2, 3].map(d => dayTh(d));
  const views = {
    offer: () => `${miniCard('Black Card', 1)}<h3>อัปเกรดเป็น Black Card</h3><p>ลูกค้าทรูที่ใช้เน็ตบ้าน TrueOnline ได้บัตร Black ทันทีที่สมัคร</p>
      ${bkPerks()}
      <div class="bk-tol"><b>${TOL.name}</b><span>${baht(TOL.price)}/เดือน · ติดตั้งฟรี · รวมในบิลทรู</span></div>
      <button class="pv-cta" data-bk="slot"><b>สมัครและนัดช่างติดตั้ง</b><span>บัตร Black เริ่มใช้ได้ทันที</span></button>
      <button class="pv-cta2" data-bk="link"><b>มี TrueOnline อยู่แล้ว</b><span>เชื่อมบัญชี แล้วเป็น Black Card ทันที</span></button>`,
    slot: () => `<h3>เลือกวันติดตั้ง</h3><p>${TOL.name} · ${baht(TOL.price)}/เดือน · ช่างโทรหาก่อนเข้าบ้าน</p>
      <div class="bk-slots">${slots.map((d, i) => `<button class="${i === slot ? 'on' : ''}" data-slot="${i}"><b>${d}</b><small>${['09:00–12:00', '13:00–17:00', '09:00–12:00'][i]}</small></button>`).join('')}</div>
      <dl class="ev-dl"><div><dt>ที่อยู่ติดตั้ง</dt><dd>ตามที่อยู่ในบิลทรู</dd></div><div><dt>ค่าบริการ</dt><dd>${baht(TOL.price)}/เดือน เริ่มหลังติดตั้ง</dd></div></dl>
      <button class="pv-cta" data-bk="done"><b>ยืนยันสมัคร</b><span>เรียกเก็บรวมในบิลทรูรายเดือน</span></button>`,
    link: () => `${miniCard('Black Card', 1)}<h3>เชื่อมบัญชี TrueOnline</h3><p>พบเน็ตบ้านทรูในชื่อเดียวกับเบอร์นี้</p>
      <dl class="ev-dl"><div><dt>บัญชี</dt><dd>TrueOnline ••• 4821</dd></div><div><dt>แพ็กเกจ</dt><dd>${TOL.name}</dd></div></dl>
      <button class="pv-cta" data-bk="done"><b>ยืนยันเชื่อมบัญชี</b><span>เป็น Black Card ทันที</span></button>`,
    done: () => `${miniCard('Black Card', 1)}<p class="ev-done bk-done">${I.check}คุณเป็น Black Card แล้ว</p><h3>ยินดีต้อนรับสู่ Black</h3>
      <p>${how === 'slot' ? `ช่างติดตั้ง ${slots[slot]} · ` : ''}NOW TV เปิดให้ดูฟรีแล้ว แต้มจากการดูเป็น x3 ตั้งแต่วันนี้</p>
      <button class="pv-cta" data-bk="close"><b>เริ่มใช้สิทธิ์ Black</b></button>`,
  };
  sheet(`<div class="ev-sh bk-sh">${views[view]()}</div>`, (e, sh) => {
    const box = sh.querySelector('.bk-sh'), sl = e.target.closest('[data-slot]'), b = e.target.closest('[data-bk]');
    if (sl) { slot = +sl.dataset.slot; box.innerHTML = views.slot(); return; }
    if (!b) return;
    if (b.dataset.bk === 'close') { sh.remove(); privEl().scrollTop = 0; return; }
    if (b.dataset.bk === 'done') { setCard('black'); box.classList.add('flip'); }
    else how = b.dataset.bk;
    view = b.dataset.bk; box.innerHTML = views[view]();
  });
}
   // a downgrade waits for the next renewal
const RENEW_IN = 23;    // days to the next renewal, for the demo
const planOf = id => PLANS.find(p => p.id === id);
// the True price is for True customers only (True postpaid and The Voice SIM, a True number); everyone else pays the
// regular price and sees what a True number would save them
const trueCust = () => AS === 'true' || AS === 'sim';
const cost = p => black() ? Math.max(0, p.price - planOf('tv').price) : trueCust() ? p.price : p.was;
const priceTag = p => black() ? `<s>${baht(p.price)}</s>${cost(p) ? baht(cost(p)) : 'ฟรี'}` : trueCust() ? `<s>${baht(p.was)}</s>${baht(p.price)}` : `<i class="plan-tp">ลูกค้าทรู ${baht(p.price)}</i>${baht(p.was)}`;
const tier = id => PLANS.findIndex(p => p.id === id);
// what moving up adds, in the user's words: the gap between two plans, not a feature list
function gains(from, to) {
  const g = [];
  if (to.what !== from.what) g.push('กีฬาทั้งหมด');
  if (from.where !== to.where) g.push('ดูบนทีวี');
  if (to.screens > from.screens) g.push(`ดู ${to.screens} จอ`);
  return g;
}
// ของฉัน: what this account has, in one calm block. With a package it's one row (what it covers, when it renews) and
// เปลี่ยน opens the other plans in a sheet, upgrades first; without one the plans sit inline as tickets to pick from.
// The rights from True / CP / SIM fold underneath, so paying for NOW and being a member read as one answer
const planTicket = p => `<a class="rw plan${p.rec ? ' rec' : ''}" data-buy-plan="${p.id}">
    <span class="plan-top"><i class="rw-ico">${PLAN_ICO[p.id]}</i>${p.rec ? '<em>แนะนำ</em>' : ''}</span>
    <b>${p.name}</b><span>${p.what}<br>${p.where} · ${p.screens} จอ</span>
    <em class="rw-foot"><strong>${priceTag(p)}<small>/เดือน</small></strong><button>สมัคร</button></em></a>`;
const dealLine = () => `<p class="plan-deal">${I.crown}${trueCust() ? 'ราคาพิเศษสำหรับลูกค้าทรู ทุกแพ็กเกจ' : 'ลูกค้าทรูจ่ายถูกกว่า สูงสุด ฿40/เดือน'}</p>`;
// What you have, small and tucked under the membership card as one tray: the package as one row (name, price, renewal,
// เปลี่ยน; a pending downgrade in amber) and สิทธิ์ของฉัน folded to one row
function mineSec() {
  const mine = planOf(MY_PLAN), next = planOf(NEXT_PLAN);
  const plan = mine ? `<div class="tray-plan"><i>${PLAN_ICO[mine.id]}</i>
      <span><b>${mine.name}</b><small>${black() && !cost(mine) ? 'ฟรีด้วย Black Card' : `${trueCust() ? `<s>${baht(black() ? mine.price : mine.was)}</s> ` : ''}${baht(cost(mine))}/เดือน${black() ? ' · ส่วนลด Black' : ''} · ต่ออายุ ${dayTh(RENEW_IN).replace(/^\S+ /, '')}`}</small>
        ${next ? `<small class="tray-next">จากนั้นเปลี่ยนเป็น ${next.name} ${baht(cost(next))}/เดือน</small>` : ''}</span>
      <button data-plan-change>เปลี่ยน</button></div>` : '';
  return `<div class="pv-tray">${plan}${entitlements()}${walletRow()}</div>`;
}
// Everything claimed, in one place: the cinema ticket, coupons, codes, booked event and tour seats. Each item reopens
// its own sheet (QR, barcode, code); soonest first, used ones under ประวัติ. The extra screens are a right (สิทธิ์ของฉัน),
// not something to show at a counter, so they're left out
const WALLET_NOTE = 'เก็บไว้ใน ตั๋วและคูปองของฉัน';
function walletItems() {
  const end = daysLeft(), kind = r => r.id === 'movie' ? 'QR' : r.id === 'tmn' ? 'โค้ด' : 'บาร์โค้ด';
  const rw = REWARDS.filter(r => r.id !== 'family' && (CLAIMED.has(r.id) || r.id === 'mission'))
    .map(r => ({ at: `data-use="${r.id}"`, ico: r.logo ? `<i class="rw-logo${r.icon ? ' icon' : ''}"><img src="/img/cp/${r.logo}" alt=""></i>` : `<i class="rw-ico">${r.i}</i>`,
      t: r.t, s: USED.has(r.id) ? r.s : `ใช้ได้ถึง ${monthEnd()}`, when: monthEnd(), k: kind(r), days: end, used: USED.has(r.id) }));
  const ev = EVENTS.filter(e => BOOKED.has(e.id)).map(e => {
    const pic = eventPic(e, SHELVES);
    return { at: `data-ticket="${e.id}"`, ico: `<i class="wl-pic">${pic ? `<img src="${esc(pic)}" alt="">` : I.ticket}</i>`,
      t: e.t, s: `${evWhen(e)} · ${BOOKED.get(e.id).n} ที่`, when: dayTh(e.days).replace(/^\S+ /, ''), k: 'QR', days: e.days };
  });
  const tour = [...VH.tickets].map(i => ({ at: `data-tour="${i}"`, ico: `<i class="rw-ico">${I.ticket}</i>`,
    t: `The Voice ทัวร์ ${VOICE_TOUR[i][0]}`, s: `${dayTh(VOICE_TOUR[i][2])} · 18:00 น.${VH.front.has(i) ? ' · แถวหน้า' : ''}`, when: dayTh(VOICE_TOUR[i][2]).replace(/^\S+ /, ''), k: 'QR', days: VOICE_TOUR[i][2] }));
  return [...rw, ...ev, ...tour].sort((a, b) => a.days - b.days);
}
function walletRow() {
  const all = walletItems(), ready = all.filter(x => !x.used);
  return `<a class="tray-wallet" data-wallet><i>${I.ticket}</i>
      <span><b>ตั๋วและคูปองของฉัน</b><small>${ready.length ? `${ready.length} รายการพร้อมใช้ · ใกล้สุด ${ready[0].when}` : 'ของที่แลกหรือจองจะเก็บไว้ที่นี่'}</small></span>
      <span class="wl-go">›</span></a>`;
}
function walletSheet() {
  const all = walletItems(), ready = all.filter(x => !x.used), used = all.filter(x => x.used);
  const item = x => `<a class="wl-item${x.used ? ' used' : ''}" ${x.at}>${x.ico}<span><b>${x.t}</b><small>${x.s}</small></span><em>${x.used ? 'ใช้แล้ว' : x.k}</em></a>`;
  sheet(`<div class="wl-sh"><h3>ตั๋วและคูปองของฉัน</h3>
      <p>${ready.length ? 'แตะเพื่อแสดง QR หรือบาร์โค้ดที่เคาน์เตอร์' : 'ยังไม่มีรายการ'}</p>
      ${ready.length ? `<div class="wl-list">${ready.map(item).join('')}</div>`
        : `<button class="pv-cta2" data-wl-rewards><b>ดูรางวัลเดือนนี้</b><span>แลกแล้วจะเก็บไว้ที่นี่</span></button>`}
      ${used.length ? `<details class="wl-past"><summary>ประวัติ · ${used.length} รายการ${CHEV}</summary><div class="wl-list">${used.map(item).join('')}</div></details>` : ''}
    </div>`, (e, sh) => {
    const t = e.target, at = sel => t.closest(sel);
    if (at('[data-wl-rewards]')) { sh.remove(); return privEl().querySelector('.pv-now').scrollIntoView({ behavior: 'smooth' }); }
    const u = at('[data-use]'), tk = at('[data-ticket]'), to = at('[data-tour]');
    if (!u && !tk && !to) return;
    sh.remove();
    if (u) return useReward(u);
    if (tk) return ticketSheet(tk.dataset.ticket);
    tourSheet(+to.dataset.tour);
  });
}
// no package yet: the plans at the True price, straight under the card (mineSec keeps only what you already have)
const planSec = () => `<section class="pv-sec pv-plans">
    <h2>แพ็กเกจ NOW<small>ยังไม่มีแพ็กเกจ</small></h2>${dealLine()}
    <div class="row">${PLANS.map(planTicket).join('')}</div>
  </section>`;
// the other plans as rows: upgrades with what each adds and + the difference a month, then the cheaper ones quieter
function planSheet() {
  const mine = planOf(MY_PLAN);
  const plans = PLANS.filter(p => !(black() && p.id === 'mobile'));
  const ups = plans.filter(p => tier(p.id) > tier(MY_PLAN)), best = ups.find(p => p.rec) || ups[0];
  const opt = p => {
    const up = tier(p.id) > tier(MY_PLAN), wait = p.id === NEXT_PLAN;
    return `<${wait ? 'div' : 'a'} class="plan-opt${up ? '' : ' down'}${p === best ? ' rec' : ''}"${wait ? '' : ` data-buy-plan="${p.id}"`}>
      <i class="rw-ico">${PLAN_ICO[p.id]}</i>
      <span class="plan-opt-t"><b>${p.name}${p === best ? '<em>แนะนำ</em>' : ''}</b>
        ${up ? `<small class="plan-gain">+ ${gains(mine, p).join(' · ')}</small>` : `<small>${p.what} · ${p.where} · ${p.screens} จอ</small>`}</span>
      <span class="plan-opt-p">${wait ? `<i class="plan-on">เริ่ม ${dayTh(RENEW_IN).replace(/^\S+ /, '')}</i>`
        : `<strong>${up ? '+' : ''}${baht(up ? cost(p) - cost(mine) : cost(p))}<small>/ด.</small></strong><small>${up ? 'อัปเกรด' : 'เปลี่ยน'}</small>`}</span>
    </${wait ? 'div' : 'a'}>`;
  };
  sheet(`<h3>เปลี่ยนแพ็กเกจ</h3><p>ตอนนี้ ${mine.name} ${cost(mine) ? `${baht(cost(mine))}/เดือน` : 'ฟรีด้วย Black Card'} · อัปเกรดเริ่มทันที เปลี่ยนเป็นแพ็กเกจที่ถูกกว่าเริ่มรอบถัดไป</p>
    ${dealLine()}
    <div class="plan-opts">${[...ups, ...plans.filter(p => tier(p.id) < tier(MY_PLAN)).reverse()].map(opt).join('')}</div>`,
    (e, sh) => { const b = e.target.closest('[data-buy-plan]'); if (b) { sh.remove(); buyPlan(b.dataset.buyPlan); } });
}
// buying, upgrading and downgrading all confirm in the App Store sheet (Figma IAP); Apple's rules: an upgrade starts
// now and the unused part of this month is refunded pro rata, a downgrade starts at the next renewal
function buyPlan(id, after) {
  const plan = planOf(id), mine = planOf(MY_PLAN), up = mine && cost(plan) > cost(mine), down = mine && !up;
  const renew = new Date(Date.now() + RENEW_IN * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  appStoreSheet({ ...plan, price: cost(plan) }, () => {
    if (down) NEXT_PLAN = plan.id; else { MY_PLAN = plan.id; NEXT_PLAN = null; }
    SUB = planOf(MY_PLAN);   // iap.js: a free user can now play
    paintAs();
    if (after) return after();
    const sec = document.querySelector('#priv .plan-cur');
    if (sec) sec.scrollIntoView({ block: 'center' });
  }, mine && {
    label: up ? 'Upgrade' : 'Downgrade',
    start: down ? renew : null,
    note: up ? `Upgrading from ${mine.name}. Your new plan starts now and you'll get a prorated refund for the rest of your current period.`
      : `Your ${mine.name} plan continues until ${renew}, then changes to ${plan.name}.`,
  });
}
applyCard();   // after planOf exists: a saved Black card grants NOW TV
if (MY_PLAN) SUB = planOf(MY_PLAN);
// Upgrade where the need is: a NOW Mobile / NOW TV subscriber who taps sport (a live match, a sport title) gets the
// upgrade right there instead of a dead end – what this match needs, the extra a month, and one tap to the App Store
// sheet, after which the match plays. Every play in app.js goes through nowPlayer, so wrapping it covers home, the
// live page and the detail page
const isSport = d => d.type === 'tvs-live' || d.kind === 'sport' || (d.genres || []).includes('sports') || /กีฬา|sport|ฟุตบอล|football/i.test(`${d.shelf || ''} ${d.cat || ''}`);
const playBase = nowPlayer;
nowPlayer = d => {
  const mine = planOf(MY_PLAN);
  return mine && !mine.sport && isSport(d) ? sportUpsell(d) : playBase(d);
};
// the detail page of a sport title or a match that hasn't started: a line under its button says it needs the sport
// package and opens the same upsell, so the reminder isn't set for a match they can't watch
const detailBase = detailHtml;
detailHtml = (d, more) => {
  const html = detailBase(d, more), mine = planOf(MY_PLAN), to = PLANS.find(p => p.sport && p.rec);
  if (!mine || mine.sport || !isSport(d)) return html;
  return html.replace(/(<\/a>|<\/button>)(\s*(?:<p class="dt-note">[^<]*<\/p>)?\s*)(?=(?:<p class="dt-genre"|<p class="dt-syn"|<div class="dt-acts"))/,
    `$1$2<a class="dt-up" data-up-detail>${I.lock}<span>ต้องใช้แพ็กเกจกีฬา</span><b>อัปเกรด +${baht(cost(to) - cost(mine))} ›</b></a>`);
};
document.querySelector('.phone').addEventListener('click', e => {
  if (!e.target.closest('[data-up-detail]')) return;
  const dt = document.querySelector('.phone > .detail');
  if (dt && dt.dt) sportUpsell(dt.dt);
});
// a sheet's header picture: whole, over a blurred copy of itself, so a portrait poster in the wide frame keeps its
// logo and faces (a crop cut them)
const upPic = src => src ? `<span class="up-pic"><img class="up-bg" src="${esc(src)}" alt=""><img class="up-fg" src="${esc(src)}" alt=""></span>` : '';
function sportUpsell(d) {
  const mine = planOf(MY_PLAN), to = PLANS.find(p => p.sport && p.rec), pic = d.land || d.poster || d.img || '';
  const live = d.type === 'tvs-live' && (!d.start || d.start <= Date.now());
  sheet(`${upPic(pic)}
    <span class="up-kicker">${live ? '<i class="live"></i>กำลังถ่ายทอดสด' : d.type === 'tvs-live' && d.start ? `เริ่ม ${new Date(d.start).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.` : 'กีฬา'}</span>
    <h3>${esc(d.t || 'แมตช์นี้')}</h3>
    <p>อยู่ในแพ็กเกจกีฬา · ${mine.name} ของคุณยังไม่รวม</p>
    <button class="pv-cta" data-up-go><b>อัปเกรดเป็น ${to.name} +${baht(cost(to) - cost(mine))}/เดือน</b><span>เพิ่ม ${gains(mine, to).join(' · ')} · ${live ? 'ดูแมตช์นี้ต่อได้ทันที' : d.type === 'tvs-live' ? 'พร้อมดูเมื่อแมตช์เริ่ม' : 'ดูได้ทันที'}</span></button>`,
    (e, sh) => { if (e.target.closest('[data-up-go]')) { sh.remove(); buyPlan(to.id, () => {
      const dt = document.querySelector('.phone > .detail');
      if (dt && dt.paint) dt.paint(true);   // its upgrade line goes
      if (!live && d.type === 'tvs-live') return;   // not on yet: the detail page's reminder takes over
      playBase(d);
    }); } });
}
// the demo panel's แพ็กเกจ switch: what the user already has
function setPlan(id) {
  MY_PLAN = id || null; NEXT_PLAN = null; SUB = planOf(MY_PLAN) || null;
  const u = new URL(location.href);
  if (u.searchParams.has('plan')) { id ? u.searchParams.set('plan', id) : u.searchParams.delete('plan'); history.replaceState(null, '', u.pathname + u.search); }
  paintAs();
}
// The tab answers three things in order: what I have (card, ของฉัน), what I can use now (rewards and events, right
// under the points that pay for them), how to get more (one earn section: quests with the weekly mission first,
// check-in, watching, the group's shops). Then the titles membership opens, as one rail (True Exclusive and free titles; no early access, which NOW won't have). Non-members get one pitch,
// on the card; the sections below show what they'd get, locked
function privilege(shelves) {
  if (AS === 'true' && WELCOME) return welcomePage();
  if (AS === 'true' && !LINKED) return onboardPage();
  return GAME() ? memberPage(shelves) : nonTruePage(shelves);
}

// ---------- first run for a True customer: the number is found on the network, they allow NOW to use it, confirm it
// with an SMS code, see what they now have, and from then on the tab opens on the member page. LINKED is remembered
// per browser; the demo panel's เบอร์ทรู switch (?linked=0|1) resets it ----------
const LINKED_KEY = 'now-cp-linked';
let LINKED = (() => {
  const q = new URLSearchParams(location.search).get('linked');
  try { if (q) localStorage.setItem(LINKED_KEY, q); return (q || localStorage.getItem(LINKED_KEY)) === '1'; } catch (e) { return q === '1'; }
})();
let OB = 'detect', WELCOME = false, NOTIFY = true;
const fmtNum = n => n.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');
const onboardPage = () => OB === 'detect'
  ? `<section class="ob ob-detect"><i class="ob-mark"><img src="/img/cp/true.png" alt=""></i>
      <h2>กำลังตรวจสอบเบอร์ของคุณ</h2><p>ผ่านเครือข่ายทรูมูฟ เอช ไม่ต้องกรอกอะไร</p><span class="vf-spin"></span></section>`
  : `<section class="ob ob-found">
      <span class="ob-k">${I.check}พบเบอร์ทรูของคุณ</span>
      <div class="ob-num"><i class="ob-mark"><img src="/img/cp/true.png" alt=""></i><span><b>${fmtNum(ACCOUNT.mobile)}</b>ทรูมูฟ เอช รายเดือน</span><em>ลูกค้าทรู</em></div>
      <h2>รับสิทธิ์ลูกค้าทรูบน NOW</h2>
      <ul class="ob-get">${['True Exclusive ทุกเรื่อง ไม่มีโฆษณา', 'รางวัลทุกเดือน ตั๋วหนังฟรี จอเพิ่มให้คนในบ้าน', 'แต้ม x2 ทุกครั้งที่ดู'].map(t => `<li>${I.check}${t}</li>`).join('')}</ul>
      <div class="ob-perm">
        <b>อนุญาตให้ TrueVisions NOW</b>
        <span>${I.check}ใช้เบอร์และแพ็กเกจทรูของคุณ เพื่อเปิดสิทธิ์</span>
        <span>${I.check}สะสมและใช้ TruePoint ในบัญชีนี้</span>
        <label class="ob-opt"><span>แจ้งเตือนรางวัลและภารกิจใหม่<small>ไม่บังคับ</small></span><button class="ob-tog${NOTIFY ? ' on' : ''}" data-ob-notify aria-label="แจ้งเตือน"><i></i></button></label>
      </div>
      <button class="pv-cta" data-ob-allow><b>อนุญาตและรับสิทธิ์</b><span>ยืนยันด้วยรหัส SMS อีกขั้นเดียว</span></button>
      <button class="vf-link ob-other" data-verify>ไม่ใช่เบอร์ของฉัน</button>
      <p class="ob-fine">ยกเลิกการเชื่อมได้ทุกเมื่อที่ โปรไฟล์ › สิทธิ์ลูกค้าทรู · <u>นโยบายความเป็นส่วนตัว</u></p>
    </section>`;
// what they have now: their card (the TruePoint they already had comes with them) and what's ready
const welcomePage = () => `<section class="ob ob-welcome">
    <span class="ob-k">${I.check}เชื่อมเบอร์แล้ว</span>
    <h2>ยินดีต้อนรับสู่ True Privilege</h2>
    <div class="ob-card">${card().replace(/\s*<a class="pv-exp"[\s\S]*?<\/a>/, '')}</div>
    <p class="ob-note">แต้ม TruePoint ที่คุณมีอยู่ ใช้บน NOW ได้แล้ว</p>
    <ul class="ob-ready">
      <li><i>${I.gift}</i><span><b>รางวัลเดือนนี้ ${REWARDS.filter(r => can(r.need) && !USED.has(r.id)).length} รายการ</b>ตั๋วหนังฟรี จอเพิ่ม กาแฟ All Café</span></li>
      <li><i>${I.crown}</i><span><b>True Exclusive ปลดล็อกแล้ว</b>ดูทุกเรื่อง ไม่มีโฆษณา</span></li>
      <li><i>${I.play}</i><span><b>แต้ม x2 เริ่มนับวันนี้</b>ดูวันละ 2 ชม. รับสูงสุด 150 แต้ม</span></li>
    </ul>
    <button class="pv-cta" data-ob-start><b>เริ่มใช้สิทธิ์</b><span>ภารกิจแรก: กาแฟ All Café ฟรี</span></button>
  </section>`;
const privEl = () => document.getElementById('priv');
const repaintPriv = () => { privEl().innerHTML = privilege(SHELVES); privEl().scrollTop = 0; };
// the tab was opened (or the persona switched) while the number isn't linked: detect it, then show what was found
function startOnboard() {
  if (AS !== 'true' || LINKED || WELCOME || !SHELVES.length) return;
  OB = 'detect'; repaintPriv();
  setTimeout(() => { if (AS === 'true' && !LINKED && OB === 'detect') { OB = 'found'; repaintPriv(); } }, 800);
}
function setLinked(on) {
  LINKED = on; WELCOME = false; OB = 'detect';
  try { localStorage.setItem(LINKED_KEY, on ? '1' : '0'); } catch (e) {}
  const u = new URL(location.href);
  if (u.searchParams.has('linked')) { u.searchParams.set('linked', on ? '1' : '0'); history.replaceState(null, '', u.pathname + u.search); }
  paintAs();
  if (!privEl().hidden) startOnboard();
}
// a quest, prize first: what you win, how, and how far along
const questRow = (q, g) => `<a ${q.scan ? 'data-scan' : q.mission && !MISSION.done ? 'data-mission' : ''}>
    ${q.logo ? `<i class="q-ico logo">${q.mission && MISSION.done ? I.check : `<img src="/img/cp/${q.logo}" alt="">`}</i>` : `<i class="q-ico">${q.i}</i>`}
    <span class="q-body"><b>${q.r}</b><small>${q.t}</small><span class="pv-bar"><i style="width:${q.mission ? pct(MISSION.at, EP_MIN) : pct(q.n, q.of)}"></i></span></span>
    <span class="q-side"><small>${q.mission ? MISSION.done ? 'สำเร็จแล้ว' : `เหลือ ${EP_MIN - MISSION.at} นาที` : `${q.n}/${q.of}`}</small></span></a>`;

// True (and the club's CP / SIM members): what I have, then what's on. The card with the package and rights tucked
// under it, rewards to use now, events before the seats go, today's game (check-in, watch meter, the x2 rail: what
// to watch to fill it), then
// this week's quests, ending on the partner shops as the quests' last row.
// CP and SIM members, in the club but not on True, get one card on what moving adds.
function memberPage(shelves) {
  const g = GAME(), ready = REWARDS.filter(r => can(r.need) && !USED.has(r.id)).length;
  const by = kind => shelves.find(s => s.kind === kind && s.items && s.items.length);
  const orig = (by('only_now_shelf') || { items: [] }).items.filter(it => it.poster).slice(0, 4);
  // no exclusive titles yet: the rail is this week's picks that earn double points, open to anyone who can play them
  const x2 = it => `<a class="poster" ${/voice/i.test(it.t) ? 'data-voice' : txHref(it)}>${ciTag('แต้ม x2')}${img(it.poster, it.t, 320)}</a>`;
  const titles = [...(RAIL ? RAIL.items.slice(0, 4) : []), ...orig].map(x2);
  const noPlan = !planOf(MY_PLAN);
  const today = earnedBy(g.watched, g.mult) + (g.today > 0 ? CHECKIN[g.today - 1] : 0);
  return `${card(mineSec())}
    ${AS === 'true' && !black() ? blackSec() : ''}
    ${noPlan ? planSec() : ''}
    <section class="pv-sec pv-now">
      <h2>รางวัลเดือนนี้<small><b>${ready}</b> รายการพร้อมใช้</small></h2>
      <div class="pv-list pv-rewards">${REWARDS.map(reward).join('')}</div>
    </section>
    <section class="pv-sec pv-events-sec">
      <h2>กิจกรรมเฉพาะสมาชิก<small>${black() ? 'Black จองก่อนใคร' : 'ที่นั่งจำกัด'}</small></h2>
      <div class="pv-list pv-events">${EVENTS.map(e => eventCard(e, shelves)).join('')}</div>
    </section>
    <section class="pv-sec pv-earn pv-today">
      <h2>วันนี้<small>ได้แล้ว <b>${today}</b> แต้ม</small></h2>
      <section class="pv-sub">
        <h3>เช็กอินครบ 7 วัน รับกล่องสุ่ม<small>${I.flame}ต่อเนื่อง <b data-streak>${g.streak}</b> วัน</small></h3>
        <div class="pv-checkin">${checkins(g)}</div>
      </section>
      ${watchMeter(g)}
      ${titles.length ? `<section class="pv-sub pv-rail"><h3>ดูเรื่องนี้ได้แต้ม x2<small>ถึงวันอาทิตย์</small></h3><div class="row">${titles.join('')}</div></section>` : ''}
    </section>
    <section class="pv-sec pv-earn pv-week">
      <h2>สัปดาห์นี้<small>รีเซ็ตในอีก 3 วัน</small></h2>
      <div class="pv-quests">${QUESTS.map(q => questRow(q, g)).join('')}
        <a class="q-more" data-more-quests><i class="q-ico">${I.bag}</i><span class="q-body"><b>แต้มจากร้านในเครือ</b><small>7-Eleven, TrueMoney, True Shop</small></span><em>›</em></a></div>
    </section>
    ${AS === 'true' ? '' : `<a class="pv-move" data-join-sheet data-club data-need="2" data-t="True Exclusive"><span><b>ย้ายมาทรู รับแต้ม x2</b>และ True Exclusive ทุกเรื่อง จอเพิ่มให้คนในบ้าน</span><em>ดูวิธี ›</em></a>`}`;
}
// the partner shops: ways to earn that aren't tasks, out of the way
function questsSheet() {
  sheet(`<div class="ev-sh qs-sh"><h3>แต้มจากร้านในเครือ</h3>
      <div class="pv-cp">${CP.map(p => `<a><i class="${p.mark ? 'mark' : 'icon'}"><img src="/img/cp/${p.mark || p.icon}" alt=""></i>
        <span><b>${esc(p.t)}</b>${esc(p.k)}</span><em>${p.a}</em></a>`).join('')}</div></div>`);
}

// Not True: one message and its steps, not the member page under locks. Paying for NOW without switching comes last.
// No exclusive titles yet, so the non-True page sells what a True number gets today: the perks as three tickets fanned
// like posters (the True price in the middle), and their monthly value added up from parts anyone can check
const NT_SAVE = Math.max(...PLANS.map(p => p.was - p.price));
const NT_VALUE = [['จอเพิ่ม', 100], ['ส่วนลด', NT_SAVE], ['กาแฟ', 25]];
const NT_PERKS = [
  { i: '<img src="/img/cp/7eleven.svg" alt="">', b: 'กาแฟฟรี', s: 'All Café', h: 'รับกาแฟ All Café ฟรี' },
  { ci: true, k: 'ราคาลูกค้าทรู', b: `-฿${NT_SAVE}`, s: 'ทุกเดือน แพ็กเกจ NOW', h: `จ่ายแพ็กเกจ NOW ถูกลง ฿${NT_SAVE}/เดือน` },
  { i: I.play, b: 'แต้ม x2', s: 'ทุกครั้งที่ดู', h: 'รับแต้ม x2 ทุกครั้งที่ดู' },
];
// What not being True costs, dated: what True customers get this month with real limits
// (seats left from `EVENTS`, the month-end cut-off), who just claimed something (`NT_CLAIMS`, a rotating line) and
// the move bonus with its deadline. Limits are the club's own (seats, month end), never a fake timer
const NT_BONUS = 500;
const NT_CLAIMS = [
  ['คุณ ป***ย์', 'รับกาแฟ All Café ฟรี'], ['คุณ ส***า', 'จองที่ The Voice ไลฟ์ในสตูดิโอ 2 ที่'], ['คุณ ก***ร', 'รับตั๋วหนังฟรี'],
  ['คุณ น***ท', 'ได้ 150 แต้มจากการดู'], ['คุณ ม***ี', 'เพิ่มจอให้คนในบ้านฟรี'], ['คุณ อ***ค', 'แลกคูปองลด 50 บาท'],
];
let ntClaim = 0;
const daysLeft = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate() - n.getDate(); };
const ntClaimLine = () => { const [who, what] = NT_CLAIMS[ntClaim % NT_CLAIMS.length]; return `<b>${who}</b> ${what}<small>เมื่อสักครู่</small>`; };
// who each row is for: most open with free ALL member too, so the page doesn't undersell its easiest step
const ntWho = need => need === 2 ? 'เฉพาะลูกค้าทรู' : 'ทรู · ALL member';
// One lead step per persona, right under the hero so it's on the first screen: a NOW account with no package may well
// be True already (verify first); an AIS number can't verify, so ALL member leads and the move is the big upgrade.
// The other steps follow the month's list
const ntSteps = () => {
  const s = {
    verify: lead => `<a class="nt-step${lead}" data-verify><span><b>เป็นลูกค้าทรูอยู่แล้ว?</b>ยืนยันเบอร์ใน 1 นาที แล้วดูได้ทันที</span><em class="${lead ? 'w' : ''}">ยืนยัน</em></a>`,
    cp: lead => `<a class="nt-step${lead}" data-join="cp"><span><b>เริ่มฟรีกับ ALL member</b>รับตั๋วหนังฟรี สะสมแต้ม และกิจกรรมสมาชิกทันที</span><em class="${lead ? 'w' : ''}">สมัครฟรี</em></a>`,
    move: lead => `<a class="nt-step bonus${lead}" data-join="true"><i class="nt-bonus">${I.gift}ย้ายภายใน ${monthEnd()} รับ ${num(NT_BONUS)} แต้มต้อนรับ · อีก ${daysLeft()} วัน</i><span><b>ย้ายมาทรู เบอร์เดิม</b>ได้ทุกสิทธิ์ รอบฉายพิเศษ และแพ็กเกจ NOW ถูกลง ฿20/เดือน</span><em class="ci">ย้ายออนไลน์</em></a>`,
  };
  const order = AS === 'ais' ? ['cp', 'move'] : ['verify', 'cp', 'move'];
  return { lead: s[order[0]](' lead'), rest: order.slice(1).map(k => s[k]('')).join('') };
};
function nonTruePage(shelves) {
  const movie = REWARDS.find(r => r.id === 'movie'), steps = ntSteps();
  const evRow = e => {
    const pic = eventPic(e, shelves || []), tag = e.seats > 0
      ? `<em class="hot">เหลือ ${e.seats} ที่</em><small>อีก ${e.days} วัน</small>`
      : `<em>เต็มแล้ว</em><small>จองหมดใน 2 วัน</small>`;
    return `<a class="nt-row" data-join-sheet data-club data-need="${e.need}" data-t="${esc(e.t)}" data-h="${esc(`จองที่ ${e.kind} ${e.t}`)}"${pic ? ` data-img="${esc(pic)}"` : ''}>
        <span class="nt-thumb">${pic ? `<img src="${esc(pic)}" alt="">` : ''}${lockMark}</span>
        <span class="nt-what"><b>${e.t}</b><small>${e.kind} · ${ntWho(e.need)}</small></span><span class="nt-tag">${tag}</span></a>`;
  };
  return `<section class="nt">
      <div class="nt-posters">${[NT_PERKS[0], NT_PERKS[1], NT_PERKS[2]].map((k, i) => `<a class="nt-p nt-perk p${[1, 0, 2][i]}${k.ci ? ' ci' : ''}" data-join-sheet data-club data-need="2" data-t="${esc(k.b)}" data-h="${esc(k.h)}">
        ${k.k ? `<small class="nt-perk-k">${k.k}</small>` : `<span class="nt-perk-i">${k.i}</span>`}<b>${k.b}</b><small>${k.s}</small><i class="nt-perk-cut"></i><em>TRUE PRIVILEGE</em></a>`).join('')}</div>
      <h2>เบอร์ทรูได้มากกว่าบน NOW</h2>
      <p class="nt-val">${NT_VALUE.map(([t, v]) => `<span>${t} ${baht(v)}</span>`).join('')}</p>
      <p>รวมมูลค่ากว่า <b>${baht(NT_VALUE.reduce((t, [, v]) => t + v, 0))}</b>/เดือน</p>
      <span class="nt-proof"><i class="live"></i>ลูกค้าทรู <b data-watching>${num(watching)}</b> คนกำลังดูอยู่ตอนนี้</span>
    </section>
    <section class="nt-steps nt-first">${steps.lead}</section>
    <section class="nt-month">
      <h3>สิทธิ์สมาชิกเดือนนี้</h3>
      <a class="nt-row" data-join-sheet data-club data-need="${movie.need}" data-t="${esc(movie.t)}" data-h="${esc(`รับ${movie.t}`)}">
        <span class="nt-thumb ic">${movie.i}${lockMark}</span>
        <span class="nt-what"><b>${movie.t}</b><small>โรงภาพยนตร์ · ${ntWho(movie.need)}</small></span><span class="nt-tag"><em class="hot">หมดสิทธิ์ ${monthEnd()}</em><small>ไม่สะสมไปเดือนหน้า</small></span></a>
      ${EVENTS.map(evRow).join('')}
      <p class="nt-ticker" data-ticker><i class="live"></i><span>${ntClaimLine()}</span></p>
    </section>
    <section class="nt-steps">${steps.rest}
    </section>
    <section class="nt-plans"><h3>แพ็กเกจ NOW ไม่ต้องย้ายค่าย</h3>
      ${dealLine()}<div class="row">${PLANS.map(planTicket).join('')}</div>
    </section>`;
}

function watchMeter(g) {
  const mult = g ? g.mult : 2, min = g ? g.watched : 0;
  const note = !g ? '' : mult > 1 ? `<small class="wm-x">${black() ? 'Black Card รับ x3' : 'ลูกค้าทรูรับ x2'}</small>` : '<small>ย้ายมาทรูรับ x2</small>';
  return `<section class="pv-sub">
      <h3>รับสูงสุด ${earnedBy(WATCH_MAX, mult)} แต้มวันนี้${note}</h3>
      <details class="pv-meter wm-fold">
        <summary><span class="wm-top"><span><b data-min>${min}</b> นาทีวันนี้</span><span>ได้แล้ว <b data-earned>${earnedBy(min, mult)}</b> / ${earnedBy(WATCH_MAX, mult)} แต้ม</span></span>${CHEV}
          <i class="wm-mini"><i data-mini style="width:${pct(earnedBy(min, mult), earnedBy(WATCH_MAX, mult))}"></i></i></summary>
        <div class="wm-track"><i class="wm-fill" data-fill style="width:${watchPos(min)}"></i>
          ${WATCH.map(([m, p]) => `<span class="wm-stop${min >= m ? ' hit' : ''}" data-stop="${m}" style="left:${watchPos(m)}"><em>+${p * mult}</em><i></i><small>${m < 60 ? `${m} นาที` : `${m / 60} ชม.`}</small></span>`).join('')}
        </div>
        ${g ? `<p class="wm-reset${min >= WATCH_MAX ? ' done' : ''}" data-reset>${wmReset(g)}</p>
        <button class="wm-sim" data-watch${min >= WATCH_MAX ? ' hidden' : ''}>${I.play}จำลองการดู 15 นาที<small>เดโม</small></button>` : '<p class="wm-reset">' + I.clock + 'นับใหม่ทุกวันตอนเที่ยงคืน</p>'}
      </details>
    </section>`;
}
// The meter is daily: it says when it starts over, and once full, that it's done for today
const toMidnight = () => {
  const n = new Date(), m = 1440 - n.getHours() * 60 - n.getMinutes();
  return m >= 60 ? `${Math.floor(m / 60)} ชม. ${m % 60} นาที` : `${m} นาที`;
};
// Full doesn't mean stop: no countdown, just what to watch next (the open mission first: one more reward to chase)
const wmNext = () => {
  if (!MISSION.done) return `<button class="wm-next" data-mission>${I.play}<span>ดูต่อ The Voice EP.${MISSION.ep}<small>ภารกิจ: ดูจบรับกาแฟ All Café ฟรี</small></span></button>`;
  const it = RAIL && RAIL.items[0];
  return it ? `<button class="wm-next" data-wm-next>${I.play}<span>ดูต่อ ${esc(it.t)}<small>True Exclusive</small></span></button>` : '';
};
const wmReset = g => g.watched >= WATCH_MAX
  ? `<b>${I.check}ได้ครบ ${earnedBy(WATCH_MAX, g.mult)} แต้มของวันนี้แล้ว</b><span>ดูต่อได้ตามปกติ พรุ่งนี้เริ่มสะสมรอบใหม่</span>${wmNext()}`
  : `${I.clock}<span>นับใหม่ทุกวันตอนเที่ยงคืน · อีก ${toMidnight()}</span>`;

// Points arriving: the total counts up and the level bar fills
function addPoints(gain) {
  const space = document.getElementById('priv'), g = GAME(), from = g.points;
  g.points += gain;
  const out = space.querySelector('[data-points]'), t0 = performance.now();
  const tick = t => {
    const k = Math.min(1, (t - t0) / 700);
    out.textContent = num(Math.round(from + gain * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const floatUp = (el, text) => {
  const pop = document.createElement('b'); pop.className = 'ck-pop'; pop.textContent = text; el.appendChild(pop);
  setTimeout(() => pop.remove(), 900);
};

// Minutes watched (the meter's demo button, or the player): each milestone passed pays out on the meter and the card.
// Returns the payouts, so the player can toast them.
function addWatch(min) {
  const space = document.getElementById('priv'), g = GAME();
  if (!g || g.watched >= WATCH_MAX) return [];
  const was = g.watched;
  g.watched = Math.min(WATCH_MAX, was + min);
  const q = sel => space.querySelector(sel);
  if (q('[data-min]')) {
    q('[data-min]').textContent = g.watched;
    q('[data-fill]').style.width = watchPos(g.watched);
    q('[data-earned]').textContent = earnedBy(g.watched, g.mult);
    q('[data-mini]').style.width = pct(earnedBy(g.watched, g.mult), earnedBy(WATCH_MAX, g.mult));
    q('[data-reset]').innerHTML = wmReset(g);
    q('[data-reset]').classList.toggle('done', g.watched >= WATCH_MAX);
    if (g.watched >= WATCH_MAX) q('[data-watch]').hidden = true;
  }
  const hits = WATCH.filter(([m]) => m > was && m <= g.watched).map(([m, p]) => [m, p * g.mult]);
  hits.forEach(([m, p]) => { const stop = q(`[data-stop="${m}"]`); if (stop) { stop.classList.add('hit'); floatUp(stop, `+${p}`); } });
  const gain = hits.reduce((t, [, p]) => t + p, 0);
  if (gain) addPoints(gain);
  return hits;
}
const watchMore = () => addWatch(15);

// Using a reward: each kind has its own way through, in a sheet. Point rewards confirm the points first; a coupon gets
// a barcode for the 7-Eleven counter; the free movie is picked and unlocked; the extra screens invite the family;
// the TrueMoney discount gives a code. Claimed rewards reopen where they left off
const rwHead = r => `${r.logo ? `<i class="rw-logo big${r.icon ? ' icon' : ''}"><img src="/img/cp/${r.logo}" alt=""></i>` : `<i class="rw-ico big">${r.i}</i>`}<h3>${r.t}</h3>`;
const rwCode = r => `${{ tmn: 'NOW50', movie: 'MV' }[r.id] || 'AC'}-${String(70413 + r.id.length * 137).slice(-5)}`;
function useReward(btn) {
  const r = REWARDS.find(x => x.id === btn.dataset.use), g = GAME();
  const claim = data => {
    if (r.cost && !CLAIMED.has(r.id)) { g.points -= r.cost; g.expiring = Math.max(0, (g.expiring || 0) - r.cost); }
    CLAIMED.set(r.id, { code: rwCode(r), ...data });
    paintAs();
  };
  const views = {
    // a point reward: what it costs against what you have
    confirm: () => `${rwHead(r)}<p>${r.s}</p>
      <dl class="ev-dl"><div><dt>ใช้แต้ม</dt><dd>${num(r.cost)} TruePoint</dd></div><div><dt>แต้มคงเหลือ</dt><dd>${num(g.points)} → <b>${num(g.points - r.cost)}</b></dd></div>
        <div><dt>ใช้ได้ถึง</dt><dd>${monthEnd()}</dd></div></dl>
      <button class="pv-cta" data-rw-go><b>ยืนยันแลก ${num(r.cost)} แต้ม</b><span>แลกแล้วคืนแต้มไม่ได้</span></button>`,
    coupon: () => `${CLAIMED.get(r.id) && !r.cost ? '' : `<p class="ev-done">${I.check}แลกแล้ว · ${WALLET_NOTE}</p>`}${rwHead(r)}<p>แสดงบาร์โค้ดนี้ที่เคาน์เตอร์ 7-Eleven ทุกสาขา</p>
      <div class="rw-coupon"><div class="pl-barcode">${barcode()}<small>${CLAIMED.get(r.id).code}</small></div><small>ใช้ได้ 1 ครั้ง · ถึง ${monthEnd()}</small></div>
      <button class="pv-cta2" data-rw-scan><b>จำลอง: พนักงานสแกนแล้ว</b><span>คูปองจะเปลี่ยนเป็นใช้แล้ว</span></button>`,
    scanned: () => `${rwHead(r)}<p class="ev-done">${I.check}ใช้คูปองแล้ว</p><p>ขอบคุณที่ใช้สิทธิ์ลูกค้าทรูที่ 7-Eleven</p>`,
    code: () => `<p class="ev-done">${I.check}แลกแล้ว · ${WALLET_NOTE}</p>${rwHead(r)}
      <div class="rw-code"><b>${CLAIMED.get(r.id).code}</b><button data-rw-copy>คัดลอก</button></div>
      <p>ใช้ลด ฿50 เมื่อสมัครแพ็กเกจ NOW ผ่านเว็บไซต์ TrueVisions NOW หรือแอปทรู แล้วจ่ายด้วย TrueMoney · ไม่รวมการสมัครผ่าน App Store · ถึง ${monthEnd()}</p>`,
    // the cinema ticket: any film, one 2D seat at a partner cinema; claimed, it's a QR to show at the counter or kiosk
    movies: () => `${rwHead(r)}<p>ดูหนังเรื่องไหนก็ได้ 1 ที่นั่ง เลือกเรื่องและรอบที่โรงได้เลย</p>
      <dl class="ev-dl"><div><dt>ใช้ได้ที่</dt><dd>โรงภาพยนตร์ที่ร่วมรายการทั่วประเทศ</dd></div><div><dt>รอบ</dt><dd>ทุกเรื่อง ทุกรอบ (2D)</dd></div>
        <div><dt>ใช้ได้ถึง</dt><dd>${monthEnd()}</dd></div></dl>
      <button class="pv-cta" data-rw-go><b>รับตั๋วฟรี</b><span>ใช้สิทธิ์ได้ 1 ครั้งต่อเดือน</span></button>`,
    movie: () => `<p class="ev-done">${I.check}รับตั๋วแล้ว · ${WALLET_NOTE}</p><h3>${r.t}</h3><p>แสดง QR นี้ที่เคาน์เตอร์หรือตู้จำหน่ายตั๋ว แล้วเลือกเรื่องและรอบ</p>
      <div class="vh-ticket">${qrSvg(11)}<small>${CLAIMED.get(r.id).code}</small></div>
      <dl class="ev-dl"><div><dt>ที่นั่ง</dt><dd>1 ที่ · 2D</dd></div><div><dt>ใช้ได้ถึง</dt><dd>${monthEnd()}</dd></div></dl>`,
    // extra screens: turn on, then invite people in the home to the three free slots
    family: () => { const c = CLAIMED.get(r.id); if (!c) return `${rwHead(r)}<p>ให้คนในบ้านดูพร้อมกันได้ 4 จอ แต่ละคนมีโปรไฟล์และรายการของตัวเอง ฟรี 1 เดือน แล้วกลับเป็นแพ็กเกจเดิม ไม่มีค่าใช้จ่าย</p>
      <button class="pv-cta" data-rw-go><b>เปิดใช้ฟรี 1 เดือน</b><span>ใช้ได้ถึง ${dayTh(30)}</span></button>`;
      const fresh = c.fresh; c.fresh = false;
      return `${fresh ? `<p class="ev-done">${I.check}เปิดใช้แล้ว ถึง ${dayTh(30)}</p>` : ''}${rwHead(r)}
      <div class="rw-seats"><span class="on"><i>${PLAN_ICO.mobile}</i><b>คุณ</b><small>เครื่องนี้</small></span>
        ${[0, 1, 2].map(i => i < c.invites ? `<span class="sent"><i>${I.friends}</i><b>รอตอบรับ</b><small>ส่งทาง LINE แล้ว</small></span>`
          : `<button data-rw-invite><i>+</i><b>เชิญ</b><small>จอว่าง</small></button>`).join('')}</div>
      <p>ส่งลิงก์ให้คนในบ้าน เขาเข้าด้วยเบอร์ตัวเองได้เลย ไม่ต้องใช้รหัสผ่านของคุณ</p>`; },
  };
  const coupon = r.id === 'cafe' || r.id === 'mission';
  const start = USED.has(r.id) ? 'scanned' : r.id === 'movie' ? (CLAIMED.has(r.id) ? 'movie' : 'movies') : r.id === 'family' ? 'family'
    : CLAIMED.has(r.id) ? (coupon ? 'coupon' : 'code') : r.cost ? 'confirm' : coupon ? 'coupon' : 'code';
  if (start === 'coupon' && !CLAIMED.has(r.id)) claim({});   // a free coupon (the mission's coffee) is simply there
  let view = start;
  sheet(`<div class="ev-sh rw-sh">${views[view]()}</div>`, (e, sh) => {
    const box = sh.querySelector('.rw-sh'), go = v => { view = v; box.innerHTML = views[v](); };
    if (e.target.closest('[data-rw-go]')) {
      if (view === 'movies') { claim({}); return go('movie'); }
      if (view === 'family') { claim({ invites: 0, fresh: true }); return go('family'); }
      claim({}); return go(coupon ? 'coupon' : 'code');
    }
    if (e.target.closest('[data-rw-invite]')) { CLAIMED.get(r.id).invites++; paintAs(); return go('family'); }
    if (e.target.closest('[data-rw-scan]')) { USED.add(r.id); paintAs(); return go('scanned'); }
    if (e.target.closest('[data-rw-copy]')) { const b = e.target.closest('[data-rw-copy]'); try { navigator.clipboard.writeText(CLAIMED.get(r.id).code); } catch (x) {} b.textContent = 'คัดลอกแล้ว'; return; }
  });
}

// Booking an event seat: the count drops by one and the button flips to "จองแล้ว"
const evWho = () => { const g = GAME(); return `${{ true: 'ลูกค้าทรู', cp: 'สมาชิก CP', sim: 'The Voice SIM' }[AS] || 'สมาชิก'}${g && AS === 'true' ? ` · ${CARD_NAME[g.tier]}` : ''}`; };
const evWhen = e => `${dayTh(e.days)} · ${e.time} น.`;
const evHead = e => `${upPic(eventPic(e, SHELVES))}<span class="up-kicker ev-k">${e.kind}</span><h3>${e.t}</h3>`;
// step 1: the details and how many seats; step 2: the ticket
function bookSheet(id) {
  const e = EVENTS.find(x => x.id === id);
  let n = 1;
  const draw = () => `${evHead(e)}
    <dl class="ev-dl"><div><dt>วันเวลา</dt><dd>${evWhen(e)}<small>เข้างาน ${e.open} น.</small></dd></div>
      <div><dt>สถานที่</dt><dd>${e.venue}</dd></div>
      <div><dt>รู้ไว้ก่อน</dt><dd>${e.know.join('<br>')}</dd></div></dl>
    <div class="ev-n"><span><b>จำนวนที่นั่ง</b>พาเพื่อนมาได้ 1 คน · เหลือ ${e.seats} ที่</span>
      <span class="ev-step"><button data-n="-1" ${n < 2 ? 'disabled' : ''}>−</button><b>${n}</b><button data-n="1" ${n > 1 ? 'disabled' : ''}>+</button></span></div>
    <button class="pv-cta" data-ev-go><b>ยืนยันการจอง ${n} ที่</b><span>ฟรี · จองด้วยสิทธิ์${evWho()}</span></button>`;
  sheet(`<div class="ev-sh">${draw()}</div>`, (ev, sh) => {
    if (BOOKED.has(e.id)) return ticketClick(e)(ev, sh);   // now the ticket
    const box = sh.querySelector('.ev-sh'), st = ev.target.closest('[data-n]');
    if (st) { n = Math.min(2, Math.max(1, n + +st.dataset.n)); box.innerHTML = draw(); return; }
    if (!ev.target.closest('[data-ev-go]')) return;
    BOOKED.set(e.id, { n, code: `TP-${e.id.slice(0, 2).toUpperCase()}${String(48213 + e.days * 7).slice(-5)}` });
    paintAs();
    box.innerHTML = ticketHtml(e, true);
  });
}
function ticketHtml(e, fresh) {
  const bk = BOOKED.get(e.id);
  return `${fresh ? `<p class="ev-done">${I.check}จองแล้ว · ${WALLET_NOTE}</p>` : ''}
    <h3>${e.t}</h3><p>${evWhen(e)} · ${e.venue}</p>
    <div class="vh-ticket">${qrSvg(e.days * 3 + bk.n)}<small>แสดง QR นี้ที่ทางเข้า</small></div>
    <dl class="ev-dl"><div><dt>รหัสจอง</dt><dd>${bk.code}</dd></div><div><dt>ที่นั่ง</dt><dd>${bk.n} ที่${bk.n > 1 ? ' (คุณและเพื่อน 1 คน)' : ''}</dd></div>
      <div><dt>เข้างาน</dt><dd>${e.open} น. · ${evWho()}</dd></div></dl>
    <button class="pv-cta2" data-ev-cal><b>เพิ่มลงปฏิทิน</b><span>เตือนก่อนวันงาน 1 วัน</span></button>
    <button class="ev-cancel" data-ev-cancel>ยกเลิกการจอง</button>`;
}
function ticketSheet(id) {
  const e = EVENTS.find(x => x.id === id);
  sheet(`<div class="ev-sh">${ticketHtml(e)}</div>`, ticketClick(e));
}
// the ticket's own buttons: calendar (a confirmation), cancel (asks once, then gives the seats back)
const ticketClick = e => (ev, sh) => {
  const box = sh.querySelector('.ev-sh');
  if (ev.target.closest('[data-ev-cal]')) { const b = ev.target.closest('[data-ev-cal]'); b.innerHTML = `<b>${I.check}เพิ่มลงปฏิทินแล้ว</b><span>${evWhen(e)}</span>`; b.disabled = true; return; }
  if (ev.target.closest('[data-ev-cancel]')) {
    box.innerHTML = `<h3>ยกเลิกการจอง?</h3><p>${e.t} · ${evWhen(e)}<br>ที่นั่งจะกลับไปให้สมาชิกคนอื่น</p>
      <button class="pv-cta2" data-ev-keep><b>เก็บบัตรไว้</b></button><button class="ev-cancel" data-ev-drop>ยืนยันยกเลิก</button>`;
    return;
  }
  if (ev.target.closest('[data-ev-keep]')) { box.innerHTML = ticketHtml(e); return; }
  if (ev.target.closest('[data-ev-drop]')) { BOOKED.delete(e.id); paintAs(); box.innerHTML = `<h3>ยกเลิกแล้ว</h3><p>จองใหม่ได้ตลอดถ้ายังมีที่ว่าง</p>`; }
};
// a full event: join the queue (notified when a seat frees up, 24 hours to confirm), or see your place / leave
function waitSheet(id) {
  const e = EVENTS.find(x => x.id === id);
  const draw = () => WAIT.has(e.id)
    ? `${evHead(e)}<p class="ev-done">${I.check}คุณอยู่คิวที่ ${WAIT.get(e.id)}</p><p>${evWhen(e)} · ${e.venue}<br>มีที่ว่างเมื่อไหร่ เราแจ้งเตือนทันที แล้วกดยืนยันภายใน 24 ชั่วโมง</p>
      <button class="ev-cancel" data-wait-leave>ออกจากคิว</button>`
    : `${evHead(e)}<p>${evWhen(e)} · ${e.venue}<br>ที่นั่งเต็มแล้ว ลงชื่อรอไว้ มีคนยกเลิกเมื่อไหร่ เราแจ้งเตือนคุณตามลำดับคิว</p>
      <button class="pv-cta" data-wait-join><b>ลงชื่อรอ</b><span>ตอนนี้มี 13 คนในคิว · ไม่มีค่าใช้จ่าย</span></button>`;
  sheet(`<div class="ev-sh">${draw()}</div>`, (ev, sh) => {
    if (ev.target.closest('[data-wait-join]')) WAIT.set(e.id, 14);
    else if (ev.target.closest('[data-wait-leave]')) WAIT.delete(e.id);
    else return;
    paintAs(); sh.querySelector('.ev-sh').innerHTML = draw();
  });
}

// Today's check-in: the day ticks over, the points count up, the level bar fills and a "+10" floats off the button
function checkIn(btn) {
  const g = GAME(), gain = CHECKIN[g.today];
  g.streak++; g.today++;
  btn.classList.replace('today', 'done'); btn.disabled = true; btn.removeAttribute('data-checkin');
  btn.querySelector('i').innerHTML = I.check; btn.querySelector('span').textContent = 'วันนี้';
  floatUp(btn, `+${gain}`);
  document.querySelector('[data-streak]').textContent = g.streak;
  addPoints(gain);
  if (g.today === 7) setTimeout(boxSheet, 700);   // the 7th day: the box opens for real
}

// Day 7's mystery box: a week of check-ins opens one box with a random prize (free, never bought: no loot boxes for money).
// Before day 7 the gift shows what could be inside and how many days are left, with a demo button to open it now.
// One box a week (`g.box` = what came out); weights add up to 100
const BOX = [
  { w: 40, pts: 150, t: '150 TruePoint', s: 'เข้าบัญชีแล้ว' },
  { w: 20, pts: 300, t: '300 TruePoint', s: 'เข้าบัญชีแล้ว' },
  { w: 20, cafe: true, t: 'คูปอง All Café 25 บาท', s: 'อยู่ในรางวัลเดือนนี้แล้ว · ใช้ที่ 7-Eleven ทุกสาขา' },
  { w: 15, t: 'สิทธิ์ลุ้นบัตร The Voice Live', s: 'ประกาศผลหลังไลฟ์รอบสุดท้าย', rare: true },
  { w: 5, pts: 1000, t: '1,000 TruePoint', s: 'รางวัลใหญ่ประจำสัปดาห์', rare: true },
];
const boxDraw = () => { let r = Math.random() * 100; return BOX.find(b => (r -= b.w) < 0) || BOX[0]; };
// the box with its burst: soft light rays, a few sparkles while it shakes, a little confetti out of the box
const CONF = ['#ee1c25', '#ff4fae', '#8a2be2', '#45b9ff', '#fff', '#ffd23f'];
const boxArt = () => `<div class="mb"><i class="mb-rays"></i><i class="mb-glow"></i>${Array.from({ length: 6 }, (_, i) => `<i class="mb-spark" style="--a:${i * 60 + 15}deg;--dl:${i * .14}s"></i>`).join('')}<span class="mb-lid"></span><span class="mb-body"></span>${Array.from({ length: 16 }, (_, i) => `<i class="mb-bit${i % 3 ? '' : ' strip'}" style="--x:${Math.round(Math.sin(i * 2.4) * (40 + (i * 53) % 70))}px;--y:${-(60 + (i * 37) % 60)}px;--r:${(i * 97) % 720 - 360}deg;--dl:${(i % 6) * .03}s;--c:${CONF[i % CONF.length]}"></i>`).join('')}</div>`;
// Sharing the prize, the way apps do it: a share card (an image made to look good in LINE / IG, with the invite on it)
// handed to the phone's own share sheet (navigator.share). In the desktop demo frame, where there's no phone sheet,
// a look-alike of the iOS one (`iosShare`) opens inside the phone instead.
const INVITE_URL = 'https://now.truevisions.co.th/invite/TV4821';
const isTouchPhone = () => matchMedia('(pointer: coarse)').matches && !!navigator.share;
function shareCard(b) {
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = W; c.height = H;
  const font = (w, px) => `${w} ${px}px 'Better Together', sans-serif`;
  const ci = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); [['0', '#ee1c25'], ['.34', '#d6006f'], ['.66', '#8a2be2'], ['1', '#0095ff']].forEach(([o, col]) => g.addColorStop(+o, col)); return g; };
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
  const logo = new Image(); logo.src = '/img/tvs-logo.png';
  return Promise.all([document.fonts.load(font(700, 40)), document.fonts.load(font(400, 40)), logo.decode().catch(() => {})]).then(() => {
    x.fillStyle = '#0c0c0e'; x.fillRect(0, 0, W, H);
    [[180, 160, '#d6006f'], [940, 1180, '#0095ff'], [540, 520, '#8a2be2']].forEach(([X, Y, col]) => {
      const g = x.createRadialGradient(X, Y, 0, X, Y, 620); g.addColorStop(0, col + '66'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    // soft rays behind the box
    x.save(); x.translate(W / 2, 470); x.globalAlpha = b.rare ? .15 : .1;
    for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.fillStyle = i % 2 ? '#ff4fae' : (b.rare ? '#ffd23f' : '#45b9ff'); x.beginPath(); x.moveTo(0, 0); x.lineTo(-26, -560); x.lineTo(26, -560); x.fill(); }
    x.restore();
    if (logo.naturalWidth) x.drawImage(logo, 72, 64, 216, 120);
    // the open box: body, ribbon, the lid tipped off to the side
    rr(W / 2 - 150, 430, 300, 210, 26); x.fillStyle = ci(W / 2 - 150, 430, W / 2 + 150, 640); x.fill();
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(W / 2 - 22, 430, 44, 210);
    x.save(); x.translate(W / 2 + 40, 360); x.rotate(-.35); rr(-170, -36, 340, 72, 20); x.fillStyle = ci(-170, -36, 170, 36); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(-22, -36, 44, 72); x.restore();
    [[-60, -10, '#ffd23f'], [70, -60, '#45b9ff'], [-120, 30, '#ff4fae'], [130, 10, '#fff'], [10, -90, '#ee1c25']].forEach(([dx, dy, col]) => { x.fillStyle = col; x.fillRect(W / 2 + dx, 380 + dy, 18, 18); });
    x.textAlign = 'center';
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = font(400, 46); x.fillText('เปิดกล่องสุ่มวันที่ 7 ได้', W / 2, 760);
    let px = 112; x.font = font(700, px); while (x.measureText(b.t).width > 940) x.font = font(700, px -= 6);
    x.fillStyle = ci(W / 2 - 470, 0, W / 2 + 470, 0); x.fillText(b.t, W / 2, 870);
    if (b.rare) { rr(W / 2 - 80, 900, 160, 52, 26); x.fillStyle = ci(W / 2 - 80, 0, W / 2 + 80, 0); x.fill(); x.fillStyle = '#fff'; x.font = font(700, 30); x.fillText('หายาก', W / 2, 937); }
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = font(400, 34); x.fillText('เช็กอินครบ 7 วัน บน TrueVisions NOW', W / 2, b.rare ? 1010 : 950);
    // the invite travels with the picture
    rr(72, 1080, W - 144, 196, 32); x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(); x.lineWidth = 4; x.strokeStyle = ci(72, 0, W - 72, 0); x.stroke();
    x.fillStyle = '#fff'; x.font = font(700, 44); x.fillText('มาดูด้วยกัน รับ 100 TruePoint ทั้งคู่', W / 2, 1165);
    x.fillStyle = 'rgba(255,255,255,.6)'; x.font = font(400, 32); x.fillText('สมัคร TrueVisions NOW ผ่านลิงก์ของเพื่อน', W / 2, 1225);
    return new Promise(r => c.toBlob(r, 'image/png'));
  });
}
function shareText(b) { return `เปิดกล่องสุ่มบน TrueVisions NOW ได้ ${b.t}! สมัครผ่านลิงก์นี้ รับ 100 TruePoint ทั้งคู่`; }
// the iOS share sheet, as it looks in dark mode: the item, people you message (here LINE chats), apps, actions
function iosShare(b, blob, done) {
  const url = blob ? URL.createObjectURL(blob) : '';
  const av = (n, cols) => `<span class="ios-av" style="--a:${cols[0]};--b:${cols[1]}">${n.slice(0, 1)}<i class="ios-badge"></i></span>`;
  const people = [['ครอบครัว', ['#ff9f0a', '#ff375f']], ['แก๊งเพื่อนสนิท', ['#64d2ff', '#5e5ce6']], ['ต้น', ['#30d158', '#0a84ff']], ['มายด์', ['#bf5af2', '#ff375f']]];
  const apps = [['AirDrop', 'airdrop'], ['Messages', 'msg'], ['LINE', 'line'], ['Instagram', 'ig'], ['Facebook', 'fb'], ['เพิ่มเติม', 'more']];
  const el = document.createElement('div');
  el.className = 'ios-share';
  el.innerHTML = `<div class="ios-card">
    <div class="ios-head">${url ? `<img src="${url}" alt="">` : ''}<span><b>${esc(shareText(b).split('!')[0])}</b><small>now.truevisions.co.th</small><em>ตัวเลือก ›</em></span><button class="ios-x" aria-label="ปิด">✕</button></div>
    <div class="ios-row ios-people"><button data-ios><span class="ios-av ios-airdrop"></span>AirDrop</button>${people.map(([n, c]) => `<button data-ios>${av(n, c)}${n}</button>`).join('')}</div>
    <div class="ios-row ios-apps">${apps.map(([n, k]) => `<button data-ios><span class="ios-app ios-${k}"></span>${n}</button>`).join('')}</div>
    <div class="ios-list"><button data-ios-copy>คัดลอก<i>⧉</i></button><button data-ios>บันทึกรูปภาพ<i>⤓</i></button></div>
  </div>`;
  const close = shared => { el.classList.add('out'); setTimeout(() => { el.remove(); url && URL.revokeObjectURL(url); }, 260); if (shared) done(); };
  el.addEventListener('click', e => {
    if (e.target === el || e.target.closest('.ios-x')) return close(false);
    const cp = e.target.closest('[data-ios-copy]');
    if (cp) { try { navigator.clipboard.writeText(`${shareText(b)} ${INVITE_URL}`); } catch (x) {} cp.firstChild.textContent = 'คัดลอกแล้ว'; return setTimeout(() => close(true), 600); }
    if (e.target.closest('[data-ios]')) close(true);
  });
  return phoneAdd(el);
}
function boxSheet() {
  const g = GAME(), left = 7 - g.today;
  const prizeHtml = b => `<div class="mb-prize${b.rare ? ' rare' : ''}">${b.rare ? '<em>หายาก</em>' : ''}<b>${b.t}</b><span>${b.s}</span></div>`;
  const closed = () => `${boxArt()}<h3>กล่องสุ่มวันที่ 7</h3>
    <p>${left > 0 ? `เช็กอินอีก ${left} วัน เปิดได้ 1 กล่อง` : 'เช็กอินครบ 7 วันแล้ว เปิดได้เลย'}</p>
    <div class="mb-odds">${BOX.map(b => `<span${b.rare ? ' class="rare"' : ''}>${b.t}</span>`).join('')}</div>
    <div class="pv-join"><button class="pv-cta" data-box-open><b>${left > 0 ? 'ลองเปิดกล่อง' : 'เปิดกล่อง'}</b>${left > 0 ? '<span>เดโม</span>' : ''}</button></div>`;
  // `fresh`: just opened, so the burst plays; reopening later shows the prize quietly
  const opened = (b, fresh) => `${boxArt().replace('class="mb"', `class="mb open${fresh ? '' : ' still'}${b.rare ? ' rare' : ''}"`)}<h3 class="mb-h">${b.rare ? 'ว้าว! ได้รางวัลหายาก' : 'ยินดีด้วย!'}</h3>${prizeHtml(b)}
    <div class="pv-join">${b.cafe ? '<button class="pv-cta" data-box-cafe><b>ดูคูปอง</b></button>' : ''}<button class="pv-cta${b.cafe ? '2' : ''}" data-box-share><b>แชร์ให้เพื่อน</b><span>เพื่อนสมัครผ่านลิงก์ รับ 100 TruePoint ทั้งคู่</span></button></div>
    <p class="mb-next">กล่องใหม่มาอีกครั้งเมื่อเช็กอินครบสัปดาห์หน้า</p>`;
  let pic = null, picP = null;   // the share card, made as soon as the prize is known so a tap shares at once (iOS needs the tap)
  const makeCard = b => { picP = shareCard(b).then(bl => pic = bl).catch(() => null); };
  if (g.box) makeCard(g.box);
  const sh = sheet(g.box ? opened(g.box) : closed(), (e, sh) => {
    const card = sh.querySelector('.vh-sheet');
    if (e.target.closest('[data-box-cafe]')) { sh.remove(); return useReward({ dataset: { use: 'cafe' } }); }
    const shb = e.target.closest('[data-box-share]');
    if (shb) {
      const shared = () => { shb.querySelector('b').textContent = 'แชร์แล้ว'; };
      if (isTouchPhone()) {
        const file = pic && new File([pic], 'truevisions-now-prize.png', { type: 'image/png' });
        const data = { title: 'TrueVisions NOW', text: shareText(g.box), url: INVITE_URL };
        if (file && navigator.canShare?.({ files: [file] })) data.files = [file];
        return navigator.share(data).then(shared).catch(() => {});
      }
      return (pic ? Promise.resolve(pic) : picP).then(bl => iosShare(g.box, bl, shared));
    }
    if (!e.target.closest('[data-box-open]') || g.box) return;
    const b = g.box = boxDraw();
    makeCard(b);
    card.querySelector('.mb').classList.add('shake');
    card.querySelector('[data-box-open]').disabled = true;
    setTimeout(() => {
      card.innerHTML = `${opened(b, true)}<button class="pv-later">ปิด</button>`;
      try { navigator.vibrate && navigator.vibrate([40, 60, 90]); } catch (x) {}
      if (b.pts) {   // the prize's number counts up with the points card
        addPoints(b.pts);
        const out = card.querySelector('.mb-prize b'), t0 = performance.now();
        const tick = t => { const k = Math.min(1, (t - t0 - 250) / 900); out.textContent = `${num(Math.round(b.pts * (1 - (1 - Math.max(0, k)) ** 3)))} TruePoint`; if (k < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
      if (b.cafe && !CLAIMED.has('cafe')) { CLAIMED.set('cafe', { code: rwCode(REWARDS.find(r => r.id === 'cafe')) }); paintAs(); }
    }, 900);
  });
  sh.querySelector('.vh-sheet').classList.add('mb-sheet');
}

// Home: a True Exclusive rail straight under the hero, the S-tier titles only True / CP customers can watch. HBO
// series (api/now-hbo.js, TMDB) stand in for that premium slate (on screen it's just "ซีรีส์พรีเมียม", no HBO naming), opening the NOW prototype's title pages; without TMDB
// the feed's big movie shelves fill it. Members get this week's premium-series quest under the heading; everyone else sees the
// posters locked and how many True customers are watching right now, and a tap offers the way in.
const PREMIUM_SHELVES = ['ฮอลลีวูดฮิต', 'Top 10 ภาพยนตร์', 'ภาพยนตร์แนะนำ'];
// Two lineups for the premium rail, switched in the demo panel (?lineup=th|intl, remembered): Thai-first leads with
// The Voice, AF and NOW's Thai originals from the feed; international is the HBO slate above.
// The Voice isn't on the rail: it has its own section on home (voice_brand), so each says one thing
const THAI_SHELVES = [['True Academy Fantasia 2026', 2], ['ทรูวิชั่นส์นาว ออริจินัล', 10]];
const LINEUP_KEY = 'now-cp-lineup';
let LINEUP = (() => {
  const q = new URLSearchParams(location.search).get('lineup');
  let saved = null;
  try { if (q) localStorage.setItem(LINEUP_KEY, q); saved = localStorage.getItem(LINEUP_KEY); } catch (e) {}
  return ['th', 'intl'].includes(q || saved) ? q || saved : 'th';
})();
let HBO_TITLES = [], RAIL = null;
const hboReady = fetch('/api/now-hbo').then(r => r.json()).then(d => { HBO_TITLES = Array.isArray(d) ? d : []; }).catch(() => {});
const txHref = it => it.type === 'tv' || it.type === 'movie' ? `href="${NOW_APP}/watch/${it.type}/${it.id}" target="_blank" rel="noopener"` : link(it);
const txCard = it => /voice/i.test(it.t)
  ? `<a class="poster tx-card${can(1) ? '' : ' locked'}" data-voice>${ciTag(can(1) ? 'TRUE EXCLUSIVE' : priceFor(1) ? PRICE_TXT : 'ปลดล็อกดูเลย ›')}${img(it.poster, it.t, 320)}${can(1) ? '' : lockMark}</a>`
  : can(1)
  ? `<a class="poster tx-card" ${txHref(it)}>${ciTag('TRUE EXCLUSIVE')}${img(it.poster, it.t, 320)}</a>`
  : `<a class="poster tx-card locked" ${joinAttrs(it)}>${ciTag(priceFor(1) ? PRICE_TXT : 'ปลดล็อกดูเลย ›')}${img(it.poster, it.t, 320)}${lockMark}</a>`;
let watching = 12436;
// the mission strip under the rail's heading: what to watch and the coffee; the whole strip resumes the episode; done = the coupon is waiting
const missionStrip = () => {
  const v = voiceItems(), pic = v.main ? `<img class="ms-pic" src="${esc(v.main.land || v.main.poster)}" alt="">` : '';
  if (MISSION.done) return `<a class="tx-quest ms done" data-priv-open>${pic}<span class="ms-txt"><b>ภารกิจสำเร็จ</b><strong>กาแฟ All Café ฟรี 1 แก้ว รอคุณอยู่</strong><small>แสดงคูปองที่ 7-Eleven ทุกสาขา · ถึง ${monthEnd()}</small></span><em class="ms-go">ใช้คูปอง ›</em></a>`;
  return `<a class="tx-quest ms" data-mission>${pic}<span class="ms-txt"><b>ภารกิจสัปดาห์นี้</b><strong>รับกาแฟ All Café ฟรี 1 แก้ว</strong>
      <small><img src="/img/cp/7eleven.svg" alt="">ดู The Voice EP.${MISSION.ep} ให้จบก่อนไลฟ์วันอาทิตย์</small></span>
<span class="pv-bar"><i style="width:${pct(MISSION.at, EP_MIN)}"></i></span></a>`;
};
// resume the mission episode; finishing it completes the mission and puts the coffee in the rewards
function playMission() {
  player(episode(voiceItems(), MISSION.ep), { preview: false, sub: `Blind Auditions · ตอนที่ ${MISSION.ep} · ภารกิจสัปดาห์นี้`, start: MISSION.at,
    progress: m => { MISSION.at = Math.max(MISSION.at, m); },
    close: () => MISSION.done || paintAs(),   // the strip picks up where they stopped
    end: toast => {
      if (MISSION.done) return;
      MISSION.done = true;
      REWARDS.unshift({ id: 'mission', logo: '7eleven.svg', t: 'กาแฟ All Café ฟรี 1 แก้ว', s: 'รางวัลภารกิจ The Voice', need: 1 });
      toast(`<b>ภารกิจสำเร็จ</b><span>กาแฟ All Café ฟรี อยู่ในสิทธิ์ของคุณแล้ว</span>`);
      paintAs();
    } });
}
EXTRA_SHELVES.true_exclusive = s => {
  const strip = priceFor(1)
    ? `<a class="tx-quest tx-proof" data-join-sheet data-t="True Exclusive"><span>ดูทุกเรื่องใน True Exclusive <b>${PRICE_TXT}</b></span><em>สมัคร ›</em></a>`
    : member(1) ? missionStrip()
    : `<a class="tx-quest tx-proof" data-join-sheet data-t="True Exclusive"><i class="live"></i><span>ลูกค้าทรู <b data-watching>${num(watching)}</b> คนกำลังดูอยู่ตอนนี้</span><em>ย้ายมาทรู ›</em></a>`;
  return `<section class="shelf tx">
    ${swoosh('tx')}
    <h2 class="shelf-h tx-h">${I.crown}<span>True Exclusive<small>${LINEUP === 'th' ? 'The Voice, AF และออริจินัลไทย' : 'ซีรีส์พรีเมียม'}${TEST.offer === 'price' && !member(1) ? '' : ' ดูได้เฉพาะลูกค้าทรูและสมาชิกเครือ CP'}</small></span>
      <a class="tx-all" data-priv-open>ทั้งหมด</a></h2>
    ${strip}
    ${row(s.items, txCard)}
  </section>`;
};
function pick(shelves, wanted) {
  const seen = new Set(), items = [];
  wanted.forEach(([t, n]) => (shelves.find(s => s.title === t) || { items: [] }).items
    .filter(it => it.poster && /^tvs-/.test(it.type) && !/voice/i.test(it.t) && !seen.has(it.id)).slice(0, n)
    .forEach(it => { seen.add(it.id); items.push(it); }));
  return items;
}
const railItems = shelves => LINEUP === 'th' ? pick(shelves, THAI_SHELVES)
  : HBO_TITLES.length ? HBO_TITLES : pick(shelves, PREMIUM_SHELVES.map(t => [t, 12])).slice(0, 12);
function addTrueExclusive(shelves) {
  insertRail(shelves, railItems(shelves));
  // the feed came first: if the international lineup is showing, swap HBO in when it arrives
  hboReady.then(() => { if (RAIL && HBO_TITLES.length && LINEUP === 'intl') setLineup('intl'); });
}
function setLineup(l) {
  LINEUP = l;
  try { localStorage.setItem(LINEUP_KEY, l); } catch (e) {}
  const u = new URL(location.href);
  if (u.searchParams.has('lineup')) { u.searchParams.set('lineup', l); history.replaceState(null, '', u.pathname + u.search); }
  if (RAIL) RAIL.items = railItems(SHELVES);
  paintAs();
  drawStore();
}
function insertRail(shelves, items) {
  const at = shelves.findIndex(s => s.kind === 'hero_banner_shelf') + 1;
  if (items.length) shelves.splice(at, 0, RAIL = { kind: 'true_exclusive', title: 'True Exclusive', items });
  if (!shelves.some(s => s.kind === 'voice_brand')) shelves.splice(at + (items.length ? 1 : 0), 0, { kind: 'voice_brand', title: 'The Voice', items: [] });
}

// ---------- The Voice hub: the whole franchise in one place ----------
// The CEO's example: The Voice runs 7-9 months a year (the season, then Teens and Celebrity) with concerts in CP stores.
// The hub is where a fan lives for those months: the season by round, the coaches' teams and singers to follow,
// performance clips to share, live voting, predictions, the archive and the tour. What each viewer can do follows their
// rights: full episodes need a member (CP and up); performance clips are free to everyone (they're the sharing hook);
// voting, predictions, backstage, past seasons and free concert seats come with the Voice SIM or True postpaid.
// The feed has the franchise's art and nothing else, so coaches, singers, episodes and seasons are labelled examples.
const voiceAll = () => AS === 'true' || AS === 'sim';
const VOICE_STAGES = [['Blind Auditions', 'ต.ค.', 1], ['Battle', 'ธ.ค.'], ['Knockout', 'ม.ค.'], ['Live', 'ก.พ.'], ['Final', 'มี.ค.'],
  ['The Voice Teens', 'เม.ย.'], ['The Voice Celebrity', 'มิ.ย.']];
const COACHES = [{ n: 'โค้ช 1', c: '#e0112b' }, { n: 'โค้ช 2', c: '#8a2be2' }, { n: 'โค้ช 3', c: '#0095ff' }, { n: 'โค้ช 4', c: '#ff8a00' }];
const TEAM_SEATS = 12;
// [name, coach index, Blind Auditions episode, chairs turned]
const SINGERS = [['ฝน', 0, 1, 4], ['ต้นกล้า', 1, 1, 2], ['มายด์', 2, 1, 3], ['บีม', 3, 1, 1], ['พลอย', 0, 2, 2], ['ก้อง', 1, 2, 4],
  ['ฟ้า', 2, 2, 1], ['ภูมิ', 3, 2, 3], ['น้ำหวาน', 0, 3, 3], ['ปาล์ม', 1, 3, 1], ['จูน', 2, 3, 4], ['ตะวัน', 3, 3, 2],
  ['ข้าวหอม', 0, 4, 1], ['ดรีม', 1, 4, 3], ['นุ่น', 2, 4, 2], ['ปั้น', 3, 4, 4]].map(([n, coach, ep, turns], id) => ({ id, n, coach, ep, turns }));
const EP_NOTES = ['เปิดซีซัน เก้าอี้หันครบ 4 ตัวตั้งแต่คนแรก', 'โค้ชแย่งตัวกันดุเดือด ทีมแรกเริ่มเต็ม', 'คืนแห่งเพลงลูกทุ่ง และการบล็อกครั้งแรก', 'ที่นั่งสุดท้ายก่อนปิดทีมรอบแรก', 'Blind Auditions ตอนสุดท้าย'];
const AIRED = 4;
const EP_LEN = ['1 ชม. 30 น.', '1 ชม. 30 น.', '1 ชม. 36 น.', '1 ชม. 33 น.'];   // Blind Auditions episodes out so far, one a week on Sundays; EP.5 is next
const sunday = k => { const d = new Date(), back = d.getDay(); return dayTh(-back + 7 * k); };   // k = 0 → the last Sunday
const VOICE_CLIPS = ['ห้องโค้ช: เลือกทีม', 'ซ้อมก่อนขึ้นเวที', 'นาทีหันเก้าอี้', 'หลังเวที EP.1'];
const PAST = ['2025', '2024', '2023', '2022'];
const VOICE_TOUR = [['กรุงเทพฯ', '7-Eleven', 20], ['เชียงใหม่', "Lotus's", 34], ['ขอนแก่น', 'Makro', 48], ['หาดใหญ่', "Lotus's", 62]];
// the prize is a front-row seat at the Bangkok show and meeting the coaches backstage (members already get a seat free)
const PRED = { q: 'EP.5 จะมีกี่คนที่เก้าอี้หันครบ 4 ตัว', opts: ['ไม่มี', '1 คน', '2 คน', '3 คนขึ้นไป'], answer: 2, tour: 0 };
const VH = { round: 0, follow: new Set(), liked: new Set(), pick: null, revealed: false, tickets: new Set(), front: new Set() };
const lockNote = `<small>${I.lock}The Voice SIM หรือลูกค้าทรู</small>`;
const avatar = s => `<i class="sg-av" style="--c:${COACHES[s.coach].c}">${s.n[0]}</i>`;
function voiceItems() {
  const all = SHELVES.flatMap(s => s.items || []);
  const find = re => all.find(it => re.test(it.t) && it.poster && /^tvs-/.test(it.type));
  const art = [...new Set(all.filter(it => /voice/i.test(it.t) && it.poster).map(it => it.poster))];
  return { main: find(/^The Voice 2026$/i), hl: find(/The Voice 2026 Highlight/i), live: all.find(it => it.type === 'tvs-live' && /voice/i.test(it.t)), art };
}
const landArt = v => [v.main, v.hl, v.live].filter(x => x && x.land).map(x => x.land);
const clips = v => { const art = landArt(v); return art.length ? VOICE_CLIPS.map((t, i) => ({ t, land: art[i % art.length], poster: art[i % art.length] })) : []; };
// performances: one short per singer who has aired, newest first
const performances = v => SINGERS.filter(s => s.ep <= AIRED).sort((a, b) => b.ep - a.ep || a.id - b.id)
  .map((s, i) => ({ s, pic: v.art[i % Math.max(1, v.art.length)] }));
const episode = (v, n) => ({ id: `ep${n}`, t: `The Voice 2026 EP.${n}`, poster: (v.main || {}).poster, land: (v.main || {}).land });

function voiceAccess() {
  if (AS === 'true') return `<div class="vh-access on">${I.check}<span><b>ลูกค้าทรูดูได้ทุกรายการ</b>ทั้งซีซัน Teens, Celebrity, โหวต และหลังเวที</span></div>`;
  if (AS === 'sim') return `<div class="vh-access on sim"><i class="sim-ico">SIM</i><span><b>The Voice SIM ครอบคลุมทุกรายการ</b>ถึง ${dayTh(270)} · อัปเกรดเป็นรายเดือนได้ทุกเมื่อ</span></div>`;
  return `<div class="vh-access">
      <span><b>${can(1) ? 'คุณดูรายการหลักได้แล้ว' : 'ดู The Voice ได้ทั้งแฟรนไชส์'}</b>${can(1) ? 'ปลดล็อกโหวต ทายผล หลังเวที และซีซันก่อน' : 'ทุกตอน โหวต ทายผล และที่นั่งคอนเสิร์ตฟรี 9 เดือน'}</span>
      <button class="pv-cta" data-sim><b>The Voice SIM ฿99</b><span>ไม่ต้องย้ายค่าย · eSIM ผ่านแอปทรู หรือรับที่ 7-Eleven</span></button>
      <button class="pv-cta2" data-join="true"><b>${AS === 'cp' ? 'หรือย้ายมาทรู' : 'หรือย้ายมาทรู เบอร์เดิม'}</b><span>ได้ทุกสิทธิ์ ไม่ใช่แค่ The Voice</span></button>
    </div>`;
}
// 1. the season: the timeline doubles as the round picker, the round's episodes below
function seasonSec(v) {
  const now = VOICE_STAGES.findIndex(st => st[2]), r = VH.round, [name, month] = VOICE_STAGES[r];
  let list;
  if (r === now) {
    // the NOW app's episode list: thumbnail with EP label and play, then ตอนที่ n, the title, the running time
    list = Array.from({ length: AIRED + 1 }, (_, i) => i + 1).map(n => {
      const next = n > AIRED, open = can(1), ep = episode(v, n);
      return `<div class="vh-ep${next ? ' next' : ''}">
        <a class="vh-ep-pic${open || next ? '' : ' locked'}" ${next ? '' : open ? `data-vh-ep="${n}"` : joinAttrs({ t: 'The Voice 2026', poster: ep.poster })}>${ep.land ? img(ep.land, ep.t) : ''}
          <b class="vh-ep-no">EP.${n}</b><i class="vh-ep-play">${next ? '' : open ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="#111"><path d="M8 5v14l11-7z"/></svg>' : I.lock}</i></a>
        <span><small>ตอนที่ ${n}</small><b>EP.${String(n).padStart(2, '0')} | The Voice 2026</b>
          <em>${next ? `ออกอากาศ ${sunday(1)} 20:30 น.` : EP_LEN[n - 1]}</em></span></div>`;
    }).join('');
  } else list = `<p class="vh-empty">${r < now ? `รอบ ${name} จบแล้ว` : `รอบ ${name} เริ่ม ${month}`}</p>`;
  return `<section class="vh-sec"><h2>ซีซันนี้<small>แตะรอบเพื่อดูตอน</small></h2>
      <ol class="vh-line">${VOICE_STAGES.map(([t, m], i) => `<li class="${i < now ? 'done' : i === now ? 'now' : ''}${i >= 5 ? ' spin' : ''}${i === r ? ' sel' : ''}" data-round="${i}"><i></i><b>${t}</b><small>${i === now ? '<em>ตอนนี้</em>' : m}</small></li>`).join('')}</ol>
      <h3 class="vh-eps-h">${r === now ? 'ซีซั่น 1' : ''}</h3><div class="vh-eps">${list}</div>
    </section>`;
}
// 2. coaches and their teams, filling as the Blind Auditions run
function teamsSec() {
  return `<section class="vh-sec"><h2>ทีมโค้ช<small>ชื่อโค้ชและผู้เข้าแข่งขันเป็นตัวอย่าง</small></h2>
      <div class="vh-teams">${COACHES.map((c, i) => { const team = SINGERS.filter(s => s.coach === i);
        return `<a class="vh-team" data-team="${i}" style="--c:${c.c}"><i class="co-av">${i + 1}</i><b>${c.n}</b>
          <span class="vh-seats"><i style="width:${100 * team.length / TEAM_SEATS}%"></i></span><small>${team.length}/${TEAM_SEATS} ที่นั่ง</small>
          <span class="vh-faces">${team.slice(0, 4).map(avatar).join('')}</span></a>`; }).join('')}</div>
    </section>`;
}
// 3. singers you follow: their next time on stage
function followSec() {
  if (!VH.follow.size) return '';
  return `<section class="vh-sec"><h2>ศิลปินที่คุณติดตาม</h2>
      <div class="row vh-follow">${[...VH.follow].map(id => SINGERS[id]).map(s => `<a data-singer="${s.id}">${avatar(s)}<b>${s.n}</b><small>ขึ้นเวทีถัดไป Battle · ธ.ค.</small></a>`).join('')}</div>
    </section>`;
}
// 4. performances as vertical shorts, free for everyone and made to be shared
function shortsSec(v) {
  return `<section class="vh-sec"><h2>การแสดง<small>ดูฟรี · แชร์ได้</small></h2>
      <div class="row vh-shorts">${performances(v).slice(0, 10).map((p, i) => `<a class="vh-short" data-short="${i}">${p.pic ? img(p.pic, p.s.n) : ''}
        <span><b>${p.s.n}</b>ทีม${COACHES[p.s.coach].n} · EP.${p.s.ep}</span></a>`).join('')}</div>
    </section>`;
}
// 5 + 6. predictions and the live vote (SIM / True)
function playSec() {
  const all = voiceAll(), g = GAME();
  const pred = !all ? '' : VH.revealed
    ? (VH.pick === PRED.answer ? `<p class="vh-pred-res win">${I.check}<span><b>ทายถูก! คุณได้ที่นั่งแถวหน้า</b>${VOICE_TOUR[PRED.tour][0]} ${dayTh(VOICE_TOUR[PRED.tour][2])} · พบโค้ชหลังเวที · บัตรอยู่ในทัวร์ด้านล่าง</span></p>`
      : `<p class="vh-pred-res">เฉลย: ${PRED.opts[PRED.answer]} · ทายใหม่ได้ทุกตอน</p>`)
    : VH.pick !== null ? `<p class="vh-pred-res">ทายแล้ว: ${PRED.opts[VH.pick]} · ประกาศผลหลัง EP.5 <button class="vh-demo" data-pred-reveal>จำลอง: ประกาศผล</button></p>`
    : '';
  return `<section class="vh-sec"><h2>ทายผลและโหวต${all ? '' : lockNote}</h2>
      <div class="vh-pred${all ? '' : ' off'}" ${all ? '' : 'data-sim'}>
        <span class="vh-prize">${I.gift}ทายถูก ลุ้นแถวหน้าคอนเสิร์ต + พบโค้ช</span>
        <b>${PRED.q}</b>
        <div class="vh-opts">${PRED.opts.map((o, i) => `<button ${all && VH.pick === null ? `data-pred="${i}"` : 'disabled'} class="${VH.pick === i ? 'on' : ''}">${o}</button>`).join('')}</div>
        ${pred}
      </div>
      <div class="vh-extras">
        <a class="${all ? '' : 'off'}" ${all ? 'data-live-vote' : 'data-sim'}><i>${I.check}</i><span><b>โหวตในรอบไลฟ์</b>โหวตในแอประหว่างดู ผลขึ้นทันที</span>${all ? '<em>ลองดู ›</em>' : lockMark}</a>
        <a class="${all ? '' : 'off'}" ${all ? '' : 'data-sim'}><i>${I.friends}</i><span><b>ไลฟ์ถามตอบกับโค้ช</b>หลังจบตอน ทุกวันอาทิตย์</span>${all ? '' : lockMark}</a>
      </div>
    </section>`;
}
function backstageSec(v) {
  const all = voiceAll();
  return `<section class="vh-sec"><h2>หลังเวที${all ? '<small>คลิปใหม่ทุกสัปดาห์</small>' : lockNote}</h2>
      <div class="row vh-clips">${clips(v).map((c, i) => `<a class="vh-clip${all ? '' : ' locked'}" ${all ? `data-vh-clip="${i}"` : 'data-sim'}>
        <span>${img(c.land, c.t)}<i>${all ? I.play : I.lock}</i></span><b>${c.t}</b></a>`).join('')}</div>
    </section>`;
}
// 7. the archive
function pastSec(v) {
  const all = voiceAll(), art = landArt(v);
  return `<section class="vh-sec"><h2>ซีซันก่อนหน้า${all ? '<small>ตัวอย่าง</small>' : lockNote}</h2>
      <div class="row vh-clips">${PAST.map((y, i) => `<a class="vh-clip vh-past${all ? '' : ' locked'}" ${all ? `data-past="${y}"` : 'data-sim'}>
        <span>${art.length ? img(art[(i + 1) % art.length], y) : ''}<em>The Voice ${y}</em><i>${all ? I.play : I.lock}</i></span><b>ซีซัน ${y} · ครบทุกตอน</b></a>`).join('')}</div>
    </section>`;
}
// 8. the tour: free seats with the SIM or True, otherwise a ticket bought with points, TrueMoney or at the counter
function tourSec() {
  const all = voiceAll();
  return `<section class="vh-sec"><h2>ทัวร์คอนเสิร์ต<small>กับร้านในเครือ CP</small></h2>
      <div class="vh-tour">${VOICE_TOUR.map(([city, shop, d], i) => `<a data-tour="${i}"><span class="vh-date">${dayTh(d)}</span><span><b>${city}</b>ลานกิจกรรม ${shop}</span>
        <em>${VH.front.has(i) ? `${I.check}แถวหน้า` : VH.tickets.has(i) ? `${I.check}มีบัตรแล้ว` : all ? 'จองฟรี' : '฿390'}</em></a>`).join('')}</div>
      <p class="vh-note">${all ? 'ที่นั่งฟรีสำหรับลูกค้าทรูและ The Voice SIM' : 'มี The Voice SIM หรือเป็นลูกค้าทรู จองที่นั่งฟรี'}</p>
    </section>`;
}
function voiceHubHtml() {
  const v = voiceItems(), hero = v.main || v.hl || {};
  return `<button class="vh-x" data-vh-x aria-label="ปิด"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="m15 6-6 6 6 6"/></svg></button>
    <header class="vh-hero">${hero.land ? `<img class="vh-bg" src="${esc(hero.land)}" alt="">` : ''}
      <div class="vh-hero-t">${hero.logo ? `<img class="vh-logo" src="${esc(hero.logo)}" alt="The Voice">` : '<h1>The Voice</h1>'}
        <p>The Voice Thailand 2026 · ทั้งแฟรนไชส์ 9 เดือน</p></div>
    </header>
    ${voiceAccess()}
    ${followSec()}
    ${v.live ? `<section class="vh-sec"><div class="vh-live"><i class="live"></i><span><b>ไลฟ์ครั้งถัดไป</b>${new Date(v.live.start).toLocaleString('th-TH', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} น.</span>
</div></section>` : ''}
    ${seasonSec(v)}
    ${teamsSec()}
    ${shortsSec(v)}
    ${playSec()}
    ${backstageSec(v)}
    ${pastSec(v)}
    ${tourSec()}`;
}

// ---- the hub's sheets and overlays ----
const phoneAdd = el => document.querySelector('.phone').appendChild(el);
function sheet(html, onClick) {
  const sh = document.createElement('div');
  sh.className = 'pv-sheet';
  sh.innerHTML = `<div class="pv-sheet-card vh-sheet">${html}<button class="pv-later">ปิด</button></div>`;
  sh.addEventListener('click', e => {
    if (e.target === sh || e.target.closest('.pv-later')) return sh.remove();
    if (onClick) onClick(e, sh);
  });
  return phoneAdd(sh);
}
const followBtn = s => `<button class="pv-cta${VH.follow.has(s.id) ? '2' : ''}" data-follow="${s.id}"><b>${VH.follow.has(s.id) ? 'ติดตามอยู่' : 'ติดตาม'}</b><span>${VH.follow.has(s.id) ? 'แจ้งเตือนทุกครั้งที่ขึ้นเวที' : 'รู้ทันทีเมื่อขึ้นเวทีครั้งถัดไป'}</span></button>`;
function toggleFollow(id) { VH.follow.has(id) ? VH.follow.delete(id) : VH.follow.add(id); paintHub(); }
// a singer: their journey through the rounds, their performance, follow
function singerSheet(id) {
  const s = SINGERS[id], c = COACHES[s.coach];
  const steps = [['Blind Auditions', `EP.${s.ep} · เก้าอี้หัน ${s.turns} ตัว · เลือกทีม${c.n}`, 'done'], ['Battle', 'ธ.ค.', 'next'], ['Knockout', 'ม.ค.', ''], ['Live', 'ก.พ.', '']];
  const draw = () => `${avatar(s).replace('sg-av', 'sg-av big')}<h3>${s.n}</h3><p>ทีม${c.n} · ตัวอย่าง</p>
    <ol class="sg-path">${steps.map(([r, t, st]) => `<li class="${st}"><b>${r}</b>${t}</li>`).join('')}</ol>
    <div class="pv-join">${followBtn(s)}<button class="pv-cta2" data-short-of="${s.id}"><b>ดูการแสดงรอบ Blind</b><span>ดูฟรี · แชร์ได้</span></button></div>`;
  sheet(draw(), (e, sh) => {
    if (e.target.closest('[data-follow]')) { toggleFollow(s.id); sh.querySelector('.vh-sheet').innerHTML = `${draw()}<button class="pv-later">ปิด</button>`; }
    if (e.target.closest('[data-short-of]')) { sh.remove(); voiceShorts(performances(voiceItems()).findIndex(p => p.s.id === s.id)); }
  });
}
function teamSheet(i) {
  const c = COACHES[i], team = SINGERS.filter(s => s.coach === i);
  sheet(`<i class="co-av big" style="--c:${c.c}">${i + 1}</i><h3>ทีม${c.n}</h3><p>${team.length}/${TEAM_SEATS} ที่นั่ง · Blind Auditions ยังไม่จบ</p>
    <div class="vh-roster">${team.map(s => `<a data-singer="${s.id}">${avatar(s)}<span><b>${s.n}</b>EP.${s.ep} · เก้าอี้หัน ${s.turns} ตัว</span><em>${VH.follow.has(s.id) ? 'ติดตามอยู่' : 'ดู ›'}</em></a>`).join('')}</div>`,
    (e, sh) => { const a = e.target.closest('[data-singer]'); if (a) { sh.remove(); singerSheet(+a.dataset.singer); } });
}
// performances: a vertical viewer, tap the sides to move, share out to LINE / TikTok with a link back to NOW
function voiceShorts(start = 0) {
  const list = performances(voiceItems());
  if (!list.length) return;
  let i = Math.max(0, start), t;
  const el = document.createElement('div');
  el.className = 'sv';
  const draw = () => {
    const p = list[i], s = p.s, c = COACHES[s.coach];
    el.innerHTML = `<div class="sv-bars">${list.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>
      <button class="sv-x" aria-label="ปิด">✕</button>
      ${p.pic ? `<img class="sv-pic" src="${esc(p.pic)}" alt="">` : ''}
      <a class="sv-prev" aria-label="ก่อนหน้า"></a><a class="sv-next" aria-label="ถัดไป"></a>
      <div class="sv-side">
        <button data-like class="${VH.liked.has(s.id) ? 'on' : ''}"><svg width="26" height="26" viewBox="0 0 24 24" fill="${VH.liked.has(s.id) ? '#ff3b6b' : 'none'}" stroke="#fff" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><small>${num(1200 + s.id * 317 + (VH.liked.has(s.id) ? 1 : 0))}</small></button>
        <button data-share><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4"/></svg><small>แชร์</small></button>
      </div>
      <div class="sv-info"><span class="sv-who" data-singer="${s.id}">${avatar(s)}<b>${s.n}</b><em>ทีม${c.n}</em></span>
        <p>การแสดงรอบ Blind Auditions · EP.${s.ep} · เก้าอี้หัน ${s.turns} ตัว</p>
        <button class="sv-follow${VH.follow.has(s.id) ? ' on' : ''}" data-follow="${s.id}">${VH.follow.has(s.id) ? 'ติดตามอยู่' : '+ ติดตาม'}</button>
        <button class="sv-full" data-sv-full>ดูเต็มตอน EP.${s.ep} ›</button></div>`;
    clearTimeout(t); t = setTimeout(() => { if (el.isConnected && !el.querySelector('.sv-share') && i < list.length - 1) { i++; draw(); } }, 6000);
  };
  el.addEventListener('click', e => {
    const x = e.target;
    if (x.closest('.sv-x')) { clearTimeout(t); return el.remove(); }
    if (x.closest('.sv-share-x') || x === el.querySelector('.sv-share')) return el.querySelector('.sv-share').remove();
    if (x.closest('[data-copy]')) { x.closest('[data-copy]').textContent = 'คัดลอกแล้ว'; return; }
    if (x.closest('.sv-share')) return;
    const f = x.closest('[data-follow]'); if (f) { toggleFollow(+f.dataset.follow); return draw(); }
    if (x.closest('[data-like]')) { const id = list[i].s.id; VH.liked.has(id) ? VH.liked.delete(id) : VH.liked.add(id); return draw(); }
    if (x.closest('[data-singer]')) { clearTimeout(t); el.remove(); return singerSheet(+x.closest('[data-singer]').dataset.singer); }
    if (x.closest('[data-sv-full]')) {
      const s = list[i].s; clearTimeout(t); el.remove();
      return can(1) ? player(episode(voiceItems(), s.ep), { preview: false, sub: `Blind Auditions · ตอนที่ ${s.ep}` }) : joinSheet({ dataset: { t: 'The Voice 2026', img: (voiceItems().main || {}).poster } });
    }
    if (x.closest('[data-share]')) {
      clearTimeout(t);
      const s = list[i].s, sh = document.createElement('div');
      sh.className = 'sv-share';
      sh.innerHTML = `<div class="sv-share-card"><b>แชร์การแสดงของ${s.n}</b>
        <div class="sv-preview">${list[i].pic ? `<img src="${esc(list[i].pic)}" alt="">` : ''}<span><b>${s.n} · The Voice 2026</b>ดูเต็มตอนบน TrueVisions NOW</span></div>
        <div class="sv-apps"><a style="--c:#06c755">LINE</a><a style="--c:#111;box-shadow:inset 0 0 0 1px #444">TikTok</a><a style="--c:#1877f2">Facebook</a><a style="--c:#333" data-copy>คัดลอกลิงก์</a></div>
        <small>เพื่อนที่เปิดลิงก์ดูการแสดงนี้ได้ฟรี แล้วต่อไปที่ตอนเต็มบน NOW</small>
        <button class="pv-later sv-share-x">ปิด</button></div>`;
      return el.appendChild(sh);
    }
    if (x.closest('.sv-next') && i < list.length - 1) { i++; draw(); }
    else if (x.closest('.sv-prev') && i > 0) { i--; draw(); }
  });
  phoneAdd(el);
  draw();
}
// the live vote: what a live round looks like, the vote panel under the stream, the result as votes come in
function liveVote() {
  const v = voiceItems(), picks = COACHES.map((c, i) => SINGERS.find(s => s.coach === i));
  let voted = null, left = 179;
  const el = document.createElement('div');
  el.className = 'pl lv';
  const draw = () => {
    const share = [38, 24, 21, 17];
    el.innerHTML = `<div class="pl-video">${v.live && v.live.land ? `<img class="pl-bg" src="${esc(v.live.land)}" alt=""><img class="pl-art" src="${esc(v.live.land)}" alt="">` : ''}
        <button class="pl-x" aria-label="ปิด"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button>
        <span class="pl-badge lv-badge"><i class="live"></i>LIVE · ตัวอย่างรอบไลฟ์</span></div>
      <div class="pl-info">
        <h3>โหวตให้คนที่ใช่</h3>
        <p>${voted === null ? `ปิดโหวตใน ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} · โหวตได้ 1 ครั้ง` : 'ขอบคุณที่โหวต · ผลสด'}</p>
        <div class="lv-opts">${picks.map((s, k) => `<button ${voted === null ? `data-vote="${k}"` : 'disabled'} class="${voted === k ? 'on' : ''}">
          ${avatar(s)}<span><b>${s.n}</b>ทีม${COACHES[s.coach].n}</span>${voted === null ? '<em>โหวต</em>' : `<em>${share[k]}%</em><i class="lv-bar" style="width:${share[k]}%"></i>`}</button>`).join('')}</div>
        <p class="pl-demo">ชื่อผู้เข้าแข่งขันเป็นตัวอย่าง</p>
      </div>`;
  };
  const timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); if (voted === null && left > 0) { left--; draw(); } }, 1000);
  el.addEventListener('click', e => {
    if (e.target.closest('.pl-x')) { clearInterval(timer); return el.remove(); }
    const b = e.target.closest('[data-vote]'); if (b) { voted = +b.dataset.vote; draw(); }
  });
  phoneAdd(el);
  draw();
}
// a concert seat: free with the SIM or True (a ticket QR), otherwise bought
function tourSheet(i) {
  const [city, shop, d] = VOICE_TOUR[i], when = `${dayTh(d)} · 18:00 น. · ลานกิจกรรม ${shop} ${city}`;
  const ticket = () => `<h3>บัตรของคุณ</h3><p>The Voice ทัวร์คอนเสิร์ต · ${when}${VH.front.has(i) ? '<br><b>ที่นั่งแถวหน้า · พบโค้ชหลังเวที</b> (รางวัลทายผล)' : ''}</p><div class="vh-ticket">${qrSvg(11 + i)}<small>แสดง QR นี้ที่ทางเข้า</small></div>`;
  if (VH.tickets.has(i)) return sheet(ticket());
  const give = (sh, msg) => { VH.tickets.add(i); paintHub(); sh.querySelector('.vh-sheet').innerHTML = `${ticket()}<p class="vh-got">${I.check}${msg}</p><button class="pv-later">ปิด</button>`; };
  if (voiceAll()) return sheet(`<h3>The Voice ทัวร์ ${city}</h3><p>${when}</p>
      <div class="pv-join"><button class="pv-cta" data-free><b>จองที่นั่งฟรี</b><span>สิทธิ์${AS === 'sim' ? ' The Voice SIM' : 'ลูกค้าทรู'} · 1 ที่ต่อบัญชี</span></button></div>`,
    (e, sh) => { if (e.target.closest('[data-free]')) give(sh, 'จองแล้ว · ฟรี'); });
  sheet(`<h3>The Voice ทัวร์ ${city}</h3><p>${when} · บัตร ฿390</p>
      <div class="pl-pay-card vh-buy">
        <a data-buy="all"><i class="mark"><img src="/img/cp/allmember.svg" alt=""></i><span><b>แลก 3,900 แต้ม ALL member</b>แต้มที่มีอยู่ 3,450 · ไม่พอ</span></a>
        <a data-buy="tmn"><i><img src="/img/cp/truemoney.png" alt=""></i><span><b>จ่าย ฿390 ผ่าน TrueMoney</b>ยืนยันด้วยนิ้วเดียว</span></a>
        <a data-buy="counter"><i class="mark"><img src="/img/cp/7eleven.svg" alt=""></i><span><b>จ่ายที่เคาน์เตอร์ 7-Eleven</b>แสดงบาร์โค้ดให้พนักงาน</span></a>
        <a data-sim><i class="sim-ico">SIM</i><span><b>หรือซื้อ The Voice SIM ฿99</b>ได้ที่นั่งฟรี พร้อมดูทุกรายการ</span></a>
      </div>`,
    (e, sh) => {
      const b = e.target.closest('[data-buy]');
      if (e.target.closest('[data-sim]')) { sh.remove(); return simSheet(); }
      if (!b || b.dataset.buy === 'all') return;
      if (b.dataset.buy === 'tmn') return give(sh, 'ชำระผ่าน TrueMoney แล้ว');
      sh.querySelector('.vh-sheet').innerHTML = `<h3>จ่ายที่เคาน์เตอร์ 7-Eleven</h3><p>แสดงบาร์โค้ดนี้ให้พนักงาน · ฿390</p>
        <div class="pl-barcode">${barcode()}<small>8 850999 390${String(i).padStart(3, '0')}</small></div>
        <div class="pv-join"><button class="pv-cta" data-paid><b>จำลอง: ชำระที่เคาน์เตอร์แล้ว</b><span>บัตรเข้าแอปทันทีเมื่อร้านยืนยัน</span></button></div><button class="pv-later">ปิด</button>`;
      sh.querySelector('[data-paid]').onclick = ev => { ev.stopPropagation(); give(sh, 'ชำระที่ 7-Eleven แล้ว'); };
    });
}
function predict(k) {
  VH.pick = k; paintHub();
}
function reveal() {   // the demo's guess at 2 wins; a real draw would pick among the right answers
  VH.revealed = true;
  if (VH.pick === PRED.answer) { VH.tickets.add(PRED.tour); VH.front.add(PRED.tour); }
  paintHub();
}
// On home: The Voice's brand band, Lemino's (app.js hub-solo) in its red; everything in it opens the hub
EXTRA_SHELVES.voice_brand = () => {
  const v = voiceItems(), shows = [v.main, v.hl].filter(Boolean);
  if (!shows.length) return '';
  // one line, like Lemino's: what the band is, or for a non-member the way in
  const tag = can(1) ? 'ทั้งแฟรนไชส์ ทุกซีซัน และไลฟ์' : 'ไม่ต้องย้ายค่าย ดูได้ด้วย The Voice SIM';
  return `<section class="shelf hub hub-solo hub-bgh hub-voice"><div class="hub-body"><div class="hub-stage">
      <h2 class="hub-name">${v.main && v.main.logo ? `<img class="hub-logo" src="${esc(v.main.logo)}" alt="The Voice" data-trim>` : '<span class="hub-logo wm-text">The Voice</span>'}</h2>
      <p>${tag}</p>
      <a class="hub-btn" data-voice>ดูทั้งหมด</a></div>
      ${row(shows, it => `<a class="poster${can(1) ? '' : ' locked'}" data-voice>${img(it.poster, it.t, 320)}${can(1) ? '' : lockMark}</a>`)}
    </div></section>`;
};
function voiceHub() {
  let el = document.querySelector('.vh');
  if (!el) {
    el = document.createElement('div');
    el.className = 'vh';
    el.addEventListener('click', e => {
      const t = e.target, at = sel => t.closest(sel);
      if (at('[data-vh-x]')) return el.remove();
      if (at('[data-pred-reveal]')) return reveal();
      const pr = at('[data-pred]'); if (pr) return predict(+pr.dataset.pred);
      if (at('[data-sim]')) return simSheet();
      const j = at('[data-join]'); if (j) return join(j.dataset.join);
      const lk = at('[data-join-sheet]'); if (lk) return joinSheet(lk);
      const rd = at('[data-round]'); if (rd) { VH.round = +rd.dataset.round; return paintHub(); }
      const ep = at('[data-vh-ep]');
      if (ep) return player(episode(voiceItems(), +ep.dataset.vhEp), { preview: false, sub: `Blind Auditions · ตอนที่ ${ep.dataset.vhEp}` });
      const tm = at('[data-team]'); if (tm) return teamSheet(+tm.dataset.team);
      const sg = at('[data-singer]'); if (sg) return singerSheet(+sg.dataset.singer);
      const sh = at('[data-short]'); if (sh) return voiceShorts(+sh.dataset.short);
      if (at('[data-live-vote]')) return liveVote();
      const c = at('[data-vh-clip]');
      if (c) return player(clips(voiceItems())[+c.dataset.vhClip], { preview: false, sub: 'หลังเวที' });
      const ps = at('[data-past]');
      if (ps) { const v = voiceItems(); return player({ t: `The Voice ${ps.dataset.past}`, poster: (v.main || {}).poster }, { preview: false, sub: `ซีซัน ${ps.dataset.past} · ตอนที่ 1` }); }
      const to = at('[data-tour]'); if (to) return tourSheet(+to.dataset.tour);
    });
    document.querySelector('.phone').appendChild(el);
  }
  VH.round = VOICE_STAGES.findIndex(st => st[2]);
  el.innerHTML = voiceHubHtml();
  el.scrollTop = 0;
}
const paintHub = () => { const el = document.querySelector('.vh'); if (el) { const y = el.scrollTop; el.innerHTML = voiceHubHtml(); el.scrollTop = y; } };
// the feed's own The Voice shelf would be a second Voice band; this page's (above) ties into the hub
EXTRA_SHELVES.background_header_shelf = s => /voice/i.test(s.title) ? '' : headerBand(s);

// ---------- the 7-Eleven loop: an ad in store → scan → claim → pay if needed → play ----------
// The in-store poster (beside the phone in the demo panel) advertises the rail's first premium title. Scanning it gives
// anyone episode 1 free; True and CP members can watch the whole thing, everyone else can buy the season on the spot
// with ALL member points, TrueMoney or at the 7-Eleven counter, or switch to True.
// the Thai lineup's poster is The Voice (its SIM is sold at the same counter); the international one leads the rail
const storeItem = () => (LINEUP === 'th' && SHELVES.length && voiceItems().main) || (RAIL && RAIL.items[0]) || null;
// a QR-looking pattern (not a real code): three finder squares and seeded noise
function qrSvg(seed = 7) {
  let x = seed, cells = '';
  const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const finder = (r, c) => r < 7 && c < 7 || r < 7 && c > 13 || r > 13 && c < 7;
  for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++) if (!finder(r, c) && rnd() > .52) cells += `M${c} ${r}h1v1h-1z`;
  const box = (x, y) => `<path d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z" fill-rule="evenodd"/>`;
  return `<svg viewBox="-1 -1 23 23" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#111"><path d="${cells}"/>${box(0, 0)}${box(14, 0)}${box(0, 14)}</g></svg>`;
}
// a barcode for paying at the counter
const barcode = () => `<svg viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">${
  Array.from({ length: 48 }, (_, i) => `<rect x="${i * 2.5}" width="${[1, 1.5, .6, 2][(i * 7) % 4]}" height="40"/>`).join('')}</svg>`;

function drawStore() {
  const el = document.querySelector('.store'), it = storeItem();
  if (!el || !it) return;
  el.hidden = false;
  el.innerHTML = `<small>โปสเตอร์ในร้าน 7-Eleven</small>
    <button class="store-ad" data-store-scan>
      <i class="store-band"></i>
      <img src="${esc(it.poster)}" alt="">
      <span class="store-copy"><b>${esc(it.t)}</b>ดูได้แล้ววันนี้ บน TrueVisions NOW</span>
      <span class="store-qr">${qrSvg()}<em>สแกนดูตอนแรกฟรี</em></span>
    </button>
    <small>กดที่โปสเตอร์เพื่อจำลองการสแกน · <a data-print>พิมพ์สำหรับทดสอบ</a></small>`;
  el.querySelector('[data-store-scan]').onclick = () => scanSheet();
  el.querySelector('[data-print]').onclick = () => printPoster(it);
}
// A paper copy of the store poster for user tests (task 4 hands it over; ?clean hides the panel it lives in)
function printPoster(it) {
  const w = open('', '_blank');
  if (!w) return;
  w.document.write(`<!doctype html><html lang="th"><meta charset="utf-8"><title>โปสเตอร์ 7-Eleven</title>
    <style>@page { size: A5; margin: 0 } body { margin: 0; font: 16px 'Better Together', system-ui, sans-serif; }
      .p { width: 148mm; height: 210mm; display: flex; flex-direction: column; overflow: hidden; }
      .band { height: 7mm; background: linear-gradient(#f58220 0 33%, #00843d 33% 66%, #ee2737 66%); }
      .p img { flex: 1; min-height: 0; width: 100%; object-fit: cover; }
      .foot { display: flex; align-items: center; gap: 8mm; padding: 7mm 9mm; }
      .foot b { display: block; font-size: 26px; } .foot svg { width: 34mm; height: 34mm; flex: none; }
      .foot em { display: block; margin-top: 2mm; font-style: normal; font-weight: 700; color: #ee2737; }</style>
    <div class="p"><i class="band"></i><img src="${esc(it.poster)}" alt="">
      <div class="foot">${qrSvg()}<span><b>${esc(it.t)}</b>ดูได้แล้ววันนี้ บน TrueVisions NOW<em>สแกนดูตอนแรกฟรี</em></span></div></div>
    <script>document.images[0].onload = () => print();<\/script></html>`);
  w.document.close();
}

// Camera: the store poster in the viewfinder, the QR is "found" after a moment and the claim sheet slides up
function scanSheet() {
  const it = storeItem(), sheet = document.createElement('div');
  sheet.className = 'pv-scanner';
  sheet.innerHTML = `<button class="pv-x" aria-label="ปิด">✕</button>
    <div class="pv-view">${it ? `<img class="cam" src="${esc(it.poster)}" alt=""><span class="cam-qr">${qrSvg()}</span>` : ''}<i></i></div>
    <p><b>สแกนรับสิทธิ์</b>เล็งกล้องไปที่ QR บนโฆษณาในร้าน 7-Eleven หรือบนใบเสร็จ</p>`;
  let timer;
  sheet.querySelector('.pv-x').onclick = () => { clearTimeout(timer); sheet.remove(); };
  document.querySelector('.phone').appendChild(sheet);
  if (!it) return;
  timer = setTimeout(() => { sheet.querySelector('.pv-view').classList.add('found'); }, 1300);
  setTimeout(() => { if (sheet.isConnected) { sheet.remove(); claimSheet(it); } }, 2000);
}

// What the scan unlocked: members watch it all, anyone else gets episode 1 free
function claimSheet(it) {
  const member = can(1), sheet = document.createElement('div');
  sheet.className = 'pv-sheet';
  sheet.innerHTML = `<div class="pv-sheet-card">
      <span class="claim-src"><img src="/img/cp/7eleven.svg" alt="">พบสิทธิ์จากโฆษณา 7-Eleven</span>
      <img src="${esc(it.poster)}" alt="">
      <h3>${esc(it.t)}</h3>
      <p>${member ? `${AS === 'true' ? 'ลูกค้าทรู' : 'สมาชิก CP'}ดูได้ทุกตอน รับแต้มทุกนาทีที่ดู` : 'ตอนแรกดูฟรี ไม่ต้องสมัคร · ดูต่อจ่ายได้ทันที'}</p>
      <div class="pv-join"><button class="pv-cta" data-play><b>${member ? 'ดูเลย' : 'ดูตอนแรกฟรี'}</b><span>ซีซัน 1 · ตอนที่ 1</span></button></div>
      <button class="pv-later">ไว้ทีหลัง</button>
    </div>`;
  sheet.addEventListener('click', e => {
    if (e.target.closest('[data-play]')) { sheet.remove(); return player(it, { preview: !member, store: true }); }
    if (e.target === sheet || e.target.closest('.pv-later')) sheet.remove();
  });
  document.querySelector('.phone').appendChild(sheet);
}

// ---------- mock player ----------
// Demo time runs fast (1 second = 2 minutes). Members' minutes go to the watch meter and points toast as they land;
// a preview stops at the end of episode 1 with the ways to keep watching.
const EP_MIN = 50, MIN_PER_SEC = 2, PREVIEW_END = 24;
const plClock = m => `${Math.floor(m)}:00`;
function player(it, { preview, store, sub, start = 0, progress, end, close }) {
  const el = document.createElement('div'), member = can(1), g = GAME();   // a package buyer (price variant) earns no points
  let min = start, playing = true, timer;
  el.className = 'pl';
  el.innerHTML = `<div class="pl-video">
      <img class="pl-bg" src="${esc(it.poster)}" alt=""><img class="pl-art" src="${esc(it.poster)}" alt="">
      <button class="pl-x" aria-label="ปิด"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button>
      <span class="pl-badge">${preview ? 'ตอนแรกฟรี' : AS === 'true' ? 'ลูกค้าทรู' : AS === 'sim' ? 'The Voice SIM' : PAID ? 'NOW Premium' : 'สมาชิก CP'}</span>
      <button class="pl-pp" aria-label="เล่น/หยุด"></button>
      <div class="pl-bottom"><span class="pl-time">0:00 / ${EP_MIN}:00</span><div class="pl-bar"><i></i></div></div>
    </div>
    <div class="pl-info">
      ${store ? '<span class="pl-src"><img src="/img/cp/7eleven.svg" alt="">จากโฆษณา 7-Eleven</span>' : ''}
      <h3>${esc(it.t)}</h3>
      <p>${esc(sub || 'ซีซัน 1 · ตอนที่ 1')}</p>
      ${member && g ? `<div class="pl-earn">${I.flame}<span>สะสมแต้มอยู่ · วันนี้ <b data-pl-min>${GAME().watched}</b> นาที</span><em>${GAME().mult > 1 ? `x${GAME().mult}` : ''}</em></div>`
        : `<div class="pl-earn off">${I.lock}<span>ลูกค้าทรูได้แต้มทุกครั้งที่ดู</span></div>`}
      <p class="pl-demo">เดโม: 1 วินาที = ${MIN_PER_SEC} นาที</p>
    </div>
    <div class="pl-toasts"></div>`;
  const $ = s => el.querySelector(s), pp = $('.pl-pp');
  const paint = () => {
    $('.pl-bar i').style.width = `${100 * min / EP_MIN}%`;
    $('.pl-time').textContent = `${plClock(min)} / ${EP_MIN}:00`;
    pp.innerHTML = playing ? '<svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg width="34" height="34" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>';
  };
  const toast = html => {
    const t = document.createElement('div'); t.className = 'pl-toast'; t.innerHTML = html;
    $('.pl-toasts').appendChild(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3000);
  };
  const tick = () => {
    if (!playing) return;
    min = Math.min(EP_MIN, min + MIN_PER_SEC);
    if (member && g) {
      addWatch(MIN_PER_SEC).forEach(([m, p]) => toast(`<b>+${p} TruePoint</b><span>ดูครบ ${m < 60 ? `${m} นาที` : `${m / 60} ชม.`} วันนี้</span>`));
      const pm = $('[data-pl-min]'); if (pm) pm.textContent = GAME().watched;
    }
    if (preview && min >= PREVIEW_END) { playing = false; paywall(); }
    if (progress) progress(min);
    if (min >= EP_MIN) { playing = false; if (end) end(toast); }
    paint();
  };
  // end of the free episode: buy the season right here, or switch to True
  const paywall = () => {
    const pw = document.createElement('div');
    pw.className = 'pl-pay';
    pw.innerHTML = `<div class="pl-pay-card">
        <h3>ตอนแรกจบแล้ว ดูต่อทั้งซีซัน</h3>
        <p>${esc(it.t)} · ซีซัน 1 ทุกตอน</p>
        <a data-pay="all"><i class="mark"><img src="/img/cp/allmember.svg" alt=""></i><span><b>แลก 1,200 แต้ม ALL member</b>แต้มที่มีอยู่ 3,450</span></a>
        <a data-pay="tmn"><i><img src="/img/cp/truemoney.png" alt=""></i><span>${TEST.offer === 'price'   // the price variant's one package, so ฿149 means one thing
          ? `<b>สมัคร NOW Premium ${PRICE_TXT}</b>ดู True Exclusive ทุกเรื่อง · จ่ายผ่าน TrueMoney` : '<b>จ่าย ฿149 ผ่าน TrueMoney</b>ยืนยันด้วยนิ้วเดียว'}</span></a>
        ${/voice/i.test(it.t) ? `<a data-pay="sim"><i class="sim-ico">SIM</i><span><b>ซื้อ The Voice SIM ฿99</b>ดู The Voice ทุกรายการ ไม่ต้องย้ายค่าย</span></a>` : ''}
        <a data-pay="counter"><i class="mark"><img src="/img/cp/7eleven.svg" alt=""></i><span><b>จ่ายที่เคาน์เตอร์ 7-Eleven</b>แสดงบาร์โค้ดให้พนักงาน</span></a>
        <button class="pv-cta" data-pay="true"><b>ย้ายมาทรู ดูฟรีทุกตอน</b><span>ไม่มีโฆษณา และสะสมแต้ม x2</span></button>
        <button class="pv-later" data-pay-later>ไว้ทีหลัง</button>
      </div>`;
    const unlock = msg => {
      pw.remove(); preview = false;
      $('.pl-badge').textContent = AS === 'true' ? 'ลูกค้าทรู' : AS === 'sim' ? 'The Voice SIM' : PAID ? 'NOW Premium' : 'ซื้อทั้งซีซันแล้ว';
      toast(`<b>${msg}</b><span>ดูต่อได้เลย</span>`); playing = true; paint();
    };
    pw.addEventListener('click', e => {
      if (e.target.closest('[data-pay-later]')) { clearInterval(timer); return el.remove(); }   // no way out = stuck
      const b = e.target.closest('[data-pay]'); if (!b) return;
      if (b.dataset.pay === 'true') { join('true'); return setTimeout(() => unlock('ปลดล็อกทุกตอนแล้ว'), 1900); }
      if (b.dataset.pay === 'sim') return simFlow(pw.querySelector('.pl-pay-card'), () => { join('sim'); setTimeout(() => unlock('เปิดสิทธิ์ The Voice แล้ว'), 1900); });
      if (b.dataset.pay === 'tmn' && TEST.offer === 'price') { PAID = true; paintAs(); return unlock('สมัคร NOW Premium แล้ว'); }
      if (b.dataset.pay !== 'counter') return unlock('ชำระเงินสำเร็จ');
      pw.querySelector('.pl-pay-card').innerHTML = `<h3>จ่ายที่เคาน์เตอร์ 7-Eleven</h3>
        <p>แสดงบาร์โค้ดนี้ให้พนักงาน · ฿149</p>
        <div class="pl-barcode">${barcode()}<small>8 850999 220147</small></div>
        <button class="pv-cta" data-paid><b>จำลอง: ชำระที่เคาน์เตอร์แล้ว</b><span>แอปปลดล็อกให้ทันทีเมื่อร้านยืนยัน</span></button>`;
      pw.querySelector('[data-paid]').onclick = ev => { ev.stopPropagation(); unlock('ชำระที่ 7-Eleven แล้ว'); };
    });
    el.appendChild(pw);
  };
  pp.onclick = () => { if (min < EP_MIN && !el.querySelector('.pl-pay')) { playing = !playing; paint(); } };
  $('.pl-x').onclick = () => { clearInterval(timer); el.remove(); if (close) close(); };
  document.querySelector('.phone').appendChild(el);
  paint();
  timer = setInterval(tick, 1000);
}

// Buying The Voice SIM from the app: an eSIM bought and installed through the True app (NOW hands off to it) (e-KYC with the ID card, as every Thai SIM
// needs), or reserved in the app and picked up at the nearest 7-Eleven. Either way the app sees the True SIM and opens the rights
function simFlow(card, done) {
  const step = html => { card.innerHTML = html; };
  step(`<h3>The Voice SIM ฿99</h3>
    <p>ซิมเติมเงินทรู ดู The Voice ทุกรายการ 9 เดือน · ใช้คู่กับเบอร์เดิมได้ ไม่ต้องย้ายค่าย</p>
    <a data-way="esim"><i><img src="/img/cp/true.png" alt=""></i><span><b>eSIM ผ่านแอปทรู · พร้อมใน 3 นาที</b>ซื้อและติดตั้งในแอปทรู ไม่ต้องไปร้าน</span></a>
    <a data-way="store"><i class="mark"><img src="/img/cp/7eleven.svg" alt=""></i><span><b>รับซิมที่ 7-Eleven ใกล้คุณ</b>จองในแอป จ่ายและรับซิมที่ร้าน</span></a>
    <small class="sim-note">${I.check}เครื่องนี้รองรับ eSIM · 2 ซิมในเครื่องเดียว</small>`);
  card.onclick = e => {
    e.stopPropagation();
    const way = e.target.closest('[data-way]');
    if (way && way.dataset.way === 'esim') return step(`<h3>eSIM The Voice</h3>
      <p>เปิดแอปทรูทำต่อ ประมาณ 3 นาที แล้วกลับมาดูที่นี่</p>
      <ol class="pl-steps"><li><b>จ่าย ฿99 ผ่าน TrueMoney</b>หรือบัตรเครดิต</li><li><b>ยืนยันตัวตน</b>ถ่ายบัตรประชาชนและสแกนหน้า ตามกฎ กสทช.</li><li><b>กด "เพิ่ม eSIM" ที่มือถือถาม</b>เบอร์เดิมยังใช้ได้ตามปกติ</li></ol>
      <button class="pv-cta" data-sim-go><b>ไปที่แอปทรู</b><span>จำลอง: ซื้อและติดตั้งเสร็จแล้ว</span></button>`);
    if (way) return step(`<h3>รับซิมที่ 7-Eleven</h3>
      <p>สาขาลาดพร้าว 71 · 350 ม. · เปิด 24 ชม. · จองไว้ให้ 3 วัน</p>
      <div class="pl-barcode">${barcode()}<small>8 850999 410992</small></div>
      <ol class="pl-steps"><li><b>แสดงบาร์โค้ดนี้ จ่าย ฿99</b>พร้อมบัตรประชาชน พนักงานลงทะเบียนซิมให้</li><li><b>ใส่ซิม</b>แอปเปิดสิทธิ์ให้อัตโนมัติ ไม่ต้องกรอกรหัส</li></ol>
      <button class="pv-cta" data-sim-go><b>จำลอง: รับซิมและใส่แล้ว</b><span>แอปตรวจพบซิมทรูและเปิดสิทธิ์</span></button>`);
    const go = e.target.closest('[data-sim-go]');
    if (go) {
      go.disabled = true;
      go.innerHTML = '<b>กำลังเปิดใช้ซิม…</b><span>ตรวจพบซิมทรูในเครื่อง</span>';
      setTimeout(done, 1200);
    }
  };
}
function simSheet() {
  const sheet = document.createElement('div');
  sheet.className = 'pv-sheet';
  sheet.innerHTML = '<div class="pl-pay-card"></div>';
  simFlow(sheet.firstChild, () => { sheet.remove(); join('sim'); });
  sheet.addEventListener('click', e => e.target === sheet && sheet.remove());
  document.querySelector('.phone').appendChild(sheet);
}

// The way in, from anything locked: a bottom sheet with what you tapped and the ways to join
// (the price variant: one package at one price instead, for anything the package covers)
function joinSheet(el) {
  const sheet = document.createElement('div'), t = el.dataset.t || 'True Exclusive', pic = el.dataset.img;
  const price = !('club' in el.dataset) && priceFor(+(el.dataset.need || 1));   // the package covers content, not the club
  sheet.className = 'pv-sheet';
  sheet.innerHTML = `<div class="pv-sheet-card">
      ${pic ? `<img src="${esc(pic)}" alt="">` : `<i class="pv-sheet-ico">${TRUE_MARK}</i>`}
      <h3>${el.dataset.h ? esc(el.dataset.h) : `ดู ${esc(t)} ได้ทันที`}</h3>
      ${price ? `<p>แพ็กเกจ NOW Premium · ยกเลิกได้ทุกเมื่อ</p>
      <div class="pv-join"><button class="pv-cta" data-join="paid"><b>สมัคร ${PRICE_TXT}</b><span>ดู True Exclusive ได้ทุกเรื่อง</span></button></div>`
      : `<p>${outsider() ? 'สิทธิ์นี้สำหรับลูกค้าทรูและสมาชิกเครือ CP' : 'สิทธิ์นี้สำหรับลูกค้าทรู'}</p>
      ${joinButtons(t)}`}
      <button class="pv-later">ไว้ทีหลัง</button>
    </div>`;
  sheet.addEventListener('click', e => {
    const j = e.target.closest('[data-join]'), sim = e.target.closest('[data-sim]'), vf = e.target.closest('[data-verify]');
    if (j) join(j.dataset.join);
    if (sim) simSheet();
    if (vf) verifySheet();
    if (j || sim || vf || e.target === sheet || e.target.closest('.pv-later')) sheet.remove();
  });
  document.querySelector('.phone').appendChild(sheet);
}

// Confirming you're already True: the number on your True plan -> an SMS code (it arrives as a notification and types
// itself in) -> checked with True -> linked, and the tab unlocks. In the demo the other-network persona's number isn't
// True, so it lands on the ways to switch instead
// opts.num + opts.done (the first-run flow): the number was already found, so it starts at the code and, once
// checked, hands back instead of showing its own result
function verifySheet(opts = {}) {
  const isTrue = AS !== 'ais', code = '482913';
  let num = opts.num || ACCOUNT.mobile, view = 'num', err = '';
  const fmt = n => n.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3');
  const views = {
    num: () => `<i class="vf-ico"><img src="/img/cp/true.png" alt=""></i><h3>ยืนยันว่าเป็นลูกค้าทรู</h3>
      <p>ใส่เบอร์ทรูมูฟ เอช ที่ใช้อยู่ เราจะส่งรหัสยืนยันทาง SMS แล้วเชื่อมสิทธิ์เข้ากับบัญชี NOW นี้</p>
      <label class="vf-num"><span>เบอร์มือถือ</span><input inputmode="tel" maxlength="12" value="${fmt(num)}" data-vf-num></label>
      ${err ? `<p class="vf-err">${err}</p>` : ''}
      <button class="pv-cta" data-vf-send><b>ส่งรหัสยืนยัน</b><span>ฟรี ไม่มีค่าใช้จ่าย</span></button>`,
    otp: (n = 0) => `<h3>ใส่รหัส 6 หลัก</h3><p>ส่งทาง SMS ไปที่ ${fmt(num)} · <button class="vf-link" data-vf-back>แก้เบอร์</button></p>
      <div class="vf-otp">${[...code].map((d, i) => `<i class="${i < n ? 'on' : i === n ? 'cur' : ''}">${i < n ? d : ''}</i>`).join('')}</div>
      <p class="vf-ref">รหัสอ้างอิง K7Q2 · ส่งใหม่ได้ใน 0:30</p>`,
    check: () => `<div class="vf-wait"><span class="vf-spin"></span><b>กำลังตรวจสอบกับทรู</b><small>${fmt(num)}</small></div>`,
    ok: () => `<p class="ev-done">${I.check}ยืนยันแล้ว</p><h3>ลูกค้าทรูมูฟ เอช รายเดือน</h3><p>${fmt(num)} เชื่อมกับบัญชี NOW นี้แล้ว สิทธิ์ใช้ได้ทุกแอปในเครือ</p>
      <ul class="vf-got">${['True Exclusive ไม่มีโฆษณา ทุกเรื่อง', 'ตั๋วหนังฟรีทุกเดือน', 'แต้ม x2 ทุกครั้งที่ดู'].map(t => `<li>${I.check}${t}</li>`).join('')}</ul>
      <button class="pv-cta" data-vf-done><b>เริ่มรับสิทธิ์</b><span>รางวัลเดือนนี้พร้อมใช้แล้ว</span></button>`,
    no: () => `<i class="vf-ico no">!</i><h3>เบอร์นี้ยังไม่ใช่ลูกค้าทรู</h3>
      <p>${fmt(num)} เป็นเบอร์ค่ายอื่น ย้ายมาทรูเบอร์เดิมเพื่อรับทุกสิทธิ์ หรือเริ่มฟรีด้วย ALL member</p>
      <div class="pv-join"><button class="pv-cta" data-join="true"><b>ย้ายมาทรู เบอร์เดิม</b><span>ออนไลน์ 15 นาที · ได้ทุกสิทธิ์</span></button>
        <button class="pv-cta2" data-join="cp"><b>สมัคร ALL member ฟรี</b><span>ได้ซีรีส์พรีเมียมและกิจกรรมสมาชิก</span></button></div>
      <button class="vf-link vf-again" data-vf-back>ลองเบอร์อื่น</button>`,
  };
  const sh = sheet(`<div class="ev-sh vf-sh">${views.num()}</div>`, (e, sh) => {
    if (e.target.closest('[data-vf-back]')) { err = ''; return go('num'); }
    if (e.target.closest('[data-vf-done]')) { sh.remove(); return join('true', 'verified'); }
    const j = e.target.closest('[data-join]');
    if (j) { sh.remove(); return join(j.dataset.join); }
    if (e.target.closest('[data-vf-send]')) {
      const digits = sh.querySelector('[data-vf-num]').value.replace(/\D/g, '');
      if (!/^0[689]\d{8}$/.test(digits)) { err = 'ใส่เบอร์มือถือ 10 หลัก ขึ้นต้นด้วย 06 08 หรือ 09'; return go('num'); }
      num = digits; err = ''; send();
    }
  });
  // the SMS drops in from the top, then the code fills in a digit at a time
  const send = () => {
    go('otp');
      later(1200, () => {
        const sms = document.createElement('div');
        sms.className = 'vf-sms';
        sms.innerHTML = `<i><img src="/img/cp/true.png" alt=""></i><span><b>TrueID</b>รหัสยืนยันของคุณคือ ${code} (Ref: K7Q2) ห้ามบอกรหัสนี้กับผู้อื่น</span>`;
        phoneAdd(sms);
        setTimeout(() => sms.classList.add('out'), 2600);
        setTimeout(() => sms.remove(), 3000);
        [...code].forEach((d, i) => later(500 + i * 110, () => go('otp', i + 1)));
        later(500 + code.length * 110 + 300, () => { go('check'); later(1300, () => {
          if (isTrue && opts.done) { sh.remove(); return opts.done(num); }
          go(isTrue ? 'ok' : 'no');
        }); });
      });
  };
  const box = sh.querySelector('.vf-sh');
  const go = (v, n) => { view = v; box.innerHTML = views[v](n); };
  const later = (ms, f) => setTimeout(() => sh.isConnected && f(), ms);
  if (opts.num) send();
}

// Joining: a full-screen CI moment, then the app redraws as the new member
function join(as, how) {
  const done = document.createElement('div');
  done.className = 'pv-welcome';
  const copy = how === 'verified' ? ['ยืนยันลูกค้าทรูแล้ว', 'ปลดล็อกทุกสิทธิ์ แต้ม x2 เริ่มนับตั้งแต่วันนี้'] : {
    true: ['ยินดีต้อนรับสู่ทรู', 'ปลดล็อกซีรีส์พรีเมียม ไม่มีโฆษณา และจอเพิ่มให้คนในบ้านแล้ว'],
    sim: ['The Voice SIM พร้อมใช้', 'เปิดสิทธิ์ The Voice ทุกรายการแล้ว'],
    cp: ['ยินดีต้อนรับสู่ ALL\u00a0member', 'ปลดล็อกซีรีส์พรีเมียมแล้ว'],
    paid: ['สมัคร NOW Premium แล้ว', 'ดู True Exclusive ได้ทุกเรื่อง'],
  }[as];
  done.innerHTML = `${swoosh('welcome')}<i>${as === 'sim' ? '<b class="sim-big">SIM</b>' : TRUE_MARK}</i>
    <h3>${copy[0]}</h3>
    <p>${copy[1]}</p>`;
  done.onclick = () => done.remove();
  document.querySelector('.phone').appendChild(done);
  setTimeout(() => done.classList.add('out'), 1800);
  setTimeout(() => done.remove(), 2300);
  JOINED_AT = Date.now();
  if (as === 'paid') { PAID = true; paintAs(); } else setAs(as);
  // activation finishes across the systems: the entitlement states flip to active
  setTimeout(() => document.querySelectorAll('[data-ent-state]').forEach(el => { el.classList.remove('busy'); el.textContent = 'ใช้งานอยู่'; }), ACTIVATE_MS);
}

let SHELVES = [];
function setAs(as) {
  AS = as;
  PAID = false;
  SUB = null;   // iap.js: switching persona drops the free user's package
  applyCard();
  try { localStorage.setItem(AS_KEY, as); } catch (e) {}
  const u = new URL(location.href);
  if (u.searchParams.has('as')) { u.searchParams.set('as', as); history.replaceState(null, '', u.pathname + u.search); }
  paintAs();
  if (!document.getElementById('priv').hidden) startOnboard();
}
function setTest(k, v) {
  TEST[k] = v;
  try { localStorage.setItem(`now-cp-${k}`, v); } catch (e) {}
  const u = new URL(location.href);
  if (u.searchParams.has(k)) { u.searchParams.set(k, v); history.replaceState(null, '', u.pathname + u.search); }
  paintAs();
}
// redraw what depends on who's watching: the switch, the privilege space and the rail (the hero is left alone)
function paintAs() {
  document.body.dataset.as = AS;
  document.body.dataset.poster = TEST.poster;
  document.querySelectorAll('.persona button[data-test]').forEach(b => b.classList.toggle('on', TEST[b.dataset.test] === b.dataset.v));
  document.querySelectorAll('.persona button[data-as]').forEach(b => b.classList.toggle('on', b.dataset.as === AS));
  document.querySelectorAll('.persona button[data-lineup]').forEach(b => b.classList.toggle('on', b.dataset.lineup === LINEUP));
  document.querySelectorAll('.persona button[data-plan-set]').forEach(b => b.classList.toggle('on', b.dataset.planSet === (MY_PLAN || '')));
  document.querySelectorAll('.persona button[data-linked]').forEach(b => b.classList.toggle('on', (b.dataset.linked === '1') === LINKED));
  document.querySelectorAll('.persona button[data-card]').forEach(b => b.classList.toggle('on', b.dataset.card === CARD));
  document.getElementById('priv').dataset.card = AS === 'true' && LINKED ? CARD : '';   // the page's glow follows the card
  if (!SHELVES.length) return;
  document.getElementById('priv').innerHTML = privilege(SHELVES);
  const tx = document.querySelector('.tx');
  if (tx && RAIL) tx.outerHTML = EXTRA_SHELVES.true_exclusive(RAIL);
  const vb = document.querySelector('.hub-voice');
  if (vb) { vb.outerHTML = EXTRA_SHELVES.voice_brand(); document.querySelectorAll('.hub-voice [data-trim]').forEach(trimLogo); }
  paintHub();
}

(() => {
  const space = document.getElementById('priv'), phone = document.querySelector('.phone');
  document.querySelectorAll('.persona button[data-as]').forEach(b => b.onclick = () => b.dataset.as !== AS && setAs(b.dataset.as));
  document.querySelectorAll('.persona button[data-lineup]').forEach(b => b.onclick = () => b.dataset.lineup !== LINEUP && setLineup(b.dataset.lineup));
  document.querySelectorAll('.persona button[data-plan-set]').forEach(b => b.onclick = () => setPlan(b.dataset.planSet));
  document.querySelectorAll('.persona button[data-linked]').forEach(b => b.onclick = () => setLinked(b.dataset.linked === '1'));
  document.querySelectorAll('.persona button[data-card]').forEach(b => b.onclick = () => b.dataset.card !== CARD && setCard(b.dataset.card));
  document.querySelectorAll('.persona button[data-test]').forEach(b => b.onclick = () => TEST[b.dataset.test] !== b.dataset.v && setTest(b.dataset.test, b.dataset.v));
  paintAs();
  // fires before app.js's first draw, so the rail added to the feed here is drawn with the rest of the home
  document.addEventListener('now-home', e => {
    SHELVES = e.detail;
    addTrueExclusive(SHELVES);
    space.innerHTML = privilege(SHELVES);
    drawStore();
  });
  space.addEventListener('click', e => {
    const ck = e.target.closest('[data-checkin]'), j = e.target.closest('[data-join]'), lk = e.target.closest('[data-join-sheet]');
    if (ck) return checkIn(ck);
    if (e.target.closest('[data-box]')) return boxSheet();
    if (e.target.closest('[data-watch]')) return watchMore();
    if (e.target.closest('[data-more-quests]')) return questsSheet();
    if (e.target.closest('[data-ob-notify]')) { NOTIFY = !NOTIFY; return e.target.closest('[data-ob-notify]').classList.toggle('on', NOTIFY); }
    if (e.target.closest('[data-ob-allow]')) return verifySheet({ num: ACCOUNT.mobile, done: () => { LINKED = true; WELCOME = true; try { localStorage.setItem(LINKED_KEY, '1'); } catch (x) {} paintAs(); privEl().scrollTop = 0; } });
    if (e.target.closest('[data-ob-start]')) { WELCOME = false; return repaintPriv(); }
    if (e.target.closest('[data-verify]')) return verifySheet(AS === 'true' && !LINKED ? { done: () => { LINKED = true; WELCOME = true; try { localStorage.setItem(LINKED_KEY, '1'); } catch (x) {} paintAs(); privEl().scrollTop = 0; } } : {});
    if (e.target.closest('[data-exp]')) return space.querySelector('.pv-now').scrollIntoView({ behavior: 'smooth' });
    if (e.target.closest('[data-wm-next]')) return player(RAIL.items[0], { preview: false });
    const use = e.target.closest('[data-use]'), bk = e.target.closest('[data-book]');
    if (use) return useReward(use);
    if (bk) return bookSheet(bk.dataset.book);
    const tk = e.target.closest('[data-ticket]'), wt = e.target.closest('[data-wait]');
    if (tk) return ticketSheet(tk.dataset.ticket);
    if (wt) return waitSheet(wt.dataset.wait);
    if (e.target.closest('[data-voice]')) return voiceHub();
    if (e.target.closest('[data-mission]')) return playMission();
    const pl = e.target.closest('[data-buy-plan]');
    if (pl) return buyPlan(pl.dataset.buyPlan);
    if (e.target.closest('[data-plan-change]')) return planSheet();
    if (e.target.closest('[data-wallet]')) return walletSheet();
    const up = e.target.closest('[data-black]'); if (up) return blackSheet(up.dataset.black);
    if (e.target.closest('[data-sim]')) return simSheet();
    if (j) return join(j.dataset.join);
    if (lk) return joinSheet(lk);
    if (e.target.closest('[data-scan]')) scanSheet();
  });
  space.addEventListener('scroll', () => phone.classList.toggle('priv-scrolled', space.scrollTop > 10), { passive: true });
  document.getElementById('screen').addEventListener('click', e => {
    if (e.target.closest('[data-voice]')) { e.preventDefault(); return voiceHub(); }
    if (e.target.closest('[data-mission]')) return playMission();
    const lk = e.target.closest('[data-join-sheet]');
    if (lk) { e.preventDefault(); return joinSheet(lk); }
    if (e.target.closest('[data-priv-open]')) document.querySelector('.tabbar a[data-priv]').click();
  });
  // the live count of True customers watching ticks along while it's on screen
  setInterval(() => {
    const el = document.querySelector('[data-watching]');
    if (el) el.textContent = num(watching += Math.round(Math.random() * 9) - 3);
  }, 2500);
  // who just claimed something, on the non-True page: one line, sliding to the next every few seconds
  setInterval(() => {
    const el = document.querySelector('[data-ticker] span');
    if (!el) return;
    el.classList.add('out');
    setTimeout(() => { ntClaim++; el.innerHTML = ntClaimLine(); el.classList.remove('out'); }, 300);
  }, 3500);
  // app.js's tabs() moves the selection pill; this shows the privilege space for its tab and hides it for the others
  document.querySelectorAll('.tabbar a').forEach(a => a.addEventListener('click', () => {
    const open = a.hasAttribute('data-priv');
    space.hidden = !open;
    phone.classList.toggle('priv-open', open);
    if (open) { space.scrollTop = 0; phone.classList.remove('min'); startOnboard(); }
  }));
})();
