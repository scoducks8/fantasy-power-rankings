"""Build docs/wrapped.html, the season Wrapped page, from data/wrapped.json.

    python scripts/wrapped_stats.py && python scripts/build_wrapped.py
"""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "data"
DOCS = ROOT / "docs"
SITE = "https://scoducks8.github.io/fantasy-power-rankings"
e = html.escape

W = json.loads((D / "wrapped.json").read_text())
T = W["teams"]
REG = W["reg_weeks"]

# Hand-written per team. Every number here was checked against data/wrapped.json.
PERSONA = {
    "2": ("The Final Boss", "No. 1 in the power rankings for 10 of 14 weeks, most points in the league, a seven-game win streak. Everyone else was playing for second."),
    "9": ("The Bench Hoarder", "Second in points and first in points nobody saw: 824.2 on the bench, the most in the league. One week the bench alone scored 107.5."),
    "3": ("The QB Carousel", "Seven different starting quarterbacks: Aaron Rodgers, J.J. McCarthy, Jacoby Brissett, Joe Milton III, Lamar Jackson, Malik Willis and Tyler Huntley. Somehow 9-5 and a bye."),
    "4": ("The Glow-Up", "Last in the power rankings after week 1. Third by the end. Also scored 180.22 one week and 77.44 two weeks later, so the glow comes and goes."),
    "5": ("The Late Bloomer", "2-8 after ten weeks, then five straight wins and second in the final power rankings. Out of the playoffs anyway. Also the only team that never started a player who scored zero."),
    "6": ("The Heist", "Fewest points in the league. Lowest score of the week four times. 8-6 and a playoff spot. Against the whole league this team would have gone 46-108."),
    "7": ("The Namesake", "Brock Purdy was the team's top scorer, which is the one part of this season that went according to plan. 3-11, with a six-game losing streak in the middle."),
    "8": ("The Fast Starter", "No. 1 after week 1 with 177.86. Fewest points against in the league. Finished 7-7, 10th in the rankings, out of the playoffs."),
    "10": ("Perfectly Average", "Scoring said 6.0 wins. Actual wins: 6. The universe owed this team nothing and paid exactly that."),
    "11": ("No Backfield Required", "The running backs scored 11.7 a week below league average, the worst backfield in the league. Amon-Ra St. Brown and Drake London carried it to 8-6 and a playoff spot anyway."),
    "12": ("The Villain Arc", "The biggest blowout of the season, 89.28 over Bingo Night. A 0.40 loss to Purdy Seconds to Mars. Four starting defenses that scored exactly zero. 7-7."),
    "1": ("The Schedule Victim", "Most points against in the league, 1,815.6. Played michael, CeeDeez Nutz and Cortisol Spyke Weeks twice each and lost all six. 2-12."),
}
SONGS = {
    "2": ("I Gotta Feeling", "The Black Eyed Peas", "12-2. No. 1 in the power rankings for 10 of 14 weeks."),
    "9": ("What Makes You Beautiful", "One Direction", "824.2 points on the bench, the most in the league."),
    "3": ("Call Me Maybe", "Carly Rae Jepsen", "Seven starting quarterbacks: Rodgers, McCarthy, Brissett, Milton, Jackson, Willis, Huntley."),
    "4": ("Hot n Cold", "Katy Perry", "180.22 in week 10. 77.44 in week 12."),
    "5": ("Stronger (What Doesn't Kill You)", "Kelly Clarkson", "2-8, then five straight wins. Missed the playoffs anyway."),
    "6": ("Thrift Shop", "Macklemore & Ryan Lewis", "Fewest points in the league. Made the playoffs."),
    "7": ("We Are Never Ever Getting Back Together", "Taylor Swift", "3-11, including six straight losses."),
    "8": ("Firework", "Katy Perry", "177.86 and No. 1 after week 1. Finished 7-7."),
    "10": ("The Lazy Song", "Bruno Mars", "Expected wins: 6.0. Actual wins: 6."),
    "11": ("Don't Stop Believin'", "Glee Cast", "Worst backfield in the league. 8-6 and a playoff spot."),
    "12": ("Bad Romance", "Lady Gaga", "Won by 89.28 over Bingo Night. Lost by 0.40 to Purdy Seconds to Mars. Finished 7-7."),
    "1": ("Someone Like You", "Adele", "2-12. Most points against in the league."),
}
PLAYOFF = {
    "2": "1 seed. First-round bye. Semifinal next: Cortisol Spyke Weeks.",
    "3": "2 seed. First-round bye. Semifinal next: michael's Monstrous Team.",
    "9": "3 seed. Beat Bingo Night 158.04 to 106.20 in round one. Semifinal next: CeeDeez Nutz.",
    "4": "4 seed. Beat Drake Maye Sucks Ass 139.04 to 74.84 in round one. Semifinal next: Ben's Brilliant Team.",
    "11": "5 seed. Lost to Cortisol Spyke Weeks 139.04 to 74.84 in round one.",
    "6": "6 seed. Lost to michael's Monstrous Team 158.04 to 106.20 in round one.",
    "12": "Missed the playoffs at 7-7.",
    "8": "Missed the playoffs at 7-7.",
    "5": "Missed the playoffs at 6-8.",
    "10": "Missed the playoffs at 6-8.",
    "7": "Missed the playoffs at 3-11.",
    "1": "Missed the playoffs at 2-12.",
}
COLORS = {"2": "#1ed760", "9": "#ff4632", "3": "#509bf5", "4": "#f037a5", "5": "#cdf564", "6": "#ffc864",
          "7": "#9bf0e1", "8": "#b49bc8", "10": "#ff9e4d", "11": "#e8115b", "12": "#ffffff", "1": "#8d67ab"}


def shot(p):
    f = DOCS / "assets" / "players" / f"{p.get('pid')}.png"
    if f.exists():
        return f"assets/players/{p['pid']}.png"
    return p.get("headshot") or ""


def short(name):
    return {"michael's Monstrous Team": "michael", "Ben's Brilliant Team": "Ben E.", "Purdy Seconds to Mars": "Purdy Seconds",
            "Drake Maye Sucks Ass": "Drake Maye Sucks Ass", "Cortisol Spyke Weeks": "Cortisol", "Adams and Jefferson": "Adams and Jefferson"}.get(name, name)


# ---- league awards ----
teams = list(T.values())
allp = [(p, t) for t in teams for p in t["players"]]
top_player = max(allp, key=lambda x: x[0]["pts"])
best_perf = max(teams, key=lambda t: t["best_perf"]["pts"])
games = []
for w in range(1, REG + 1):
    d = json.loads((D / f"week-{w}.json").read_text())
    nm = {t["team_id"]: t["name"].strip() for t in d["teams"]}
    for m in d["matchups"]:
        hw = m["home_score"] >= m["away_score"]
        games.append({"w": w, "win": nm[m["home_id"] if hw else m["away_id"]], "lose": nm[m["away_id"] if hw else m["home_id"]],
                      "ws": max(m["home_score"], m["away_score"]), "ls": min(m["home_score"], m["away_score"]), "m": m["margin"]})
scores = [(t, w + 1, s) for t in teams for w, s in enumerate(t["scores"])]
hi = max(scores, key=lambda x: x[2]); lo = min(scores, key=lambda x: x[2])
close = min(games, key=lambda g: g["m"]); blow = max(games, key=lambda g: g["m"])
lucky = max(teams, key=lambda t: t["luck"]); unlucky = min(teams, key=lambda t: t["luck"])
bench = max(teams, key=lambda t: t["bench"])
awards = [
    ("Top player of the season", top_player[0]["name"], f"{top_player[0]['pts']:.1f} points for {top_player[1]['name']}", shot(top_player[0])),
    ("Best single game", best_perf["best_perf"]["name"], f"{best_perf['best_perf']['pts']:.1f} in week {best_perf['best_perf']['week']} for {best_perf['name']}", shot(best_perf["best_perf"])),
    ("Highest score", f"{hi[2]:.2f}", f"{hi[0]['name']}, week {hi[1]}", ""),
    ("Lowest score", f"{lo[2]:.2f}", f"{lo[0]['name']}, week {lo[1]}", ""),
    ("Closest game", f"{close['m']:.2f}", f"{close['win']} over {close['lose']}, week {close['w']}", ""),
    ("Biggest blowout", f"{blow['m']:.2f}", f"{blow['win']} over {blow['lose']}, week {blow['w']}", ""),
    ("Luckiest", lucky["name"], f"{lucky['wins']}-{lucky['losses']} with {lucky['exp_wins']:.1f} expected wins", ""),
    ("Unluckiest", unlucky["name"], f"{unlucky['wins']}-{unlucky['losses']} with {unlucky['exp_wins']:.1f} expected wins", ""),
    ("Most points on the bench", bench["name"], f"{bench['bench']:.1f} points never counted", ""),
]

# ---- weeks ----
weeks = []
for w in range(1, REG + 1):
    f = DOCS / "weeks" / f"week-{w}.html"
    if not f.exists():
        continue
    src = f.read_text()
    m = re.search(r'theme-name" content="([^"]*)"', src)
    theme = (m.group(1) if m else "") or "Clean"
    if theme.lower() == "ducks":
        theme = "Sco Ducks"
    cp = D / f"copy-week-{w}.json"
    head = ""
    if cp.exists():
        c = json.loads(cp.read_text())
        head = c.get("headline") or ""
    if head.strip().lower() == theme.lower():
        head = ""
    weeks.append({"w": w, "theme": theme, "head": head})

data = {"reg": REG, "teams": {}, "order": [], "colors": COLORS}
for tid, t in sorted(T.items(), key=lambda kv: kv[1]["ranks"][-1]):
    data["order"].append(tid)
    x = dict(t)
    x["players"] = [{**p, "img": shot(p)} for p in t["players"]]
    x["best_perf"] = {**t["best_perf"], "img": shot(t["best_perf"])}
    x["persona"] = PERSONA[tid]
    x["song"] = SONGS[tid]
    x["playoff"] = PLAYOFF[tid]
    x["color"] = COLORS[tid]
    x.pop("repeat_opps", None)
    data["teams"][tid] = x
# league-wide data for the league story and the league section
from collections import defaultdict
pl = defaultdict(lambda: {"pts": 0.0, "starts": 0})
qbs = set()
for w in range(1, REG + 1):
    d = json.loads((D / f"week-{w}.json").read_text())
    for t in d["teams"]:
        for p in t["starters"]:
            x = pl[p["player_id"]]
            x["pts"] += p["points"]; x["starts"] += 1; x["name"] = p["name"]; x["pos"] = p["position"]
            x["team"] = str(t["team_id"]); x["pid"] = p["player_id"]; x["headshot"] = p.get("headshot_local") or p.get("headshot", "")
            if p["slot"] == "QB":
                qbs.add(p["name"])
top10 = sorted(pl.values(), key=lambda x: -x["pts"])[:10]
hist = [h for h in json.loads((D / "history.json").read_text()) if h["week"] <= REG]
no1 = [[k for k, v in h["ranks"].items() if v == 1][0] for h in hist]
margins = [g["m"] for g in games]
standing = sorted(T.values(), key=lambda t: (-t["wins"], -t["pf"]))
data["league"] = {
    "pf": round(sum(t["pf"] for t in teams), 2), "bench": round(sum(t["bench"] for t in teams), 2),
    "games": len(games), "under1": sum(1 for m in margins if m < 1), "under5": sum(1 for m in margins if m < 5),
    "qbs": len(qbs), "starters": len(pl),
    "top10": [{"name": x["name"], "pos": x["pos"], "pts": round(x["pts"], 1), "starts": x["starts"], "team": x["team"],
               "img": shot(x)} for x in top10],
    "no1": no1,
    "hi": {"team": str(hi[0]["id"]), "week": hi[1], "score": hi[2]}, "lo": {"team": str(lo[0]["id"]), "week": lo[1], "score": lo[2]},
    "close": close, "blow": blow,
    "lucky": str(lucky["id"]), "unlucky": str(unlucky["id"]), "benchking": str(bench["id"]),
    "luck": sorted([[str(t["id"]), t["luck"], t["wins"], round(t["exp_wins"], 1)] for t in teams], key=lambda r: -r[1]),
    "standing": [str(t["id"]) for t in standing],
}
# league context the slides compare against
data["max_bench"] = max(t["bench"] for t in teams)
data["max_qbs"] = max(len(t["qbs"]) for t in teams)
data["luck_max"] = lucky["id"]; data["luck_min"] = unlucky["id"]

AWC = ["#1ed760", "#ff4632", "#509bf5", "#f037a5", "#cdf564", "#ffc864", "#9bf0e1", "#ff9e4d", "#b49bc8"]


def aw_card(i, k, v, sub, im):
    pic = f'<img src="{e(im)}" alt="" loading="lazy">' if im else ""
    return (f'<div class="aw" style="--c:{AWC[i % len(AWC)]}">{pic}<p class="awk">{e(k)}</p>'
            f'<p class="awv">{e(v)}</p><p class="aws">{e(sub)}</p></div>')


award_html = "".join(aw_card(i, *a) for i, a in enumerate(awards))
def wk_card(x):
    sub = f"<small>{e(x['head'])}</small>" if x["head"] else ""
    return f'<a class="wk" href="weeks/week-{x["w"]}.html"><b>{x["w"]:02d}</b><span><em>{e(x["theme"])}</em>{sub}</span></a>'


week_html = "".join(wk_card(x) for x in weeks)
picker = "".join(
    f'<button class="pk" type="button" data-t="{tid}" style="--c:{COLORS[tid]}"><img src="{e(T[tid]["logo"])}" alt="">'
    f'<span><b>{e(T[tid]["name"])}</b><small>{e(T[tid]["owner"])} &middot; {T[tid]["wins"]}-{T[tid]["losses"]}</small></span></button>'
    for tid in data["order"])

CSS = (ROOT / "scripts" / "skins" / "wrapped.css").read_text()
JS = (ROOT / "scripts" / "layouts" / "wrapped.js").read_text()

page = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<title>CCL Wrapped 2026</title>
<meta name="description" content="Your 2026 Chach Champions League season, wrapped. Pick your team.">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}/wrapped.html">
<meta property="og:title" content="CCL Wrapped 2026">
<meta property="og:description" content="Your season, wrapped. Pick your team.">
<meta property="og:image" content="{SITE}/og-wrapped.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>{CSS}</style>
</head>
<body>
<header class="hero">
  <div class="blobs" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="hin">
    <p class="eyebrow">Chach Champions League</p>
    <h1>Wrapped<br><span>2026</span></h1>
    <p class="lead">Fourteen weeks, twelve teams, a lot of bench points. Pick your team.</p>
    <button class="lgbtn" type="button" data-t="league"><span class="pl" aria-hidden="true"></span>Play the league's Wrapped</button>
    <div class="picker">{picker}</div>
  </div>
</header>

<div class="story" id="story" hidden role="dialog" aria-modal="true" aria-label="Your season wrapped">
  <div class="frame">
    <div class="bars" id="bars"></div>
    <button class="x" id="close" type="button" aria-label="Close">&times;</button>
    <button class="snd" id="pause" type="button" aria-label="Pause">II</button>
    <button class="mus" id="mus" type="button" aria-label="Music">&#9835;</button>
    <div class="slides" id="slides"></div>
    <button class="nav prev" id="prev" type="button" aria-label="Previous"></button>
    <button class="nav next" id="next" type="button" aria-label="Next"></button>
    <button class="arw l" id="arwl" type="button" aria-label="Previous slide">&#8249;</button>
    <button class="arw r" id="arwr" type="button" aria-label="Next slide">&#8250;</button>
  </div>
</div>

<main>
  <section class="league" id="league">
    <p class="eyebrow">The league, wrapped</p>
    <h2>The season in numbers</h2>
    <div class="nums" id="nums"></div>
  </section>
  <section>
    <p class="eyebrow">Top 10</p>
    <h2>The players who carried</h2>
    <p class="sub">Most points as a starter, weeks 1 to {REG}.</p>
    <ol class="top10" id="top10"></ol>
  </section>
  <section>
    <p class="eyebrow">Weeks 1 to {REG}</p>
    <h2>Who held No. 1</h2>
    <div class="no1" id="no1"></div>
  </section>
  <section>
    <p class="eyebrow">Luck</p>
    <h2>Wins above (or below) what the scoring earned</h2>
    <p class="sub">Actual wins minus expected wins. Expected wins are what a team would average if it played the whole league every week.</p>
    <div class="luck" id="luck"></div>
  </section>
  <section>
    <p class="eyebrow">Awards</p>
    <h2>Season awards</h2>
    <div class="awards">{award_html}</div>
  </section>
  <section class="chartsec">
    <p class="eyebrow">Weeks 1 to {REG}</p>
    <h2>The whole season, one chart</h2>
    <p class="sub">Power ranking every week. Tap a team to follow it.</p>
    <div class="chips" id="chips"></div>
    <div class="chartbox"><svg id="bigchart" viewBox="0 0 780 460" role="img" aria-label="Power ranking by week for every team"></svg></div>
  </section>
  <section class="weeks">
    <p class="eyebrow">Every week</p>
    <h2>The rankings, week by week</h2>
    <div class="wks">{week_html}</div>
    <p class="more"><a href="draft-recap.html">Draft recap</a> &middot; <a href="index.html">All pages</a></p>
  </section>
  <footer>Regular season stats, weeks 1 to {REG}. Playoffs in progress.</footer>
</main>
<script>window.WR={json.dumps(data).replace("</", "<\\/")};</script>
<script>{JS}</script>
</body>
</html>
"""
(DOCS / "wrapped.html").write_text(page)
print("Wrote docs/wrapped.html")
