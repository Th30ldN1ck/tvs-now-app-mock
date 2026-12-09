// Personalization V5 on the NOW home (/now-app-v5/): the engine's real daily output, drawn in the app's own home.
//
// How V5 personalises (what the demo panel lets you build): a SEGMENT (V5 "persona") is three things about a viewer –
//   how they watch most (VOD / live events / sport channels / other pay-TV channels / free TV),
//   how much they watch (four levels), and their favourite genre (12 families; "*" = no genre with enough viewers there).
// 96 segments; every segment has one page of rows, rebuilt daily by Dataform. A viewer belongs to 2-3 segments in their
// own (how × how much) cell, one per favourite genre, in order: main (the page), second (its genre row + two cards in
// the first row), third (a genre to try). Per viewer V5 adds only look-ups: the next match of the team / league they
// follow, titles like the one they just finished ("เพราะคุณดู …"); no per-viewer scoring.
//
// Data: v5.json, written by scripts/v5_export.py from the V5 serving contract in BigQuery (newest `ready` run). Nothing
// per viewer is in it (the page is public); the panel's suggestions are what a segment's viewers typically have (counts
// over >= 50 viewers). A genre with no segment in the chosen cell falls back to the cell's "ดูหลายแนว" segment, as V5 does.
//
// Cards: V5's rule (v5_notebook/eval/10_compose.sql, persona_overlay). Presentation, so the home reads as being about
// the customer: the main genre's row leads ("แนะนำสำหรับคุณ", V5 leads most pages with its one-per-genre probe row,
// moved last); team / league matches lead the live row; the third genre gets a row near the end; titles that would look
// broken (no picture, an episode clip, a match already over) are left out. Rows go under the hero and continue watching;
// the feed's own sections follow without the titles V5 placed. Loads after app.js; everything here is inside this function.
(() => {
  const DATA = '/now-app-v5/v5.json?v=1';
  const STORE = 'now-app-v5c';
  const SEC_POS = 3, BYW_POS = 2;   // 10_compose.sql: sec_pos, byw_pos
  const MAX_GENRES = 3, MAX_FOLLOW = 2;   // V5: 2-3 memberships; keys: two competitions, two clubs

  // ---------- words (customer-facing Thai) ----------
  const GENRES = [   // V5 taste families, named by what is actually in their rows (thai_action_series: 38 % horror, 22 % crime)
    ['thai_drama_series', 'ละครไทย'], ['thai_action_series', 'ละครไทยแนวผี-ระทึกขวัญ'], ['thai_comedy_series', 'ซิตคอมไทย'],
    ['thai_film', 'หนังไทย'], ['korean_series', 'ซีรีส์เกาหลี'], ['chinese_series', 'ซีรีส์จีน'], ['japanese_drama_series', 'ซีรีส์ญี่ปุ่น'],
    ['japanese_action_series', 'ซีรีส์บู๊ญี่ปุ่น'], ['japanese_anime', 'อนิเมะ'], ['western_action_film', 'หนังแอ็กชันฮอลลีวูด'],
    ['variety_reality', 'วาไรตี้และเรียลลิตี้'], ['sport_vod', 'กีฬาย้อนหลัง'],
  ];
  const GENRE = Object.fromEntries(GENRES);
  const WAYS = [   // V5 contentmix
    ['vod', 'หนังและซีรีส์', 'เลือกดูเองตามใจ (VOD)'], ['live_event', 'ไลฟ์กีฬาและอีเวนต์', 'ดูแมตช์สดเป็นหลัก'],
    ['paytv_sport', 'ช่องกีฬา', 'เปิดช่องกีฬาดู'], ['paytv_other', 'ช่องทีวีอื่น ๆ', 'ช่องข่าว สารคดี บันเทิง'], ['freetv', 'ฟรีทีวี', 'ช่อง 3 7 และช่องดิจิทัล'],
  ];
  const WAY = Object.fromEntries(WAYS.map(([k, l]) => [k, l]));
  const AMOUNT = { 1: 'น้อย', 2: 'ปานกลาง', 3: 'เยอะ', 4: 'เยอะมาก' };   // viewing-volume quartile
  const segName = p => !p ? '' : `${WAY[p.mix]} · ดู${AMOUNT[p.tier]} · ${p.fam ? GENRE[p.fam] || p.famLabel : 'หลายแนว'}`;
  const genreOf = p => p && p.fam ? GENRE[p.fam] || p.famLabel : 'หลายแนว';
  const SPORTY = new Set(['live_event', 'paytv_sport']);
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
  const teamTh = c => NATION[c] ? `ทีมชาติ${NATION[c]}` : c.replace(/_/g, ' ').replace(/\b\w/g, m => m.toUpperCase());
  const n = x => Number(x || 0).toLocaleString('th-TH');
  // ready-made customers: real segments with what their viewers typically have
  const EXAMPLES = [['vod|t2|thai_drama_series', 'แฟนละครไทย'], ['vod|t3|korean_series', 'สายซีรีส์เกาหลี'], ['vod|t4|japanese_anime', 'คออนิเมะ'],
    ['live_event|t4|sport_vod', 'แฟนบอลตัวยง'], ['vod|t3|variety_reality', 'ชอบวาไรตี้'], ['freetv|t1|thai_drama_series', 'ดูฟรีทีวีเป็นหลัก']];

  // ---------- state ----------
  let D = null, FEED = null, SHELVES = null, LAST = null;
  const q = new URLSearchParams(location.search);
  let S = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { return null; } })();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };

  const dataP = fetch(DATA).then(r => r.json()).then(j => {
    j.byId = new Map(j.personas.map(p => [p.id, p]));
    D = j;
    const ask = q.get('persona');
    if (ask && D.byId.has(ask)) S = { ...(S || {}), ...example(ask) };
    if (!S || !S.mix) S = { ...(S || {}), ...example(EXAMPLES[0][0]) };
    if (q.has('v5')) S.on = q.get('v5') !== 'off';
    S = { on: true, why: false, ...S };
    return j;
  }).catch(e => { console.error('V5 data', e); return null; });

  // a real segment as a customer: its genre first, then its viewers' usual second genre; their usual title, team, league
  function example(id) {
    const p = D.byId.get(id), t = p.typical || {};
    const second = (t.second || []).map(x => D.byId.get(x.v)).filter(x => x && x.fam && x.fam !== p.fam)[0];
    const top = (k, min) => (t[k] || []).filter(x => x.share >= min).slice(0, MAX_FOLLOW).map(x => x.v);
    return { mix: p.mix, tier: p.tier, fams: [p.fam, second && second.fam].filter(Boolean), t: ((t.title || [])[0] || {}).v || '',
      comps: top('competition', 0.1), clubs: top('club', 0.1) };
  }
  // the customer's segments, as V5 assigns them: one per favourite genre in their (how × how much) cell; a genre with no
  // segment there means the cell's "หลายแนว" segment (once)
  function segments() {
    const at = f => D.byId.get(`${S.mix}|t${S.tier}|${f}`);
    const out = [];
    for (const f of S.fams) {
      const own = at(f), p = own || at('*');
      if (!p || out.some(x => x.p === p)) continue;
      out.push({ p, fam: f, fallback: !own });
    }
    if (!out.length && at('*')) out.push({ p: at('*'), fam: '', fallback: false });
    return out.slice(0, MAX_GENRES);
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

  // ---------- composition (10_compose.sql persona_overlay; see the top) ----------
  const LIVE_G = 'live_events';
  const isTheme = g => g.startsWith('theme:');
  const genreRow = P => P && (P.shelves.filter(s => isTheme(s.g)).sort((a, b) => a.o - b.o)[0]
    || P.shelves.filter(s => ['for_you_vod', 'because_you_watched'].includes(s.g)).sort((a, b) => a.o - b.o)[0]);
  function compose(P, Sec, Third, keys) {
    const why = i => D.why[i] || ['', ''];
    const seen = new Set(keys.t ? [keys.t] : []);   // the finished title is watched
    const lead = P.shelves.find(s => isTheme(s.g))
      || P.shelves.find(s => !['probe', LIVE_G, 'live_events_more'].includes(s.g)) || P.shelves[0];
    const pos = o => { const a = o + (o >= SEC_POS ? 1 : 0); return a + (a >= BYW_POS ? 1 : 0); };   // only breaks ties
    const rows = [];
    P.shelves.forEach(sh => sh.items.forEach(([id, wi], k) => {
      const [src, r] = why(wi);
      rows.push({ g: sh === lead ? 'lead' : sh.g, o: pos(sh.o), rank: k + 1, id, src, r, pri: src === 'outside' ? 0 : 1 });
    }));
    [[Sec, 'theme2', 2], [Third, 'theme3', 3]].forEach(([X, g, pri]) => {
      const sh = genreRow(X);
      if (sh) sh.items.forEach(([id, wi], k) => { const [src] = why(wi); if (src !== 'outside') rows.push({ g, o: 90 + pri, rank: k + 1, id, src, r: '', pri }); });
    });
    const pins = [];
    const comp = keys.comps.map(c => (D.compLists[c] || []).find(usable)).find(Boolean);
    const club = keys.clubs.map(c => ((D.clubLists[c] || {}).items || []).find(i => i !== comp && usable(i))).find(Boolean);
    const tl = keys.t ? (D.titleLists[keys.t] || []).filter(i => !seen.has(i)) : [];
    const livePins = [comp, club].filter(Boolean).length;   // their slots 1-2 go to the live row
    if (comp) pins.push({ g: LIVE_G, id: comp, slot: 1, src: 'key_competition' });
    if (club) pins.push({ g: LIVE_G, id: club, slot: comp ? 2 : 1, src: 'key_club' });
    if (tl.length) pins.push({ g: 'lead', id: tl[0], slot: 3 - livePins, src: 'key_title' });
    tl.slice(1).forEach((id, k) => rows.push({ g: 'byw', o: BYW_POS, rank: k + 1, id, src: 'byw', r: '', pri: 1 }));
    if (Sec) {   // the second genre's first two titles not on the lead row, not watched, not a keyed card
      const onLead = new Set(lead.items.map(x => x[0])), keyed = new Set(pins.map(p => p.id)), taken = [];
      const cands = [];
      Sec.shelves.forEach(sh => sh.items.forEach(([id, wi], k) => cands.push({ o: sh.o, k, id, wi })));
      cands.sort((a, b) => a.o - b.o || a.k - b.k || (a.id < b.id ? -1 : 1));
      for (const c of cands) {
        if (taken.length === 2) break;
        if (why(c.wi)[0] === 'outside' || onLead.has(c.id) || seen.has(c.id) || keyed.has(c.id) || taken.includes(c.id) || !usable(c.id)
          || D.items[c.id].k === 'live') continue;
        taken.push(c.id);
        pins.push({ g: 'lead', id: c.id, slot: 4 + taken.length - livePins, src: 'persona2_card' });
      }
    }
    pins.forEach(p => rows.push({ g: p.g, o: 0, rank: 0, id: p.id, src: p.src, r: '', pri: -1, pin: p.slot }));
    const best = new Map(), before = (a, b) => a.pri - b.pri || a.o - b.o || a.rank - b.rank;
    rows.forEach(x => { if (seen.has(x.id) || !usable(x.id)) return; const b = best.get(x.id); if (!b || before(x, b) < 0) best.set(x.id, x); });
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
    return groups;
  }

  // rows in reading order: about the customer first, discovery last; sport customers open with live
  const ORDER = ['lead', 'byw', 'live_pinned', 'theme2', 'because_you_watched', 'new_and_rising', 'theme3', 'for_you_vod', 'theme',
    LIVE_G, 'live_events_more', 'bridge', 'probe'];
  const ORDER_SPORT = [LIVE_G, 'live_pinned', 'lead', 'byw', 'live_events_more', 'theme2', 'because_you_watched', 'theme3',
    'for_you_vod', 'new_and_rising', 'bridge', 'theme', 'probe'];
  const orderKey = (g, cards) => g === LIVE_G && cards.some(c => c.pin) ? 'live_pinned' : isTheme(g) ? 'theme' : g;
  // [title in the app, source tag, plain sentence] – tag + sentence show only with แสดงเหตุผลที่แนะนำ
  function rowText(g, cards, ctx) {
    const fam = isTheme(g) ? GENRE[g.slice(6)] || g.slice(6) : '';
    if (fam) return [`${fam}ที่น่าดู`, `แนวหลัก`, `เพิ่มเติมในแนว${fam}`];
    const followed = cards.some(c => c.pin);
    return ({
      lead: ['แนะนำสำหรับคุณ', `แนวหลัก: ${genreOf(ctx.segs[0].p)}`, `เรื่องเด่นในแนวที่คุณดูมากที่สุด${ctx.seed ? ' + เรื่องที่คล้ายกับที่คุณเพิ่งดูจบ' : ''}${ctx.segs[1] ? ` + 2 เรื่องจากแนว${genreOf(ctx.segs[1].p)}` : ''}`],
      byw: [`เพราะคุณดู ${ctx.seed}`, 'เรื่องที่คุณเพิ่งดูจบ', 'คนที่ดูเรื่องนี้จบ มักดูเรื่องเหล่านี้ต่อ'],
      theme2: [`${genreOf(ctx.segs[1] && ctx.segs[1].p)}ที่คุณอาจชอบ`, `แนวที่ 2: ${genreOf(ctx.segs[1] && ctx.segs[1].p)}`, 'แนวที่คุณชอบรองลงมา'],
      theme3: [`${genreOf(ctx.segs[2] && ctx.segs[2].p)} เผื่อคุณสนใจ`, `แนวที่ 3: ${genreOf(ctx.segs[2] && ctx.segs[2].p)}`, 'แนวที่คุณดูบ้าง'],
      [LIVE_G]: followed ? ['ไลฟ์สดที่คุณติดตาม', 'ทีมและลีกที่ติดตาม', 'นัดถัดไปของทีมและลีกที่คุณติดตาม ตามด้วยกีฬาที่คุณดู']
        : ['ไลฟ์กีฬาที่น่าสนใจ', 'กีฬาที่กลุ่มนี้ดู', 'กีฬาและทีมที่คนในกลุ่มนี้ดูเป็นประจำ'],
      live_events_more: ['แมตช์เด่นสัปดาห์นี้', 'แมตช์ใหญ่', 'แมตช์ที่มีคนดูมากที่สุด และลีกใกล้เคียงกับที่กลุ่มนี้ดู'],
      because_you_watched: ['คนที่ชอบแนวเดียวกับคุณกำลังดู', 'ยอดนิยมในกลุ่ม', `สิ่งที่คนในกลุ่ม "${segName(ctx.segs[0].p)}" ดูมากที่สุด (ทุกแนว)`],
      new_and_rising: ['มาใหม่ มาแรง', 'ใหม่ในกลุ่ม', 'เรื่องใหม่ และเรื่องที่คนในกลุ่มนี้ดูเพิ่มขึ้นเร็ว'],
      for_you_vod: ['คุณอาจจะชอบ', 'ใกล้เคียง', 'แนวใกล้เคียงที่คนชอบแนวเดียวกับคุณดูต่อ'],
      bridge: ['แฟนกีฬาชอบดูเรื่องเหล่านี้', 'ทางเข้าสู่ VOD', 'เรื่องแรกที่แฟนกีฬากลุ่มนี้เริ่มดูบน NOW'],
      probe: ['ลองดูแนวใหม่', 'ลองแนวอื่น', 'เรื่องเด่นแนวละเรื่อง ให้ลองนอกแนวที่ชอบ'],
    })[g] || [g, '', ''];
  }
  function badgeText(c, ctx) {
    switch (c.src) {
      case 'key_competition': return 'ลีกที่คุณติดตาม';
      case 'key_club': return 'ทีมที่คุณเชียร์';
      case 'key_title': return 'คล้ายเรื่องที่คุณเพิ่งดู';
      case 'persona2_card': return `จากแนว${genreOf(ctx.segs[1] && ctx.segs[1].p)}`;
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
    const segs = segments();
    if (!segs.length) { SHELVES.splice(0, SHELVES.length, ...feed); LAST = null; return; }
    const [P, Sec, Third] = segs.map(x => x.p);
    const ctx = { segs, seed: S.t ? (D.items[S.t] || {}).t || '' : '' };
    const groups = compose(P, Sec, Third, { t: S.t, comps: S.comps, clubs: S.clubs });
    const order = SPORTY.has(S.mix) ? ORDER_SPORT : ORDER;
    const page = [...groups.entries()]
      .map(([g, cards]) => ({ g, cards, key: orderKey(g, cards) }))
      .filter(r => r.cards.length >= (MIN[r.g] || 4))
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key) || (a.g < b.g ? -1 : 1))
      .map((r, i) => {
        const [title, tag, why] = rowText(r.g, r.cards, ctx);
        return { kind: 'v5', id: `v5-${i}`, g: r.g, title, tag, why, items: r.cards.map(c => appItem(c.id)), badges: r.cards.map(c => badgeText(c, ctx)) };
      });
    const used = new Set(page.flatMap(s => s.items.map(i => i.id)));
    const top = feed.filter(s => TOP.has(s.kind)), rest = feed.filter(s => !TOP.has(s.kind))
      .map(s => OWN.has(s.kind) || EXTRA_SHELVES[s.kind] ? s : { ...s, items: s.items.filter(i => !used.has(i.id)) })
      .filter(s => OWN.has(s.kind) || EXTRA_SHELVES[s.kind] || s.items.length >= 3);
    SHELVES.splice(0, SHELVES.length, ...top, ...page, ...rest);
    // continue watching: titles this segment's viewers watched lately (the finished one aside)
    const recent = ((P.typical || {}).title || []).map(x => x.v).filter(v => v !== S.t && D.items[v] && (D.items[v].land || D.items[v].poster)).slice(0, 3);
    LAST = { page, segs, recent: recent.map(appItem) };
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
    ? `<p class="v5-why"><b>${esc(s.tag)}</b>${esc(s.why)}</p>` : ''}${row(s.items.map((it, i) => [it, i]), ([it, i]) => card(it, s.badges[i]))}</section>`;
  EXTRA_SHELVES.mylist = (s, all) => S.on && LAST ? '' : myList(s, all);   // per user; the feed's stand-ins don't fit a segment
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
  const chip = (attr, v, label, on, extra = '') => `<button type="button" ${attr}="${esc(v)}" class="${on ? 'on' : ''}"${extra}>${label}</button>`;
  function paintPanel() {
    if (!D) return;
    const segs = segments(), main = segs[0] && segs[0].p, t = (main && main.typical) || {};
    document.querySelectorAll('[data-v5-on]').forEach(b => b.classList.toggle('on', String(S.on) === b.dataset.v5On));
    $('v5-why').checked = !!S.why;
    $('v5-ex').innerHTML = EXAMPLES.filter(([id]) => D.byId.has(id)).map(([id, l]) => {
      const e = example(id), on = e.mix === S.mix && e.tier === S.tier && e.fams.join() === S.fams.join();
      return chip('data-ex', id, esc(l), on);
    }).join('');
    $('v5-way').innerHTML = WAYS.map(([k, l, d]) => chip('data-way', k, `${esc(l)}<small>${esc(d)}</small>`, S.mix === k)).join('');
    $('v5-amt').innerHTML = [1, 2, 3, 4].map(k => chip('data-amt', k, AMOUNT[k], S.tier === k)).join('');
    const cell = new Set(D.personas.filter(p => p.mix === S.mix && p.tier === S.tier).map(p => p.fam));
    $('v5-gen').innerHTML = GENRES.map(([k, l]) => {
      const i = S.fams.indexOf(k);
      return chip('data-fam', k, `${i >= 0 ? `<i>${i + 1}</i>` : ''}${esc(l)}`, i >= 0, cell.has(k) ? '' : ' data-thin="1" title="ในกลุ่มนี้คนชอบแนวนี้ยังไม่พอ V5 จะใช้กลุ่มดูหลายแนวแทน"');
    }).join('');
    // follows: what this segment's viewers follow, then what plays this week
    const playing = l => (l || []).some(usable);
    // club keys are parsed from match titles: offer only clubs of a league we can name, never parsing leftovers ("3m Film")
    const realClub = v => k => k !== 'club' || NATION[v] || (COMP[D.clubLists[v].comp] && /^[a-z][a-z .'-]{2,}$/i.test(v) && !/film|tv|show/i.test(v));
    const follow = (k, list, cur, label) => {
      const mine = (t[k] || []).map(x => x.v).filter(v => list[v]);
      const more = Object.keys(list).filter(v => !mine.includes(v) && realClub(v)(k) && playing(k === 'club' ? list[v].items : list[v]));
      return [...new Set([...cur, ...mine.slice(0, 4), ...more.slice(0, 6)])].map(v => chip(`data-${k}`, v, esc(label(v)), cur.includes(v))).join('');
    };
    $('v5-comp').innerHTML = follow('competition', D.compLists, S.comps, compTh);
    $('v5-club').innerHTML = follow('club', D.clubLists, S.clubs, teamTh);
    const seeds = [...(t.title || []).map(x => x.v), ...Object.keys(D.titleLists)].filter((v, i, a) => a.indexOf(v) === i && (D.items[v] || {}).t);
    $('v5-t').innerHTML = `<option value="">ไม่ระบุ</option>` + seeds.map(v => `<option value="${esc(v)}"${v === S.t ? ' selected' : ''}>${esc(D.items[v].t)}</option>`).join('');
    // what V5 makes of this customer
    const roles = ['แนวหลัก · ได้หน้าแรกของกลุ่มนี้', 'แนวที่ 2 · ได้ 1 แถว + 2 เรื่องในแถวแรก', 'แนวที่ 3 · ได้ 1 แถวไว้ลอง'];
    $('v5-segs').innerHTML = segs.length ? segs.map((x, i) => `<li><span class="v5-n">${i + 1}</span><div><b>${esc(segName(x.p))}</b>
      <small>${roles[i]} · ${n(x.p.main)} คน</small>${x.fallback ? `<em>คนดูแบบนี้ที่ชอบ${esc(GENRE[x.fam])}ยังมีน้อย V5 จึงใช้กลุ่ม "หลายแนว"</em>` : ''}</div></li>`).join('')
      : '<li><em>ยังไม่มีกลุ่มสำหรับการดูแบบนี้</em></li>';
    $('v5-bar-name').textContent = S.fams.length ? S.fams.map(f => GENRE[f]).join(' · ') : 'หลายแนว';
    const day = new Date(`${D.run.date}T12:00:00+07:00`).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ });
    $('v5-src').textContent = `ข้อมูลการรับชมจริง ${n(D.run.viewers)} คน · ${n(D.run.personas)} กลุ่ม · อัปเดต ${day}`;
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
  const toV5 = () => location.hash === '#v5' && requestAnimationFrame(() => setTimeout(() => {
    const sc = $('screen'), el = sc && sc.querySelector('.v5-shelf');
    if (el) sc.scrollTop = el.offsetTop - 130;
  }, 50));
  const sheet = open => document.querySelector('.v5demo').classList.toggle('open', open);
  const toggle = (list, v, max) => list.includes(v) ? list.filter(x => x !== v) : [...list, v].slice(-max);
  function wirePanel() {
    document.querySelector('.v5demo').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return e.target.classList.contains('v5-scrim') && sheet(false);
      const d = b.dataset;
      if (d.v5On) S.on = d.v5On === 'true';
      else if (d.ex) S = { ...S, ...example(d.ex) };
      else if (d.way) S.mix = d.way;
      else if (d.amt) S.tier = +d.amt;
      else if (d.fam) S.fams = S.fams.includes(d.fam) ? S.fams.filter(x => x !== d.fam) : S.fams.length < MAX_GENRES ? [...S.fams, d.fam] : S.fams;
      else if (d.competition) S.comps = toggle(S.comps, d.competition, MAX_FOLLOW);
      else if (d.club) S.clubs = toggle(S.clubs, d.club, MAX_FOLLOW);
      else if (b.id === 'v5-bar') return sheet(true);
      else if (b.classList.contains('v5-x')) return sheet(false);
      else return;
      apply();
    });
    $('v5-t').onchange = e => { S.t = e.target.value; apply(); };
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
