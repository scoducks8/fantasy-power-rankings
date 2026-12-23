"""Season stats for the Wrapped page, regular season weeks 1-14 (plus playoff status).

    python scripts/wrapped_stats.py   ->  data/wrapped.json
"""
from __future__ import annotations
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "data"
REG = json.loads((D / "schedule.json").read_text())["regular_season_weeks"]

weeks = {w: json.loads((D / f"week-{w}.json").read_text()) for w in range(1, REG + 1)}
hist = [h for h in json.loads((D / "history.json").read_text()) if h["week"] <= REG]
last = weeks[REG]
teams = {t["team_id"]: t for t in last["teams"]}
ids = sorted(teams)

S = {tid: {"id": tid, "name": teams[tid]["name"].strip(), "owner": teams[tid]["owner"],
           "logo": teams[tid].get("logo_local", ""), "scores": [], "against": [], "results": [],
           "opp": [], "allplay_w": 0, "allplay_l": 0, "bench": 0.0, "players": defaultdict(lambda: {"pts": 0.0, "starts": 0}),
           "pos": defaultdict(float), "qbs": set(), "zeros": [], "best_perf": None, "top_weeks": 0, "low_weeks": 0,
           "bench_weeks": []} for tid in ids}

for w, d in weeks.items():
    bi = {t["team_id"]: t for t in d["teams"]}
    sc = {}
    for m in d["matchups"]:
        for me, op, ms, os_ in ((m["home_id"], m["away_id"], m["home_score"], m["away_score"]),
                                (m["away_id"], m["home_id"], m["away_score"], m["home_score"])):
            s = S[me]; s["scores"].append(ms); s["against"].append(os_); s["opp"].append(op)
            s["results"].append("W" if ms > os_ else "L" if ms < os_ else "T"); sc[me] = ms
    hi, lo = max(sc.values()), min(sc.values())
    for tid, v in sc.items():
        s = S[tid]
        s["allplay_w"] += sum(1 for o, ov in sc.items() if o != tid and v > ov)
        s["allplay_l"] += sum(1 for o, ov in sc.items() if o != tid and v < ov)
        s["top_weeks"] += v == hi; s["low_weeks"] += v == lo
        t = bi[tid]; s["bench"] += t.get("bench_points") or 0; s["bench_weeks"].append(t.get("bench_points") or 0)
        for p in t["starters"]:
            pl = s["players"][p["player_id"]]
            pl["pts"] += p["points"]; pl["starts"] += 1; pl["pid"] = p["player_id"]; pl["name"] = p["name"]; pl["position"] = p["position"]
            pl["headshot"] = p.get("headshot_local") or p.get("headshot", "")
            s["pos"][p["position"]] += p["points"]
            if p["slot"] == "QB": s["qbs"].add(p["name"])
            if p["points"] <= 0: s["zeros"].append({"name": p["name"], "pts": p["points"], "week": w})
            if not s["best_perf"] or p["points"] > s["best_perf"]["pts"]:
                s["best_perf"] = {"name": p["name"], "pid": p["player_id"], "pts": round(p["points"], 2), "week": w,
                                  "headshot": p.get("headshot_local") or p.get("headshot", "")}

def streaks(res, k):
    best = cur = 0
    for r in res:
        cur = cur + 1 if r == k else 0; best = max(best, cur)
    return best

out = {"reg_weeks": REG, "league": last["league_name"], "teams": {}, "ranks": {}, "weekly": {}}
pf_rank = {tid: i + 1 for i, tid in enumerate(sorted(ids, key=lambda t: -sum(S[t]["scores"])))}
pa_rank = {tid: i + 1 for i, tid in enumerate(sorted(ids, key=lambda t: -sum(S[t]["against"])))}
bench_rank = {tid: i + 1 for i, tid in enumerate(sorted(ids, key=lambda t: -S[t]["bench"]))}
pos_avg = {p: sum(S[t]["pos"][p] for t in ids) / len(ids) for p in ["QB", "RB", "WR", "TE", "K", "D/ST"]}

for tid in ids:
    s = S[tid]; n = len(s["scores"])
    wk = lambda i: {"week": i + 1, "score": s["scores"][i], "against": s["against"][i], "opp": S[s["opp"][i]]["name"],
                    "result": s["results"][i], "margin": round(s["scores"][i] - s["against"][i], 2)}
    allw = [wk(i) for i in range(n)]
    wins = [x for x in allw if x["result"] == "W"]; losses = [x for x in allw if x["result"] == "L"]
    pl = sorted(s["players"].values(), key=lambda p: -p["pts"])
    ranks = [h["ranks"][str(tid)] for h in hist]
    exp = s["allplay_w"] / (s["allplay_w"] + s["allplay_l"]) * n
    posdiff = {p: round((s["pos"][p] - pos_avg[p]) / n, 1) for p in pos_avg}
    opp_count = defaultdict(list)
    for x in allw: opp_count[x["opp"]].append(x)
    out["teams"][tid] = {
        "id": tid, "name": s["name"], "owner": s["owner"], "logo": s["logo"],
        "wins": len(wins), "losses": len(losses), "pf": round(sum(s["scores"]), 2), "pa": round(sum(s["against"]), 2),
        "ppg": round(sum(s["scores"]) / n, 2), "pf_rank": pf_rank[tid], "pa_rank": pa_rank[tid],
        "allplay": [s["allplay_w"], s["allplay_l"]], "exp_wins": round(exp, 2), "luck": round(len(wins) - exp, 2),
        "best": max(allw, key=lambda x: x["score"]), "worst": min(allw, key=lambda x: x["score"]),
        "closest_loss": min(losses, key=lambda x: -x["margin"]) if losses else None,
        "closest_win": min(wins, key=lambda x: x["margin"]) if wins else None,
        "biggest_win": max(wins, key=lambda x: x["margin"]) if wins else None,
        "biggest_loss": min(losses, key=lambda x: x["margin"]) if losses else None,
        "win_streak": streaks(s["results"], "W"), "loss_streak": streaks(s["results"], "L"),
        "bench": round(s["bench"], 2), "bench_rank": bench_rank[tid], "bench_best_week": round(max(s["bench_weeks"]), 2),
        "players": [{k: (round(v, 2) if isinstance(v, float) else v) for k, v in p.items()} for p in pl[:5]],
        "top_share": round(pl[0]["pts"] / sum(s["scores"]) * 100, 1),
        "best_perf": s["best_perf"], "qbs": sorted(s["qbs"]), "zeros": s["zeros"],
        "top_weeks": s["top_weeks"], "low_weeks": s["low_weeks"],
        "ranks": ranks, "weeks_at_1": ranks.count(1), "best_rank": min(ranks), "worst_rank": max(ranks),
        "posdiff": posdiff, "results": s["results"], "scores": s["scores"],
        "repeat_opps": {o: [(x["week"], x["result"], x["score"], x["against"]) for x in v] for o, v in opp_count.items() if len(v) > 1},
    }
json.dump(out, open(D / "wrapped.json", "w"), indent=1)
for tid in ids:
    t = out["teams"][tid]
    print(f"\n#{tid} {t['name']} ({t['owner']}) {t['wins']}-{t['losses']} PF {t['pf']} (#{t['pf_rank']}) PA {t['pa']} (#{t['pa_rank']} most) ppg {t['ppg']}")
    print(f"  allplay {t['allplay']} exp {t['exp_wins']} luck {t['luck']:+}  streaks W{t['win_streak']} L{t['loss_streak']}  top weeks {t['top_weeks']} low weeks {t['low_weeks']}")
    print(f"  best {t['best']}\n  worst {t['worst']}")
    print(f"  closest loss {t['closest_loss']}\n  biggest win {t['biggest_win']}\n  closest win {t['closest_win']}\n  biggest loss {t['biggest_loss']}")
    print(f"  bench {t['bench']} (#{t['bench_rank']}) best bench wk {t['bench_best_week']}")
    print("  players", [(p['name'], p['pts'], p['starts']) for p in t['players']], "share", t['top_share'])
    print("  best perf", t['best_perf']['name'], t['best_perf']['pts'], 'wk', t['best_perf']['week'])
    print("  QBs", len(t['qbs']), t['qbs'])
    print("  zeros", len(t['zeros']), [(z['name'], z['pts'], z['week']) for z in t['zeros']])
    print("  ranks", t['ranks'], "at1", t['weeks_at_1'])
    print("  posdiff", t['posdiff'])
    print("  repeat", t['repeat_opps'])
