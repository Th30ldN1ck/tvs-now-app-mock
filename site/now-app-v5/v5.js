// Personalization V5 on the NOW home (/now-app-v5/): the engine's real daily output, drawn in the app's own home.
//
// Data: v5.json, written by scripts/v5_export.py from the V5 serving contract that Dataform rebuilds every day
// (tdg-tvs-frontend-prod.personalization_dev) for the newest run date v5p_run_status marks `ready`. Nothing per viewer
// is in it (the page is public): a customer is one V5 segment (persona) plus the keys its viewers typically have (their
// usual second taste, the title they last finished, the team and the league they follow: counts over >= 50 viewers).
//
// Cards: V5's own rule (v5_notebook/eval/10_compose.sql, persona_overlay) – the segment's page, the second taste's
// genre row and its first two cards, keyed cards (next fixture of the followed league and team, the top lookalike of
// the last finished title), a "เพราะคุณดู <title>" row from that title's lookalikes, every title placed once by
// priority, no per-viewer scoring. Presentation, so the top of the home is about the customer (V5 leads 56 of its 96
// segment pages with its probe row, one title per genre, which reads as random up there):
//   - the lead row ("แนะนำสำหรับคุณ") is the segment's own genre row, with the personal cards pinned in it;
//   - the league / team fixtures go to the front of the live row instead (a match card among posters is confusing),
//     the other pinned cards keep their order;
//   - rows in a fixed order: personal first, discovery (probe) last; sport segments start with their live row;
//   - titles that would look broken are left out: no picture, an episode clip ("EP.03 | …"), a match already over.
// The rows go under the hero and continue watching (which shows the segment's own recent titles); the feed's sections
// follow, without the titles V5 already placed. Loads after app.js; everything here is inside this function.
(() => {
  const DATA = '/now-app-v5/v5.json?v=1';
  const STORE = 'now-app-v5b';
  const SEC_POS = 3, BYW_POS = 2;   // 10_compose.sql: sec_pos, byw_pos

  // ---------- words (customer-facing Thai) ----------
  const GENRE = {   // V5 taste families -> what a viewer calls them
    thai_drama_series: 'ละครไทย', thai_action_series: 'ละครบู๊-ระทึกขวัญไทย', thai_comedy_series: 'ซิตคอมไทย', thai_film: 'หนังไทย',
    korean_series: 'ซีรีส์เกาหลี', chinese_series: 'ซีรีส์จีน', japanese_anime: 'อนิเมะ', japanese_drama_series: 'ซีรีส์ญี่ปุ่น',
    japanese_action_series: 'ซีรีส์บู๊ญี่ปุ่น', western_action_film: 'หนังแอ็กชันฮอลลีวูด', variety_reality: 'วาไรตี้และเรียลลิตี้',
    sport_vod: 'รายการกีฬา',
  };
  const FAN = {     // segment names
    thai_drama_series: 'แฟนละครไทย', thai_action_series: 'แฟนละครบู๊-ระทึกขวัญ', thai_comedy_series: 'แฟนซิตคอมไทย',
    thai_film: 'คอหนังไทย', korean_series: 'แฟนซีรีส์เกาหลี', chinese_series: 'แฟนซีรีส์จีน', japanese_anime: 'คออนิเมะ',
    japanese_drama_series: 'แฟนซีรีส์ญี่ปุ่น', japanese_action_series: 'แฟนซีรีส์บู๊ญี่ปุ่น', western_action_film: 'คอหนังแอ็กชันฮอลลีวูด',
    variety_reality: 'แฟนวาไรตี้และเรียลลิตี้', sport_vod: 'แฟนกีฬาย้อนหลัง',
  };
  const AMOUNT = { 1: 'ดูน้อย', 2: 'ดูปานกลาง', 3: 'ดูเยอะ', 4: 'ดูเยอะมาก' };   // viewing-volume quartile
  const AMOUNT_SHORT = { 1: 'น้อย', 2: 'ปานกลาง', 3: 'เยอะ', 4: 'เยอะมาก' };
  const TABS = [['series', 'ละคร & ซีรีส์'], ['film', 'หนัง & อนิเมะ'], ['sport', 'กีฬา'], ['variety', 'วาไรตี้'], ['tv', 'ดูผ่านช่องทีวี'], ['mixed', 'ดูหลายแนว']];
  const FILM = new Set(['thai_film', 'western_action_film', 'japanese_anime']);
  const tabOf = p => p.mix === 'live_event' || p.mix === 'paytv_sport' || p.fam === 'sport_vod' ? 'sport'
    : p.mix === 'freetv' || p.mix === 'paytv_other' ? 'tv' : !p.fam ? 'mixed'
    : p.fam === 'variety_reality' ? 'variety' : FILM.has(p.fam) ? 'film' : 'series';
  function segName(p) {
    if (!p) return '';
    const likes = p.fam === 'sport_vod' ? ' + กีฬาย้อนหลัง' : p.fam ? ` ที่ชอบ${GENRE[p.fam] || p.famLabel}` : ' ดูหลายแนว';
    if (p.mix === 'live_event') return `แฟนไลฟ์กีฬา${likes}`;
    if (p.mix === 'paytv_sport') return `แฟนช่องกีฬา${likes}`;
    if (p.mix === 'freetv') return `ดูฟรีทีวีเป็นหลัก${likes}`;
    if (p.mix === 'paytv_other') return `ดูช่องทีวีเป็นหลัก${likes}`;
    return p.fam ? FAN[p.fam] || p.famLabel : 'ดูหลายแนว ไม่จำกัดแนว';
  }
  const genreOf = p => p && (p.fam ? GENRE[p.fam] || p.famLabel : segName(p));
  const COMP = {
    ucl: 'ยูฟ่า แชมเปียนส์ลีก', uel: 'ยูโรปา ลีก', uecl: 'คอนเฟอเรนซ์ ลีก', serie_a: 'กัลโช่ เซเรีย อา', laliga: 'ลาลีกา',
    epl: 'พรีเมียร์ลีก', saudi_pro_league: 'ซาอุ โปรลีก', spfl: 'สกอตติช พรีเมียร์ชิป', asean_championship: 'ฟุตบอลชิงแชมป์อาเซียน',
    thai_league: 'ไทยลีก', avc: 'วอลเลย์บอลชิงแชมป์เอเชีย', v_league: 'วอลเลย์บอลวีลีก', bwf_tour: 'แบดมินตันเวิลด์ทัวร์',
    table_tennis_tour: 'เทเบิลเทนนิส', snooker_tour: 'สนุกเกอร์', boxing: 'มวยสากล', muay_thai: 'มวยไทย', shopee_cup: 'ช้อปปี้ คัพ',
    futsal_thai_league: 'ฟุตซอลไทยลีก', futsal_other: 'ฟุตซอล', takraw_kings_cup: 'ตะกร้อคิงส์คัพ', princess_cup: 'ฟุตบอลหญิงปริ๊นเซส คัพ',
  };
  const compTh = c => COMP[c] || (c || '').replace(/_/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
  const NATION = { thailand: 'ไทย', tha: 'ไทย', kor: 'เกาหลีใต้', jpn: 'ญี่ปุ่น', ina: 'อินโดนีเซีย', idn: 'อินโดนีเซีย', vie: 'เวียดนาม',
    vietnam: 'เวียดนาม', phi: 'ฟิลิปปินส์', philippines: 'ฟิลิปปินส์', mya: 'เมียนมา', myanmar: 'เมียนมา', mas: 'มาเลเซีย',
    malaysia: 'มาเลเซีย', chn: 'จีน', china: 'จีน', sgp: 'สิงคโปร์', singapore: 'สิงคโปร์', indonesia: 'อินโดนีเซีย', japan: 'ญี่ปุ่น' };
  const teamTh = (v, label) => NATION[v] ? `ทีมชาติ${NATION[v]}` : label || v;
  const n = x => Number(x || 0).toLocaleString('th-TH');
  const pct = x => `${Math.round((x || 0) * 100)}%`;

  // ---------- state ----------
  let D = null, FEED = null, SHELVES = null, LAST = null;
  const q = new URLSearchParams(location.search);
  let S = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } })();
  if (q.has('persona')) S = { ...S, p: q.get('persona'), s: undefined };
  if (q.has('v5')) S.on = q.get('v5') !== 'off';
  S = { on: true, why: false, ...S };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };

  const dataP = fetch(DATA).then(r => r.json()).then(j => {
    j.byId = new Map(j.personas.map(p => [p.id, p]));
    D = j;
    if (!D.byId.has(S.p)) S = { ...S, p: D.personas.find(p => tabOf(p) === 'series').id, s: undefined };
    if (S.s === undefined) typicalKeys();
    S.tab = S.tab || tabOf(D.byId.get(S.p));
    return j;
  }).catch(e => { console.error('V5 data', e); return null; });

  // the keys most of the segment's viewers have; a league or team only when at least 10 % follow it
  function typicalKeys() {
    const t = (D.byId.get(S.p) || {}).typical || {};
    const top = (k, min = 0) => ((t[k] || [])[0] || {}).share >= min ? t[k][0].v : '';
    Object.assign(S, { s: top('second'), t: top('title'), c: top('competition', 0.1), k: top('club', 0.1) });
  }

  // ---------- items ----------
  const CLIP = /^\s*EP\.?\s*\d|\[\d+\/\d+\]/i;   // an episode or clip listed as a title ("EP.03 | …", "[4/4]")
  const endOf = x => Date.parse(x.end || '') || (Date.parse(x.start || '') + 3 * 36e5) || 0;
  const usable = id => {
    const x = D.items[id];
    return !!x && !!(x.poster || x.land) && !CLIP.test(x.t || '') && (x.k !== 'live' || endOf(x) > Date.now());
  };
  function appItem(id) {
    const x = D.items[id];
    const type = x.k === 'live' ? 'tvs-live' : x.k === 'series' ? 'tvs-series' : 'tvs-movie';
    const it = { id, type, t: x.t || '', poster: x.poster || '', land: x.land || x.poster || '', now: x.now ? 1 : 0 };
    if (x.k === 'live') Object.assign(it, { start: Date.parse(x.start) || 0, end: endOf(x), ch: x.ch || '' });
    if (x.year) it.year = x.year;
    return it;
  }

  // ---------- composition ----------
  const LIVE_G = 'live_events';
  function compose(P, Sec, keys) {
    const why = i => D.why[i] || ['', ''];
    const seen = new Set(keys.t ? [keys.t] : []);   // the finished title is watched
    const isTheme = g => g.startsWith('theme:');
    const lead = P.shelves.find(s => isTheme(s.g))
      || P.shelves.find(s => !['probe', LIVE_G, 'live_events_more'].includes(s.g)) || P.shelves[0];
    // shelf position as 10_compose.sql numbers it (second taste at SEC_POS, the BYW row at BYW_POS): only breaks ties
    const pos = o => { const a = o + (o >= SEC_POS ? 1 : 0); return a + (a >= BYW_POS ? 1 : 0); };
    const rows = [];
    P.shelves.forEach(sh => sh.items.forEach(([id, wi], k) => {
      const [src, r] = why(wi);
      rows.push({ g: sh === lead ? 'lead' : sh.g, o: pos(sh.o), rank: k + 1, id, src, r, pri: src === 'outside' ? 0 : 1 });
    }));
    let secG = '';
    if (Sec) {
      const th = g => isTheme(g) ? 0 : 1;
      const sh = Sec.shelves.filter(s => isTheme(s.g) || ['for_you_vod', 'probe', 'because_you_watched'].includes(s.g))
        .sort((a, b) => th(a.g) - th(b.g) || a.o - b.o)[0];
      if (sh) {
        secG = 'theme2';
        sh.items.forEach(([id, wi], k) => { const [src, r] = why(wi); if (src !== 'outside') rows.push({ g: secG, o: pos(SEC_POS) - 1, rank: k + 1, id, src, r, pri: 2 }); });
      }
    }
    const pins = [];
    const comp = keys.c && (D.compLists[keys.c] || []).find(usable);
    const club = keys.k && ((D.clubLists[keys.k] || {}).items || []).find(i => i !== comp && usable(i));
    const tl = keys.t ? (D.titleLists[keys.t] || []).filter(i => !seen.has(i)) : [];
    const livePins = [comp, club].filter(Boolean).length;   // their slots 1-2 move to the live row
    if (comp) pins.push({ g: LIVE_G, id: comp, slot: 1, src: 'key_competition' });
    if (club) pins.push({ g: LIVE_G, id: club, slot: comp ? 2 : 1, src: 'key_club' });
    if (tl.length) pins.push({ g: 'lead', id: tl[0], slot: 3 - livePins, src: 'key_title' });
    tl.slice(1).forEach((id, k) => rows.push({ g: 'byw', o: BYW_POS, rank: k + 1, id, src: 'byw', r: '', pri: 1 }));
    if (Sec) {   // the second taste's first two cards not on the lead row, not watched, not a keyed card
      const onLead = new Set(lead.items.map(x => x[0])), keyed = new Set(pins.map(p => p.id)), taken = [];
      const cands = [];
      Sec.shelves.forEach(sh => sh.items.forEach(([id, wi], k) => cands.push({ o: sh.o, k, id, wi })));
      cands.sort((a, b) => a.o - b.o || a.k - b.k || (a.id < b.id ? -1 : 1));
      for (const c of cands) {
        if (taken.length === 2) break;
        // a match card goes to the live row, not among the lead row's posters: the first two titles instead
        if (why(c.wi)[0] === 'outside' || onLead.has(c.id) || seen.has(c.id) || keyed.has(c.id) || taken.includes(c.id) || !usable(c.id)
          || D.items[c.id].k === 'live') continue;
        taken.push(c.id);
        pins.push({ g: 'lead', id: c.id, slot: 4 + taken.length - livePins, src: 'persona2_card' });
      }
    }
    pins.forEach(p => rows.push({ g: p.g, o: 0, rank: 0, id: p.id, src: p.src, r: '', pri: -1, pin: p.slot }));
    // single placement: the best (priority, row, rank) copy of each title; watched and unusable ones out
    const best = new Map(), before = (a, b) => a.pri - b.pri || a.o - b.o || a.rank - b.rank;
    rows.forEach(x => { if (seen.has(x.id) || !usable(x.id)) return; const b = best.get(x.id); if (!b || before(x, b) < 0) best.set(x.id, x); });
    // per row: pinned cards keep their slot, the others fill the free slots in their own order
    const groups = new Map();
    [...best.values()].forEach(x => { if (!groups.has(x.g)) groups.set(x.g, []); groups.get(x.g).push(x); });
    groups.forEach(cards => {
      const pinned = new Set(cards.filter(x => x.pin).map(x => x.pin));
      const fill = cards.filter(x => !x.pin).sort((a, b) => a.rank - b.rank || (a.id < b.id ? -1 : 1));
      let s = 1;
      fill.forEach(x => { while (pinned.has(s)) s++; x.slot = s++; });
      cards.forEach(x => { if (x.pin) x.slot = x.pin; });
      cards.sort((a, b) => a.slot - b.slot || (a.id < b.id ? -1 : 1));
    });
    return { groups, lead, secG };
  }

  // rows in reading order: personal first, discovery last; sport segments open with their live row
  const ORDER = ['lead', 'byw', 'live_pinned', 'theme2', 'because_you_watched', 'new_and_rising', 'for_you_vod', 'theme',
    LIVE_G, 'live_events_more', 'bridge', 'probe'];
  const ORDER_SPORT = [LIVE_G, 'live_pinned', 'lead', 'byw', 'live_events_more', 'theme2', 'because_you_watched', 'for_you_vod',
    'new_and_rising', 'bridge', 'theme', 'probe'];
  const orderKey = (g, cards) => g === LIVE_G && cards.some(c => c.pin) ? 'live_pinned' : g.startsWith('theme:') ? 'theme' : g;
  function rowText(g, ctx) {
    const fam = g.startsWith('theme:') ? GENRE[g.slice(6)] || g.slice(6) : '';
    const T = {
      lead: ['แนะนำสำหรับคุณ', `${genreOf(ctx.P)}ที่น่าดูที่สุดสำหรับคุณ${ctx.seed ? ' และเรื่องที่คล้ายกับที่คุณเพิ่งดูจบ' : ''}`],
      byw: [`เพราะคุณดู ${ctx.seed}`, 'คนที่ดูเรื่องนี้จบ มักดูเรื่องเหล่านี้ต่อ'],
      theme2: [`${genreOf(ctx.S)}ที่คุณอาจชอบ`, 'แนวที่คุณชอบรองลงมา'],
      [LIVE_G]: ['ไลฟ์สดที่คุณติดตาม', 'ลีก ทีม และกีฬาที่คุณดูเป็นประจำ'],
      live_events_more: ['แมตช์เด่นสัปดาห์นี้', 'แมตช์ที่มีคนดูมากที่สุด และลีกที่ใกล้เคียงกับที่คุณดู'],
      because_you_watched: ['คนที่ชอบแนวเดียวกับคุณกำลังดู', 'ยอดนิยมในกลุ่มคนที่ดูคล้ายคุณ'],
      new_and_rising: ['มาใหม่ มาแรง', 'เรื่องใหม่ และเรื่องที่คนดูเพิ่มขึ้นเร็ว'],
      for_you_vod: ['คุณอาจจะชอบ', 'แนวใกล้เคียงกับที่คุณชอบ'],
      bridge: ['แฟนกีฬาชอบดูเรื่องเหล่านี้', 'เรื่องที่แฟนกีฬาเริ่มดูบน NOW'],
      probe: ['ลองดูแนวใหม่', 'เรื่องเด่นจากแนวอื่น ๆ เผื่อคุณอยากลอง'],
    };
    return fam ? [`${fam}ที่น่าดู`, `เพิ่มเติมในแนว${fam}`] : T[g] || [g, ''];
  }
  function badgeText(c, ctx) {
    switch (c.src) {
      case 'key_competition': return 'ลีกที่คุณติดตาม';
      case 'key_club': return 'ทีมที่คุณเชียร์';
      case 'key_title': return 'คล้ายเรื่องที่คุณเพิ่งดู';
      case 'persona2_card': return `จากแนว${genreOf(ctx.S)}`;
      case 'outside': return 'ลองแนวใหม่';
      default: return '';
    }
  }

  // ---------- the home ----------
  const OWN = new Set(['hero_banner_shelf', 'continue', 'mylist', 'title_shelf', 'coming_shelf', 'livetv_shelf', 'nest_shelf',
    'short_shelf', 'background_header_shelf', 'ranking_shelf', 'contextual_shelf', 'only_now_shelf']);
  const TOP = new Set(['hero_banner_shelf', 'continue', 'mylist']);
  const MIN = { lead: 1, [LIVE_G]: 1, live_events_more: 1, byw: 3 };
  function build() {
    const feed = FEED.slice();
    if (!S.on || !D) { SHELVES.splice(0, SHELVES.length, ...feed); LAST = null; return; }
    const P = D.byId.get(S.p), Sec = S.s ? D.byId.get(S.s) : null;
    const ctx = { P, S: Sec, seed: S.t ? (D.items[S.t] || {}).t || '' : '' };
    const { groups } = compose(P, Sec, { t: S.t, c: S.c, k: S.k });
    const order = tabOf(P) === 'sport' ? ORDER_SPORT : ORDER;
    const page = [...groups.entries()]
      .map(([g, cards]) => ({ g, cards, key: orderKey(g, cards) }))
      .filter(r => r.cards.length >= (MIN[r.g] || 4))
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key) || (a.g < b.g ? -1 : 1))
      .map((r, i) => {
        const [title, why] = rowText(r.g, ctx);
        return { kind: 'v5', id: `v5-${i}`, g: r.g, title, why, items: r.cards.map(c => appItem(c.id)), badges: r.cards.map(c => badgeText(c, ctx)) };
      });
    const used = new Set(page.flatMap(s => s.items.map(i => i.id)));
    const top = feed.filter(s => TOP.has(s.kind)), rest = feed.filter(s => !TOP.has(s.kind))
      .map(s => OWN.has(s.kind) || EXTRA_SHELVES[s.kind] ? s : { ...s, items: s.items.filter(i => !used.has(i.id)) })
      .filter(s => OWN.has(s.kind) || EXTRA_SHELVES[s.kind] || s.items.length >= 3);
    SHELVES.splice(0, SHELVES.length, ...top, ...page, ...rest);
    // continue watching: the titles this segment's viewers watched lately (the finished one aside)
    const recent = ((P.typical || {}).title || []).map(x => x.v).filter(v => v !== S.t && D.items[v] && (D.items[v].land || D.items[v].poster)).slice(0, 3);
    LAST = { page, P, Sec, recent: recent.map(appItem) };
    [...page.flatMap(s => s.items), ...LAST.recent].forEach(it => { const k = `${it.type}/${it.id}`; if (!TITLES.has(k)) TITLES.set(k, { ...it }); });
  }

  const card = (it, badge) => {
    const b = badge && S.why ? `<i class="v5-badge">${esc(badge)}</i>` : '';
    if (it.type === 'tvs-live') {
      const on = it.start <= Date.now();
      return `<a class="poster v5-ev" ${link(it)}>${img(it.land || it.poster, it.t, 640)}<span class="v5-ev-t">${on ? liveBadge : `<i class="ev-time">${dayTime(it.start)}</i>`}<b>${esc(evTitle(it)[1])}</b></span>${b}</a>`;
    }
    return `<a class="poster" ${link(it)}>${nowBadge(it)}${img(it.poster || it.land, it.t, 320)}${b}</a>`;
  };
  EXTRA_SHELVES.v5 = s => `<section class="shelf v5-shelf"><h2 class="shelf-h">${esc(s.title)}</h2>${S.why && s.why
    ? `<p class="v5-why">${esc(s.why)}</p>` : ''}${row(s.items.map((it, i) => [it, i]), ([it, i]) => card(it, s.badges[i]))}</section>`;
  // my list is per user and the feed's stand-in titles have nothing to do with the segment: left out while V5 is on
  EXTRA_SHELVES.mylist = (s, all) => S.on && LAST ? '' : myList(s, all);
  // continue watching in the app's own design (app.js continueWatching), with the segment's titles
  EXTRA_SHELVES.continue = (s, all) => {
    if (!S.on || !LAST || LAST.recent.length < 2) return continueWatching(s, all);
    const left = ['เหลืออีก 32 นาที', 'เหลืออีก 1 ชม. 5 น.', 'เหลืออีก 12 นาที'], prog = [64, 22, 88];
    return shelf(s, row(LAST.recent, (it, i) => `<a class="land-card cw" ${link(it)}>
      <div class="land">${img(it.land, it.t, 640)}<span class="playc"><svg width="14" height="14" viewBox="0 0 24 24"><path fill="#fff" d="M7 4v16l13-8z"/></svg></span>
      <span class="left">${left[i]}</span><span class="bar"><i style="width:${prog[i]}%"></i></span></div>
      <div class="cw-t"><span>${esc(it.t)}</span></div></a>`));
  };

  // ---------- demo panel ----------
  const $ = id => document.getElementById(id);
  const opt = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`;
  function paintPanel() {
    if (!D) return;
    const P = D.byId.get(S.p), t = P.typical || {}, Sec = S.s && D.byId.get(S.s);
    document.querySelectorAll('[data-v5-on]').forEach(b => b.classList.toggle('on', String(S.on) === b.dataset.v5On));
    $('v5-why').checked = !!S.why;
    $('v5-tabs').innerHTML = TABS.filter(([k]) => D.personas.some(p => tabOf(p) === k))
      .map(([k, l]) => `<button type="button" data-tab="${k}" class="${k === S.tab ? 'on' : ''}">${l}</button>`).join('');
    // one entry per segment name, its viewing amounts as chips (each chip is one V5 segment)
    const byName = new Map();
    D.personas.filter(p => tabOf(p) === S.tab).forEach(p => { const k = segName(p); if (!byName.has(k)) byName.set(k, []); byName.get(k).push(p); });
    $('v5-list').innerHTML = [...byName.entries()]
      .map(([name, ps]) => [name, ps.sort((a, b) => a.tier - b.tier), ps.reduce((a, p) => a + p.main, 0)])
      .sort((a, b) => b[2] - a[2])
      .map(([name, ps, total]) => {
        const on = ps.some(p => p.id === S.p), big = ps.reduce((a, p) => p.main > a.main ? p : a);
        return `<li class="${on ? 'on' : ''}"><button type="button" class="v5-name" data-seg="${esc((on ? D.byId.get(S.p) : big).id)}"><b>${esc(name)}</b><small>${n(total)} คน</small></button>
          ${ps.length > 1 ? `<span class="v5-amt">${ps.map(p => `<button type="button" data-seg="${esc(p.id)}" class="${p.id === S.p ? 'on' : ''}">${AMOUNT_SHORT[p.tier]}</button>`).join('')}</span>` : ''}</li>`;
      }).join('');
    const team = S.k && teamTh(S.k, ((t.club || []).find(x => x.v === S.k) || {}).label || S.k);
    const facts = [
      ['ชอบดู', [genreOf(P), Sec && genreOf(Sec)].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' · ')],
      ['เพิ่งดูจบ', S.t && (D.items[S.t] || {}).t],
      ['เชียร์', team],
      ['ติดตาม', S.c && compTh(S.c)],
    ].filter(([, v]) => v);
    const who = `<div class="v5-who-h"><span class="v5-ava" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.8-4.6 4.3-7 8.5-7s7.7 2.4 8.5 7z"/></svg></span><div><b>${esc(segName(P))}</b>
      <small>${AMOUNT[P.tier] || ''} · ${n(P.main)} คน (${(P.main / D.run.viewers * 100).toFixed(1)}% ของผู้ชม)</small></div></div>
      <dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    $('v5-who').innerHTML = who;
    $('v5-bar-name').textContent = segName(P);
    const typ = (k, fmt, cur) => (t[k] || []).map(x => opt(x.v, `${fmt(x)} · ${pct(x.share)} ของกลุ่ม`, cur));
    $('v5-s').innerHTML = opt('', 'ไม่มี', S.s) + `<optgroup label="พบบ่อยในกลุ่มนี้">${typ('second', x => genreOf(D.byId.get(x.v)), S.s).join('')}</optgroup>`;
    $('v5-t').innerHTML = opt('', 'ไม่ระบุ', S.t) + `<optgroup label="เรื่องที่คนกลุ่มนี้เพิ่งดูจบ">${typ('title', x => (D.items[x.v] || {}).t || x.label, S.t).join('')}</optgroup>`
      + `<optgroup label="เรื่องอื่น">${Object.keys(D.titleLists).filter(v => !(t.title || []).some(x => x.v === v) && (D.items[v] || {}).t)
        .map(v => [v, D.items[v].t]).sort((a, b) => a[1].localeCompare(b[1], 'th')).map(([v, l]) => opt(v, l, S.t)).join('')}</optgroup>`;
    const playing = l => (l || []).some(usable);
    $('v5-k').innerHTML = opt('', 'ไม่ระบุ', S.k) + `<optgroup label="ทีมที่คนกลุ่มนี้เชียร์">${typ('club', x => teamTh(x.v, x.label), S.k).join('')}</optgroup>`
      + `<optgroup label="มีแข่งสัปดาห์นี้">${Object.keys(D.clubLists).filter(c => playing(D.clubLists[c].items) && !(t.club || []).some(x => x.v === c))
        .map(c => opt(c, `${teamTh(c, c)} · ${compTh(D.clubLists[c].comp)}`, S.k)).join('')}</optgroup>`;
    $('v5-c').innerHTML = opt('', 'ไม่ระบุ', S.c) + `<optgroup label="ลีกที่คนกลุ่มนี้ติดตาม">${typ('competition', x => compTh(x.v), S.c).join('')}</optgroup>`
      + `<optgroup label="มีแข่งสัปดาห์นี้">${Object.keys(D.compLists).filter(c => playing(D.compLists[c]) && !(t.competition || []).some(x => x.v === c))
        .map(c => opt(c, compTh(c), S.c)).join('')}</optgroup>`;
    const day = new Date(`${D.run.date}T12:00:00+07:00`).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ });
    $('v5-src').textContent = `ข้อมูลการรับชมจริง ${n(D.run.viewers)} คน · อัปเดต ${day}`;
    document.querySelectorAll('.v5-ctl').forEach(el => el.classList.toggle('off', !S.on));
    const on = $('v5-list').querySelector('.on');
    if (on && on.scrollIntoView && !paintPanel.done) { on.scrollIntoView({ block: 'nearest' }); paintPanel.done = true; }
  }
  function apply(redraw = true) {
    save();
    if (!SHELVES) return paintPanel();
    build();
    paintPanel();
    if (redraw && window.NOW_REDRAW) { NOW_REDRAW(); const sc = $('screen'); if (sc) sc.scrollTop = 0; }
    toV5();
  }
  // #v5 in the address opens the home at the first V5 row
  const toV5 = () => location.hash === '#v5' && requestAnimationFrame(() => setTimeout(() => {
    const sc = $('screen'), el = sc && sc.querySelector('.v5-shelf');
    if (el) sc.scrollTop = el.offsetTop - 130;
  }, 50));
  const sheet = open => document.querySelector('.v5demo').classList.toggle('open', open);
  function wirePanel() {
    const panel = document.querySelector('.v5demo');
    panel.addEventListener('click', e => {
      const on = e.target.closest('[data-v5-on]'), tab = e.target.closest('[data-tab]'), seg = e.target.closest('[data-seg]');
      if (on) { S.on = on.dataset.v5On === 'true'; return apply(); }
      if (tab) { S.tab = tab.dataset.tab; return paintPanel(); }
      if (seg) { S.p = seg.dataset.seg; typicalKeys(); apply(); return sheet(false); }
      if (e.target.closest('#v5-bar')) return sheet(true);
      if (e.target.closest('.v5-x') || e.target.classList.contains('v5-scrim')) return sheet(false);
      if (e.target.closest('#v5-reset')) { typicalKeys(); apply(); }
    });
    [['v5-s', 's'], ['v5-t', 't'], ['v5-c', 'c'], ['v5-k', 'k']].forEach(([id, k]) => { $(id).onchange = e => { S[k] = e.target.value; apply(); }; });
    $('v5-why').onchange = e => { S.why = e.target.checked; apply(); };
    addEventListener('keydown', e => { if (e.key === 'Escape') sheet(false); });
  }

  // app.js fires `now-home` with the array it draws, before its first draw: compose into it now if the V5 data is in,
  // else draw the feed first and redraw when it arrives
  document.addEventListener('now-home', e => {
    SHELVES = e.detail;
    FEED = SHELVES.slice();
    if (D) apply(false); else dataP.then(d => d && apply(true));
  });
  const start = () => { wirePanel(); dataP.then(d => d ? paintPanel() : ($('v5-src').textContent = 'โหลดข้อมูลไม่สำเร็จ ลองรีเฟรชอีกครั้ง')); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start, { once: true }) : start();
})();
