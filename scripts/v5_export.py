#!/usr/bin/env python3
"""Personalization V5 (Dataform, BigQuery) -> site/now-app-v5/v5.json, the data the /now-app-v5/ page draws.

    python scripts/v5_export.py --key <service-account.json>        # needs google-cloud-bigquery

Reads only the V5 serving contract in tdg-tvs-frontend-prod.personalization_dev, for the newest run date that
v5p_run_status marks `ready` (sample 100): the persona pages, the persona registry, the per-title / per-competition /
per-club lists, and the `content` table for titles. The page is public, so NOTHING per viewer leaves BigQuery: the
"typical viewer" of a persona (its usual second persona, the titles its viewers last finished, the competition and club
they follow) is a count over the persona's main members, kept only when at least MIN_VIEWERS viewers share it.

Pictures: the NOW feeds the mock already reads give most cards their poster; the rest come from the title's public
page on now.truevisions.co.th (portrait / landscape / logo in its Next.js payload), fetched once here, not per visit.
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import re
import sys
import urllib.request

from google.cloud import bigquery

PROJECT = "tdg-tvs-frontend-prod"
DS = f"{PROJECT}.personalization_dev"
MIN_VIEWERS = 50          # an aggregate key is exported only when at least this many viewers share it
TYPICAL_TITLES = 4        # seeds per persona for "because you watched"
OUT = pathlib.Path(__file__).resolve().parent.parent / "site" / "now-app-v5" / "v5.json"
FEEDS = ["mobile/v1/th/homepage_adult_th", "mobile/v1/th/movie_category_adult_th",
         "mobile/v1/th/series_category_adult_th", "tvapp/v1/th/sport_category_adult_th"]
UA = {"User-Agent": "Mozilla/5.0"}


def get(url: str, timeout=20) -> bytes:
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout).read()


def rows(client: bigquery.Client, sql: str, **params) -> list[dict]:
    cfg = bigquery.QueryJobConfig(query_parameters=[
        bigquery.ScalarQueryParameter(k, "DATE" if isinstance(v, dt.date) else "STRING", v) for k, v in params.items()])
    return [dict(r) for r in client.query(sql, job_config=cfg).result()]


def feed_items() -> dict[str, dict]:
    """id -> the feed's own picture and type, as api/now-home.js trims them"""
    out = {}
    for f in FEEDS:
        try:
            shelves = json.loads(get(f"https://tvs.dmpcdn.com/{f}.json", 60))
        except Exception as e:                              # a feed down only costs pictures
            print(f"  feed {f}: {e}", file=sys.stderr)
            continue
        for s in shelves:
            for e in s.get("items") or []:
                d = e.get("data") or {}
                if not d.get("id") or d["id"] in out:
                    continue
                tl = d.get("thumb_list") or {}
                live = d.get("content_type") == "livetv"
                out[d["id"]] = {k: v for k, v in {
                    "poster": tl.get("portrait_image") or tl.get("poster") or "",
                    "land": (tl.get("landscape_image") if live else tl.get("ott_landscape") or tl.get("landscape_image")) or d.get("thumb") or "",
                    "start": d.get("start_date") if live else "", "end": d.get("end_date") if live else "",
                    "ch": d.get("digital_no") if live else "", "now": d.get("exclusive_badge_type") == "only_now",
                }.items() if v}
    return out


# the pages carry the CMS record as JSON, escaped inside a JS string (NOW website) or plain (TrueID)
PAYLOAD = {k: re.compile(r'\\?"' + k + r'\\?":\\?"(https:[^"\\]+)') for k in ("portrait_image", "landscape_image", "ott_landscape", "title_logo")}


def page_art(item: tuple[str, str]) -> dict:
    """a title missing from the feeds: its pictures from its public page, the NOW website first, else TrueID (same CMS;
    some series are only on TrueID and 404 on the NOW website)"""
    item_id, kind = item
    for url in (f"https://now.truevisions.co.th/th/content/{item_id}",
                f"https://www.trueid.net/watch/th-th/{'series' if kind == 'series' else 'movie'}/{item_id}"):
        try:
            html = get(url, 15).decode("utf-8", "replace")
        except Exception:
            continue
        m = {k: (p.search(html) or [None, ""])[1] for k, p in PAYLOAD.items()}
        art = {k: v for k, v in {"poster": m["portrait_image"], "land": m["ott_landscape"] or m["landscape_image"],
                                 "logo": m["title_logo"]}.items() if v}
        if art:
            return art
    return {}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--key", required=True, help="service-account JSON with read access to personalization_dev")
    ap.add_argument("--out", default=str(OUT))
    a = ap.parse_args()
    client = bigquery.Client.from_service_account_json(a.key, project=PROJECT)

    st = rows(client, f"""SELECT cutoff_date, ready_at, n_viewers, n_personas FROM `{DS}.v5p_run_status`
                          WHERE status = 'ready' AND sample = 100 ORDER BY cutoff_date DESC LIMIT 1""")[0]
    d = st["cutoff_date"]
    print(f"V5 run date {d} (ready {st['ready_at']:%Y-%m-%d %H:%M} UTC, {st['n_viewers']:,} viewers)")

    reg = rows(client, f"""SELECT persona_id, persona_kind, contentmix, vol_tier, family, family_label, persona_name,
                                  persona_rule, aud_main, aud_any, calib_date FROM `{DS}.v5p_serving_registry`""")
    page = rows(client, f"""SELECT persona_id, shelf_order, shelf_group, reason, source, item_rank, item_id, item_kind, family
                            FROM `{DS}.v5p_persona_page` WHERE cutoff_date = @d AND sample = 100
                            ORDER BY persona_id, shelf_order, item_rank""", d=d)

    # the typical viewer of each persona: counts over its main members, >= MIN_VIEWERS each
    typ = rows(client, f"""
      WITH m AS (SELECT profile_id, persona_id, role FROM `{DS}.v5p_membership` WHERE cutoff_date = @d AND sample = 100),
      main AS (SELECT profile_id, persona_id FROM m WHERE role = 'main'),
      size AS (SELECT persona_id, COUNT(*) n FROM main GROUP BY 1),
      second AS (
        SELECT a.persona_id, 'second' kind, b.persona_id value, '' label, COUNT(*) n
        FROM main a JOIN m b ON b.profile_id = a.profile_id AND b.role = 'second' GROUP BY 1, 2, 3, 4),
      keys AS (
        SELECT a.persona_id, k.key_type kind, k.key_value value, ANY_VALUE(k.key_label) label, COUNT(*) n
        FROM main a JOIN `{DS}.v5p_user_keys` k ON k.profile_id = a.profile_id
        WHERE k.cutoff_date = @d AND k.sample = 100 AND k.key_rank = 1 GROUP BY 1, 2, 3),
      x AS (SELECT * FROM second UNION ALL SELECT * FROM keys)
      SELECT x.persona_id, kind, value, label, x.n, ROUND(x.n / s.n, 4) share
      FROM x JOIN size s USING (persona_id)
      WHERE x.n >= {MIN_VIEWERS}
      QUALIFY ROW_NUMBER() OVER (PARTITION BY x.persona_id, kind ORDER BY x.n DESC, value) <= {TYPICAL_TITLES}""", d=d)

    seeds = sorted({t["value"] for t in typ if t["kind"] == "title"})
    tl = [dict(r) for r in client.query(
        f"""SELECT seed_id, list_rank, item_id FROM `{DS}.v5p_title_list`
            WHERE cutoff_date = @d AND list_kind = 'coview_first' AND seed_id IN UNNEST(@seeds) AND list_rank <= 20
            ORDER BY seed_id, list_rank""",
        job_config=bigquery.QueryJobConfig(query_parameters=[
            bigquery.ScalarQueryParameter("d", "DATE", d),
            bigquery.ArrayQueryParameter("seeds", "STRING", seeds)])).result()]
    comp = rows(client, f"""SELECT competition, list_rank, item_id, title, sport_type, event_start FROM `{DS}.v5p_competition_list`
                            WHERE cutoff_date = @d ORDER BY competition, list_rank""", d=d)
    club = rows(client, f"""SELECT club, list_rank, item_id, title, competition, event_start FROM `{DS}.v5p_club_list`
                            WHERE cutoff_date = @d ORDER BY club, list_rank""", d=d)

    ids = sorted({r["item_id"] for r in page} | {r["item_id"] for r in tl} | set(seeds)
                 | {r["item_id"] for r in comp} | {r["item_id"] for r in club})
    meta = {r["content_key"]: r for r in [dict(x) for x in client.query(
        f"""SELECT content_key, ANY_VALUE(COALESCE(NULLIF(title_th, ''), title)) t, ANY_VALUE(series_name) series,
                   ANY_VALUE(content_type) ctype, ANY_VALUE(genre_primary) genre, ANY_VALUE(release_year) year,
                   ANY_VALUE(origin_country) origin, ANY_VALUE(sport_type) sport
            FROM `{DS}.content` WHERE content_key IN UNNEST(@ids) GROUP BY 1""",
        job_config=bigquery.QueryJobConfig(query_parameters=[bigquery.ArrayQueryParameter("ids", "STRING", ids)])).result()]}

    print(f"  {len(reg)} personas, {len(page)} page cards, {len(seeds)} seed titles, {len(ids)} items; fetching pictures")
    feed = feed_items()
    kinds = {r["item_id"]: r["item_kind"] for r in page}
    events = {r["item_id"]: r for r in comp + club}
    missing = [i for i in ids if not feed.get(i, {}).get("poster") and not feed.get(i, {}).get("land")
               and kinds.get(i) != "live_event" and i not in events]      # a live event not in the feeds is over
    is_series = lambda i: bool(meta.get(i, {}).get("series")) or (meta.get(i, {}).get("ctype") or "").lower() == "series"
    with cf.ThreadPoolExecutor(12) as ex:
        art = dict(zip(missing, ex.map(page_art, [(i, "series" if is_series(i) else "movie") for i in missing])))
    items, no_pic = {}, 0
    for i in ids:
        m, f, p = meta.get(i, {}), feed.get(i, {}), art.get(i, {})
        live = kinds.get(i) == "live_event" or i in events or bool(f.get("start"))
        it = {"t": (m.get("t") or (events.get(i) or {}).get("title") or "").strip(),
              "k": "live" if live else ("series" if m.get("series") or (m.get("ctype") or "").lower() in ("series", "episode") else "movie"),
              "poster": f.get("poster") or p.get("poster") or "", "land": f.get("land") or p.get("land") or "",
              "logo": p.get("logo") or "", "genre": m.get("genre") or "", "year": m.get("year") or "",
              "origin": m.get("origin") or "", "sport": m.get("sport") or (events.get(i) or {}).get("sport_type") or "",
              "start": f.get("start") or ((events.get(i) or {}).get("event_start").isoformat() + "+07:00"
                                         if (events.get(i) or {}).get("event_start") else ""),
              "ch": f.get("ch") or "", "now": 1 if f.get("now") else 0, "feed": 1 if i in feed else 0}
        if not it["poster"] and not it["land"]:
            no_pic += 1
        items[i] = {k: v for k, v in it.items() if v not in ("", 0, None)}

    # each card carries its own source and reason (a shelf mixes them: the lead "probe" shelf is one card per taste
    # family with the discovery card at slot 4); the (source, reason) pairs are kept once, cards point at them
    why, why_ix, shelves = [], {}, {}
    for r in page:
        p = shelves.setdefault(r["persona_id"], [])
        if not p or p[-1]["g"] != r["shelf_group"] or p[-1]["o"] != r["shelf_order"]:
            p.append({"o": r["shelf_order"], "g": r["shelf_group"], "items": []})
        k = (r["source"] or "", r["reason"] or "")
        if k not in why_ix:
            why_ix[k] = len(why)
            why.append(list(k))
        p[-1]["items"].append([r["item_id"], why_ix[k]])

    typical = {}
    for t in typ:
        typical.setdefault(t["persona_id"], {}).setdefault(t["kind"], []).append(
            {"v": t["value"], "label": t["label"] or "", "n": t["n"], "share": t["share"]})

    out = {
        "run": {"date": d.isoformat(), "ready_at": st["ready_at"].isoformat(), "viewers": st["n_viewers"],
                "personas": st["n_personas"], "calib": reg[0]["calib_date"].isoformat() if reg else "",
                "exported_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "min_viewers": MIN_VIEWERS},
        "personas": [{"id": r["persona_id"], "kind": r["persona_kind"], "mix": r["contentmix"], "tier": r["vol_tier"],
                      "fam": r["family"] or "", "famLabel": r["family_label"] or "", "name": r["persona_name"],
                      "rule": r["persona_rule"], "main": r["aud_main"], "any": r["aud_any"],
                      "shelves": shelves.get(r["persona_id"], []), "typical": typical.get(r["persona_id"], {})}
                     for r in sorted(reg, key=lambda r: -(r["aud_main"] or 0)) if r["persona_id"] in shelves],
        "why": why,
        "titleLists": {s: [r["item_id"] for r in tl if r["seed_id"] == s] for s in seeds},
        "compLists": {c: [r["item_id"] for r in comp if r["competition"] == c] for c in sorted({r["competition"] for r in comp})},
        "clubLists": {c: {"comp": next(r["competition"] for r in club if r["club"] == c),
                          "items": [r["item_id"] for r in club if r["club"] == c]} for c in sorted({r["club"] for r in club})},
        "items": items,
    }
    path = pathlib.Path(a.out)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":"), default=str), encoding="utf-8")
    print(f"wrote {path} ({path.stat().st_size / 1024:.0f} KB): {len(out['personas'])} personas, {len(items)} items, "
          f"{len(missing)} pictures from title pages, {no_pic} without a picture")


if __name__ == "__main__":
    main()
