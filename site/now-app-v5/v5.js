// Personalization V5 on the NOW home (/now-app-v5/): the engine's real daily output, drawn in the app's own home.
//
// Data: v5.json, written by scripts/v5_export.py from the V5 serving contract that Dataform rebuilds every day
// (tdg-tvs-frontend-prod.personalization_dev: v5p_persona_page, v5p_persona_registry, v5p_title_list,
// v5p_competition_list, v5p_club_list) for the newest run date v5p_run_status marks `ready`. Nothing per viewer is in it:
// the page is public, so a viewer is put together in the demo panel from a persona and the keys a persona's viewers
// typically have (counts over >= 50 viewers each, computed in BigQuery).
//
// Composition = V5's own rule, step by step as v5_notebook/eval/10_compose.sql replays it (method persona_overlay):
// the main persona's page; the second persona's themed shelf at shelf 3 and its first two cards (not on the lead shelf)
// at lead-shelf slots 5 and 6; keyed cards pinned on the lead shelf: 1 the next fixture of the followed competition,
// 2 of the followed club, 3 the top lookalike of the last finished title, whose other lookalikes make the
// "เพราะคุณดู <title>" shelf at shelf 2; already-watched titles removed; every title placed once (pinned cards first,
// then the discovery card, then the main persona's rows, then the second persona's shelf). No scoring here: only
// look-ups and placement, as V5 allows the app. One addition the replay doesn't need: live events that have already
// ended since the export are dropped.
//
// The V5 shelves go under the hero and continue watching; the feed's own sections follow (editorial rows, live,
// channels, partner hubs), with titles V5 already placed taken out of its plain poster rows. "หน้าเดิม" in the panel
// draws the untouched feed, for comparison. Loads after app.js; everything here is inside this function.
(() => {
  const DATA = '/now-app-v5/v5.json?v=1';
  const STORE = 'now-app-v5';
  const SEC_POS = 3, BYW_POS = 2;   // 10_compose.sql: sec_pos, byw_pos

  // ---------- words ----------
  const FAM_TH = {
    'Thai drama series': 'ละครไทย', 'Thai action & thriller series': 'ละครแอ็กชันไทย', 'Thai comedy series': 'ซิตคอมและละครตลกไทย',
    'Thai film': 'หนังไทย', 'Korean series': 'ซีรีส์เกาหลี', 'Korean film': 'หนังเกาหลี', 'Chinese series': 'ซีรีส์จีน',
    'Chinese film': 'หนังจีน', 'Japanese anime': 'อนิเมะ', 'Japanese drama series': 'ซีรีส์ญี่ปุ่น',
    'Japanese action & thriller series': 'ซีรีส์แอ็กชันญี่ปุ่น', 'Japanese film': 'หนังญี่ปุ่น', 'Other Asian film': 'หนังเอเชีย',
    'Western action & thriller film': 'หนังแอ็กชันฝรั่ง', 'Western drama film': 'หนังดราม่าฝรั่ง', 'Western series': 'ซีรีส์ฝรั่ง',
    'Variety & reality': 'วาไรตี้และเรียลลิตี้', 'Documentary': 'สารคดี', 'Kids & family animation': 'แอนิเมชันครอบครัว',
    'Sport VOD': 'รายการกีฬาย้อนหลัง',
  };
  const MIX_TH = { vod: 'ดูหนัง-ซีรีส์', paytv_sport: 'ดูช่องกีฬา', live_event: 'ดูไลฟ์กีฬา', paytv_other: 'ดูช่องทีวีเพย์', freetv: 'ดูฟรีทีวี' };
  const MIX_ORDER = ['vod', 'live_event', 'paytv_sport', 'paytv_other', 'freetv'];
  const TIER_TH = { 1: 'นาน ๆ ครั้ง', 2: 'เบา ๆ', 3: 'ประจำ', 4: 'หนัก' };
  const COMP_TH = {
    ucl: 'ยูฟ่า แชมเปียนส์ลีก', uel: 'ยูโรปา ลีก', uecl: 'คอนเฟอเรนซ์ ลีก', serie_a: 'กัลโช่ เซเรีย อา', laliga: 'ลาลีกา',
    epl: 'พรีเมียร์ลีก', bundesliga: 'บุนเดสลีกา', ligue_1: 'ลีกเอิง', saudi_pro_league: 'ซาอุ โปรลีก', spfl: 'สกอตติช พรีเมียร์ชิป',
    asean_championship: 'ฟุตบอลชิงแชมป์อาเซียน', thai_league: 'ไทยลีก', avc: 'วอลเลย์บอล AVC', v_league: 'วอลเลย์บอลวีลีก',
    bwf_tour: 'แบดมินตัน BWF', table_tennis_tour: 'เทเบิลเทนนิส', snooker_tour: 'สนุกเกอร์', boxing: 'มวยสากล', muay_thai: 'มวยไทย',
    shopee_cup: 'Shopee Cup', futsal_thai_league: 'ฟุตซอลไทยลีก', futsal_other: 'ฟุตซอล', takraw_kings_cup: 'ตะกร้อคิงส์คัพ',
    princess_cup: 'ฟุตบอลหญิง Princess Cup', motogp: 'MotoGP', f1: 'Formula 1',
  };
  const SPORT_TH = { football: 'ฟุตบอล', volleyball: 'วอลเลย์บอล', badminton: 'แบดมินตัน', boxing: 'มวย', futsal: 'ฟุตซอล',
    snooker: 'สนุกเกอร์', tennis: 'เทนนิส', motorsport: 'มอเตอร์สปอร์ต', takraw: 'ตะกร้อ', golf: 'กอล์ฟ' };
  const famTh = l => FAM_TH[l] || l || 'หลายแนว';
  const compTh = c => COMP_TH[c] || (c || '').replace(/_/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
  const n = x => Number(x || 0).toLocaleString('th-TH');
  const pct = x => `${Math.round((x || 0) * 100)}%`;

  // ---------- state ----------
  let D = null, FEED = null, SHELVES = null, FAM_LABEL = {};
  const q = new URLSearchParams(location.search);
  let S = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } })();
  if (q.has('persona')) S = { ...S, p: q.get('persona'), s: undefined, t: undefined, c: undefined, k: undefined };
  if (q.has('v5')) S.on = q.get('v5') !== 'off';
  S = { on: true, why: true, ...S };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };

  const dataP = fetch(DATA).then(r => r.json()).then(j => {
    j.byId = new Map(j.personas.map(p => [p.id, p]));
    j.personas.forEach(p => { if (p.fam) FAM_LABEL[p.fam] = p.famLabel; });
    D = j;
    if (!D.byId.has(S.p)) S = { ...S, p: defaultPersona().id, s: undefined };
    if (S.s === undefined) typicalKeys();
    return j;
  }).catch(e => { console.error('V5 data', e); return null; });

  const thName = p => !p ? '' : p.kind === 'named'
    ? `${famTh(p.famLabel)} · ${MIX_TH[p.mix] || p.mix} ${TIER_TH[p.tier] || ''}`.trim()
    : `${MIX_TH[p.mix] || p.mix} ${TIER_TH[p.tier] || ''} · หลายแนว`;
  // the registry's rule (v5p_persona_registry.persona_rule), said in Thai from the same fields
  const MIX_RULE = { vod: 'ดูหนังและซีรีส์ (VOD)', paytv_sport: 'ดูช่องกีฬา', live_event: 'ดูไลฟ์กีฬาและอีเวนต์',
    paytv_other: 'ดูช่องเพย์ทีวีอื่น', freetv: 'ดูช่องฟรีทีวี' };
  const thRule = p => [`เวลาดูส่วนใหญ่${MIX_RULE[p.mix] || p.mix}`, `ปริมาณการดูระดับ ${p.tier} จาก 4`,
    p.kind === 'named' ? `${famTh(p.famLabel)}อยู่ใน 3 แนวที่ชอบที่สุด` : 'แนวที่ชอบยังมีคนไม่พอจะแยกเป็นกลุ่มของตัวเอง'].join(' · ');
  const defaultPersona = () => D.personas.find(p => p.kind === 'named' && p.mix === 'vod') || D.personas[0];
  // the keys most of the persona's viewers have; a competition or club only when at least 10 % follow it
  function typicalKeys() {
    const t = (D.byId.get(S.p) || {}).typical || {};
    const top = (k, min = 0) => ((t[k] || [])[0] || {}).share >= min ? (t[k] || [])[0].v : '';
    Object.assign(S, { s: top('second'), t: top('title'), c: top('competition', 0.1), k: top('club', 0.1) });
  }

  // ---------- items ----------
  const ENDED_AFTER = 3 * 36e5;   // an event with no end time counts as over 3 h after kick-off
  const endOf = x => Date.parse(x.end || '') || (Date.parse(x.start || '') + ENDED_AFTER) || 0;
  const alive = id => { const x = D.items[id]; return !!x && (x.k !== 'live' || endOf(x) > Date.now()); };
  function appItem(id) {
    const x = D.items[id] || { t: id, k: 'movie' };
    const type = x.k === 'live' ? 'tvs-live' : x.k === 'series' ? 'tvs-series' : 'tvs-movie';
    const it = { id, type, t: x.t || '', poster: x.poster || '', land: x.land || x.poster || '', now: x.now ? 1 : 0 };
    if (x.k === 'live') Object.assign(it, { start: Date.parse(x.start) || 0, end: endOf(x), ch: x.ch || '' });
    if (x.year) it.year = x.year;
    return it;
  }

  // ---------- reasons, in Thai ----------
  const parse = r => { const m = (r || '').match(/^\[(\w+)\]\s*(.*)$/); return m ? [m[1], m[2]] : ['', r || '']; };
  function cardWhy(src, reason, ctx) {
    const [tag, t] = parse(reason);
    // the live reasons' wording is the same whichever live source (ev_team, ev_followed…) wrote them: read the text
    let m;
    if ((m = t.match(/follows plays in (\S+)$/))) return `ทีมที่กลุ่มนี้เชียร์ · ${compTh(m[1])}`;
    if ((m = t.match(/^Next in (\S+)$/))) return `นัดถัดไป ${compTh(m[1])}`;
    if ((m = t.match(/^(\S+) - like (\S+)$/))) return `คล้าย${compTh(m[2])}`;
    if (/^ev_/.test(src) && (m = t.match(/^(.+?) play$/))) return `${m[1]} ลงเล่น`;
    switch (src || tag) {
      case 'probe': return famTh(t);
      case 'outside': return `ลองแนวใหม่: ${famTh(t.replace(/^Something different:\s*/, ''))}`;
      case 'taste': return `ตรงแนว ${famTh(t)}`;
      case 'explore': { const m = t.match(/^(.+?) - (.+?) fans watch it too$/); return m ? `แฟน${famTh(m[2])}ก็ดู` : t; }
      case 'theme': return famTh(t.replace(/^More\s+/, ''));
      case 'persona_pop': return 'กลุ่มเดียวกันดู';
      case 'new_rising': return /new/i.test(t) ? 'ใหม่สัปดาห์นี้' : 'กำลังมาแรง';
      case 'ev_global': return 'แมตช์ใหญ่สัปดาห์นี้';
      case 'ev_sport': return SPORT_TH[t.replace(/^More\s+/i, '').toLowerCase()] || t;
      case 'ev_followed': return `นัดถัดไป ${compTh(t.replace(/^Next in\s+/, ''))}`;
      case 'ev_related': { const m = t.match(/^(\S+) - like (\S+)$/); return m ? `คล้าย${compTh(m[2])}` : t; }
      case 'ev_team': { const m = t.match(/plays in (\S+)$/); return m ? `ทีมที่กลุ่มนี้เชียร์ · ${compTh(m[1])}` : `${t.replace(/\s+play$/, '')} ลงเล่น`; }
      case 'bridge': return 'แฟนกีฬาเริ่มจากเรื่องนี้';
      case 'key_competition': return `ลีกที่คุณติดตาม`;
      case 'key_club': return 'ทีมที่คุณเชียร์';
      case 'key_title': return `คล้าย ${ctx.seed}`;
      case 'persona2_card': return 'จากความชอบรอง';
      default: return '';
    }
  }
  function shelfHead(g, ctx) {
    const sec = g.startsWith('theme2:'), base = sec ? g.slice(7) : g;
    const fam = base.startsWith('theme:') ? famTh(FAM_LABEL[base.slice(6)] || base.slice(6).replace(/_/g, ' ')) : '';
    if (sec) return [fam ? `${fam} สำหรับคุณ` : 'แนะนำเพิ่มเติม', `จากความชอบรองของคุณ: ${thName(ctx.S)}`];
    if (fam) return [`${fam}ที่คุณน่าจะชอบ`, 'แนวที่กลุ่มผู้ชมของคุณดูมากที่สุด เรียงตามที่คาดว่าจะดูจบ'];
    return ({
      probe: ['เลือกดูได้หลายแนว', 'เรื่องเด่นแนวละเรื่อง เรียงตามแนวที่กลุ่มคุณชอบ และมีหนึ่งเรื่องนอกแนวให้ลอง'],
      because_you_watched: ['คนที่ดูคล้ายคุณกำลังดู', 'ยอดนิยมในกลุ่มผู้ชมเดียวกัน (ไม่ได้มาจากเรื่องที่คุณดูเอง)'],
      new_and_rising: ['มาใหม่และกำลังมาแรง', 'เรื่องใหม่และเรื่องที่ยอดดูเพิ่มเร็วในกลุ่มของคุณ'],
      for_you_vod: ['แนะนำสำหรับคุณ', 'ตรงรสนิยม และแนวใกล้เคียงที่แฟนแนวเดียวกันดูต่อ'],
      bridge: ['จุดเริ่มต้นของแฟนกีฬา', 'เรื่องแรกที่แฟนกีฬากลุ่มนี้เริ่มดูบน NOW'],
      live_events: ['ไลฟ์ที่คุณน่าจะติดตาม', 'ลีก ทีม และกีฬาที่กลุ่มคุณดู (5% ขึ้นไปของกลุ่ม)'],
      live_events_more: ['แมตช์ใหญ่สัปดาห์นี้', 'แมตช์ที่คนดูมากที่สุด และลีกใกล้เคียงกับที่กลุ่มคุณดู'],
      byw_title: [`เพราะคุณดู ${ctx.seed}`, 'คนที่ดูเรื่องนี้จบ ดูเรื่องเหล่านี้ต่อ (co-view)'],
    })[base] || [base, ''];
  }

  // ---------- composition: 10_compose.sql, persona_overlay ----------
  function compose(P, Sec, keys) {
    const why = i => D.why[i] || ['', ''];
    const seen = new Set(keys.t ? [keys.t] : []);   // the finished title is watched
    const rows = [];
    // 1. the main persona's rows; the second persona's themed shelf at SEC_POS
    P.shelves.forEach(sh => sh.items.forEach(([id, wi], k) => {
      const [src, r] = why(wi);
      rows.push({ g: sh.g, o0: sh.o + (sh.o >= SEC_POS ? 1 : 0), rank: k + 1, id, src, r, pri: src === 'outside' ? 0 : 1, lead: sh.o === 1, pin: null });
    }));
    if (Sec) {
      const th = g => g.startsWith('theme:') ? 0 : 1;
      const sh = Sec.shelves.filter(s => s.g.startsWith('theme:') || ['for_you_vod', 'probe', 'because_you_watched'].includes(s.g))
        .sort((a, b) => th(a.g) - th(b.g) || a.o - b.o)[0];
      if (sh) sh.items.forEach(([id, wi], k) => {
        const [src, r] = why(wi);
        if (src !== 'outside') rows.push({ g: `theme2:${sh.g}`, o0: SEC_POS, rank: k + 1, id, src, r, pri: 2, lead: false, pin: null });
      });
    }
    rows.forEach(x => { if (x.o0 >= BYW_POS) x.o0 += 1; });   // room for the BYW shelf
    // 2. keyed cards
    const lead = P.shelves.find(s => s.o === 1) || P.shelves[0];
    const comp = keys.c && (D.compLists[keys.c] || []).find(alive);
    const club = keys.k && ((D.clubLists[keys.k] || {}).items || []).find(i => i !== comp && alive(i));
    const tl = keys.t ? (D.titleLists[keys.t] || []).filter(i => !seen.has(i)) : [];
    const pins = [];
    if (comp) pins.push({ id: comp, slot: 1, src: 'key_competition', r: `[key_competition] Next in ${keys.c}` });
    if (club) pins.push({ id: club, slot: 2, src: 'key_club', r: `[key_club] ${keys.k} play` });
    if (tl.length) pins.push({ id: tl[0], slot: 3, src: 'key_title', r: '[key_title] Because you watched' });
    tl.slice(1).forEach((id, k) => rows.push({ g: 'byw_title', o0: BYW_POS, rank: k + 1, id, src: 'byw_title', r: '', pri: 1, lead: false, pin: null }));
    // 3. the second persona's first two cards not on the lead shelf, not watched, not a keyed card
    if (Sec) {
      const onLead = new Set(lead.items.map(x => x[0])), keyed = new Set(pins.map(p => p.id)), taken = new Set();
      const cands = [];
      Sec.shelves.forEach(sh => sh.items.forEach(([id, wi], k) => cands.push({ o: sh.o, k, id, wi })));
      cands.sort((a, b) => a.o - b.o || a.k - b.k || (a.id < b.id ? -1 : 1));
      for (const c of cands) {
        const [src, r] = why(c.wi);
        if (src === 'outside' || onLead.has(c.id) || seen.has(c.id) || keyed.has(c.id) || taken.has(c.id)) continue;
        taken.add(c.id);
        pins.push({ id: c.id, slot: 4 + taken.size, src: 'persona2_card', r });
        if (taken.size === 2) break;
      }
    }
    pins.forEach(p => rows.push({ g: lead.g, o0: 1, rank: 0, id: p.id, src: p.src, r: p.r, pri: -1, lead: true, pin: p.slot }));
    // 4. single placement: the best (pri, shelf, rank) copy of each title; watched and ended ones out
    const best = new Map(), before = (a, b) => a.pri - b.pri || a.o0 - b.o0 || a.rank - b.rank;
    rows.forEach(x => {
      if (seen.has(x.id) || !alive(x.id)) return;
      const b = best.get(x.id);
      if (!b || before(x, b) < 0) best.set(x.id, x);
    });
    const kept = [...best.values()];
    // 5. lead-shelf slots: pinned cards keep theirs, the persona's lead cards fill the free ones in order
    const fill = kept.filter(x => x.lead && x.pin == null).sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : 1));
    const pinned = new Set(kept.filter(x => x.pin != null).map(x => x.pin));
    const free = [];
    for (let s = 1; free.length < fill.length; s++) if (!pinned.has(s)) free.push(s);
    fill.forEach((x, i) => { x.slot = free[i]; });
    kept.forEach(x => { if (x.pin != null) x.slot = x.pin; else if (!x.lead) x.slot = x.rank; });
    // 6. shelves in (shelf, name) order, cards in slot order
    const groups = new Map();
    kept.sort((a, b) => a.o0 - b.o0 || (a.g < b.g ? -1 : a.g > b.g) || a.slot - b.slot || (a.id < b.id ? -1 : 1))
      .forEach(x => { const k = `${x.o0}|${x.g}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(x); });
    return [...groups.values()].map(cards => ({ g: cards[0].g, lead: cards[0].lead, cards }));
  }

  // ---------- the home ----------
  // shelf kinds app.js draws in its own way: left as they are
  const OWN = new Set(['hero_banner_shelf', 'continue', 'mylist', 'title_shelf', 'coming_shelf', 'livetv_shelf', 'nest_shelf',
    'short_shelf', 'background_header_shelf', 'ranking_shelf', 'contextual_shelf', 'only_now_shelf']);
  const TOP = new Set(['hero_banner_shelf', 'continue', 'mylist']);
  let LAST = null;
  function build() {
    const feed = FEED.slice();
    if (!S.on || !D) { SHELVES.splice(0, SHELVES.length, ...feed); LAST = null; return; }
    const P = D.byId.get(S.p), Sec = S.s ? D.byId.get(S.s) : null;
    const seed = S.t ? (D.items[S.t] || {}).t || '' : '';
    const ctx = { P, S: Sec, seed };
    const page = compose(P, Sec, { t: S.t, c: S.c, k: S.k }).map((s, i) => {
      const [title, why] = shelfHead(s.g, ctx);
      const head = s.cards.reduce((m, c) => (m[c.r] = (m[c.r] || 0) + 1, m), {});
      const common = Object.keys(head).sort((a, b) => head[b] - head[a])[0];
      return { kind: 'v5', id: `v5-${i}`, g: s.g, title, why, items: s.cards.map(c => appItem(c.id)),
        badges: s.cards.map(c => c.pin != null || c.src === 'outside' || (c.r !== common && s.cards.length > 1) ? cardWhy(c.src, c.r, ctx) : ''),
        pins: s.cards.map(c => c.pin) };
    }).filter(s => s.items.length);
    const used = new Set(page.flatMap(s => s.items.map(i => i.id)));
    const top = feed.filter(s => TOP.has(s.kind)), rest = feed.filter(s => !TOP.has(s.kind))
      .map(s => OWN.has(s.kind) || EXTRA_SHELVES[s.kind] ? s : { ...s, items: s.items.filter(i => !used.has(i.id)) })
      .filter(s => OWN.has(s.kind) || EXTRA_SHELVES[s.kind] || s.items.length >= 3);
    const intro = { kind: 'v5_intro', id: 'v5-intro', items: [], P, Sec, seed };
    SHELVES.splice(0, SHELVES.length, ...top, intro, ...page, ...rest);
    page.forEach(s => s.items.forEach(it => { const k = `${it.type}/${it.id}`; if (!TITLES.has(k)) TITLES.set(k, { ...it }); }));
    LAST = { page, P, Sec };
  }

  const card = (it, badge, pin) => {
    const b = badge && S.why ? `<i class="v5-badge${pin ? ' pin' : ''}">${esc(badge)}</i>` : '';
    if (it.type === 'tvs-live') {
      const on = it.start <= Date.now();
      return `<a class="poster v5-ev" ${link(it)}>${img(it.land || it.poster, it.t, 640)}<span class="v5-ev-t">${on ? liveBadge : `<i class="ev-time">${dayTime(it.start)}</i>`}<b>${esc(evTitle(it)[1])}</b></span>${b}</a>`;
    }
    const art = it.poster || it.land ? img(it.poster || it.land, it.t, 320) : `<span class="v5-noart">${esc(it.t)}</span>`;
    return `<a class="poster" ${link(it)}>${nowBadge(it)}${art}${b}</a>`;
  };
  EXTRA_SHELVES.v5 = s => `<section class="shelf v5-shelf" data-g="${esc(s.g)}"><h2 class="shelf-h">${esc(s.title)}</h2>${S.why && s.why
    ? `<p class="v5-why"><b>V5</b>${esc(s.why)}</p>` : ''}${row(s.items.map((it, i) => [it, i]), ([it, i]) => card(it, s.badges[i], s.pins[i]))}</section>`;
  EXTRA_SHELVES.v5_intro = s => !S.why ? '' : `<section class="v5-intro"><b>สำหรับคุณ</b><span>จัดหน้าโดย Personalization V5 ·
    กลุ่ม${esc(thName(s.P))}${s.Sec ? ` + ${esc(thName(s.Sec))}` : ''}${s.seed ? ` · เพิ่งดูจบ ${esc(s.seed)}` : ''}</span></section>`;

  // ---------- demo panel ----------
  const $ = id => document.getElementById(id);
  const opt = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`;
  function paintPanel() {
    if (!D) return;
    const P = D.byId.get(S.p), t = P.typical || {};
    document.querySelectorAll('[data-v5-on]').forEach(b => b.classList.toggle('on', String(S.on) === b.dataset.v5On));
    $('v5-why').checked = !!S.why;
    $('v5-p').innerHTML = MIX_ORDER.map(m => {
      const ps = D.personas.filter(p => p.mix === m);
      return ps.length ? `<optgroup label="${esc(MIX_TH[m] || m)}">${ps.map(p => opt(p.id, `${thName(p)} (${n(p.main)} คน)`, S.p)).join('')}</optgroup>` : '';
    }).join('');
    const typ = (k, fmt) => (t[k] || []).map(x => opt(x.v, `${fmt(x)} · ${pct(x.share)} ของกลุ่ม`, S[k === 'second' ? 's' : k === 'title' ? 't' : k === 'competition' ? 'c' : 'k']));
    $('v5-s').innerHTML = opt('', 'ไม่มี', S.s) + `<optgroup label="ที่พบบ่อยในกลุ่มนี้">${typ('second', x => thName(D.byId.get(x.v)) || x.v).join('')}</optgroup>`
      + `<optgroup label="กลุ่มอื่น">${D.personas.filter(p => p.id !== S.p && !(t.second || []).some(x => x.v === p.id)).map(p => opt(p.id, thName(p), S.s)).join('')}</optgroup>`;
    $('v5-t').innerHTML = opt('', 'ไม่มี', S.t) + `<optgroup label="เรื่องที่คนกลุ่มนี้เพิ่งดูจบ">${typ('title', x => (D.items[x.v] || {}).t || x.label).join('')}</optgroup>`
      + `<optgroup label="เรื่องอื่น">${Object.keys(D.titleLists).filter(v => !(t.title || []).some(x => x.v === v)).map(v => [v, (D.items[v] || {}).t || v])
        .sort((a, b) => a[1].localeCompare(b[1], 'th')).map(([v, l]) => opt(v, l, S.t)).join('')}</optgroup>`;
    const liveOf = l => (l || []).some(alive);
    $('v5-c').innerHTML = opt('', 'ไม่ติดตาม', S.c) + `<optgroup label="ที่กลุ่มนี้ติดตาม">${typ('competition', x => compTh(x.v)).join('')}</optgroup>`
      + `<optgroup label="มีแข่งสัปดาห์นี้">${Object.keys(D.compLists).filter(c => liveOf(D.compLists[c]) && !(t.competition || []).some(x => x.v === c)).map(c => opt(c, compTh(c), S.c)).join('')}</optgroup>`;
    $('v5-k').innerHTML = opt('', 'ไม่มี', S.k) + `<optgroup label="ที่กลุ่มนี้เชียร์">${typ('club', x => x.label || x.v).join('')}</optgroup>`
      + `<optgroup label="มีแข่งสัปดาห์นี้">${Object.keys(D.clubLists).filter(c => liveOf(D.clubLists[c].items) && !(t.club || []).some(x => x.v === c)).map(c => opt(c, `${c} · ${compTh(D.clubLists[c].comp)}`, S.k)).join('')}</optgroup>`;
    const r = D.run, ready = new Date(r.ready_at), share = P.main / r.viewers;
    $('v5-src').innerHTML = `ข้อมูลจาก Dataform รอบ <b>${new Date(r.date).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })}</b>
      (พร้อม ${ready.toLocaleTimeString('th-TH', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })}) · ผู้ชม ${n(r.viewers)} คน · ${n(r.personas)} กลุ่ม`;
    $('v5-card').innerHTML = `<b>${esc(thName(P))}</b><span>${n(P.main)} คน (${(share * 100).toFixed(1)}% ของผู้ชม) · ${P.kind === 'named' ? 'กลุ่มรสนิยมชัด' : 'กลุ่มรวม แนวยังไม่ชัด'}</span>
      ${LAST && S.on ? `<span>หน้าแรก ${LAST.page.length} แถว · ${n(LAST.page.reduce((a, s) => a + s.items.length, 0))} เรื่อง · ปักหมุด ${LAST.page.reduce((a, s) => a + s.pins.filter(x => x != null).length, 0)} ใบ</span>` : ''}
      <small>${esc(thRule(P))}</small>`;
    document.querySelectorAll('.v5-ctl').forEach(el => el.classList.toggle('off', !S.on));
  }
  function apply(redraw = true) {
    save();
    if (!SHELVES) return paintPanel();
    build();
    paintPanel();
    if (redraw && window.NOW_REDRAW) { NOW_REDRAW(); const sc = $('screen'); if (sc) sc.scrollTop = 0; }
    toV5();
  }
  // #v5 in the address: open the home at the V5 section (a link straight to it)
  const toV5 = () => location.hash === '#v5' && requestAnimationFrame(() => setTimeout(() => {
    const sc = $('screen'), el = sc && sc.querySelector('.v5-intro, .v5-shelf');
    if (el) sc.scrollTop = el.offsetTop - 120;
  }, 50));
  function wirePanel() {
    document.querySelectorAll('[data-v5-on]').forEach(b => b.onclick = () => { S.on = b.dataset.v5On === 'true'; apply(); });
    $('v5-p').onchange = e => { S.p = e.target.value; typicalKeys(); apply(); };
    $('v5-s').onchange = e => { S.s = e.target.value; apply(); };
    $('v5-t').onchange = e => { S.t = e.target.value; apply(); };
    $('v5-c').onchange = e => { S.c = e.target.value; apply(); };
    $('v5-k').onchange = e => { S.k = e.target.value; apply(); };
    $('v5-why').onchange = e => { S.why = e.target.checked; apply(); };
    $('v5-reset').onclick = () => { typicalKeys(); apply(); };
  }

  // app.js fires `now-home` with the array it draws, before its first draw: compose into it now if the V5 data is in,
  // else draw the feed first and redraw when it arrives
  document.addEventListener('now-home', e => {
    SHELVES = e.detail;
    FEED = SHELVES.slice();
    if (D) apply(false); else dataP.then(d => d && apply(true));
  });
  const start = () => { wirePanel(); dataP.then(d => d ? paintPanel() : ($('v5-src').textContent = 'โหลดข้อมูล V5 ไม่สำเร็จ')); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start, { once: true }) : start();
})();
