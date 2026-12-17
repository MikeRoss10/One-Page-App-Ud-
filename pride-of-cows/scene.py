"""THE ₹170 MILK: Pride of Cows, a vertical (9:16) reel. About 2 minutes, timed to the voiceover.

One continuous camera travelling DOWN one charcoal board: the hook, then each section stacked below,
with a map of India beside the farm cluster (Pune) and the launch (South Mumbai).
Every time comes from the voice: doc.L(i) = line i starts, doc.W(i, "word") = a spoken word lands.
World units are 4K px at zoom 1; in a 1080x1920 frame, zoom z shows 3840/z by 6827/z world px.

Celebrity portraits (P_* ids) are real photos from Wikimedia Commons when present in photos.json;
until then a plain name card stands in for each, so the film always renders.
"""
from engine import (WHITE, BigText, Card, Counter, DotField, Film, GeoMap, MapPin, PaperDoc, PenMark,
                    Print, Route, Stamp, StringLine)

# Pride of Cows, cream + gold luxury: a warm cream board, ivory cards, gold foil accents, dark-brown ink
GOLD = (190, 148, 66)
CREAM = (253, 249, 240)          # ivory card stock
INK = (62, 42, 26)               # dark brown ink
RED = (150, 102, 36)             # stamps and strikes: deep antique gold
BROWN_CARD = (70, 48, 30)
LOOK = dict(board="cream.png", bg=(240, 231, 212), grade=(1.01, 1.0, 0.975), grain=0.012, glow=0.0,
            vignette=0.22, curve=0.08, dim=(196, 172, 132))
MAP_LOOK = dict(sheet=(250, 245, 233), water=(232, 218, 184), land=(253, 250, 243), border=(190, 148, 66), relief=0.12,
                neighbor=(240, 232, 214), neighbor_line=(200, 178, 130), dark=(226, 212, 182), dark_line=(190, 160, 110),
                frame=(190, 148, 66))
X1, X2, XC = 0, 9000, 2000          # hook column, "milk is a right" column, main column


def restyle(film):
    """Put every item in the cream + gold palette: brown ink on cream, ivory cards, gold marks."""
    # a light board wants only a whisper of spotlight, or it reads as a halo
    film.focus_keys = [(k[0], k[1], k[2], k[3] * 1.4, min(k[4], 0.14)) for k in film.focus_keys]
    light = {WHITE, CREAM, (244, 236, 220), (239, 230, 212)}
    for it in film.items:
        n = type(it).__name__
        if n in ("BigText", "Counter") and tuple(it.rgb) in light:
            it.rgb = INK
        if n == "BigText":
            it.shadow, it.grunge = False, False
        if n == "Card":
            if tuple(it.rgb) in ((40, 38, 36), (46, 44, 42)):
                it.rgb, it.text_rgb = BROWN_CARD, CREAM
            if it.accent == (190, 36, 30):
                it.accent = GOLD
        if n == "PenMark" and tuple(it.rgb) in light:
            it.rgb = GOLD
        if n == "DotField":
            it.rgb = GOLD
        if n == "MapPin":
            it.lrgb = INK if hasattr(it, "lrgb") else None


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    res = doc.res()
    film = Film(doc.duration, fps=30, look=LOOK)
    add, cue, shot = film.add, film.cue, film.shot

    def portrait(key, x, y, w, t_in, name, label_t=None):
        """A real photo if we have one, else a dark name card in its place."""
        if key in doc.meta:
            return add(Print(key, x, y, w, rot=0.0, t_in=t_in, label=name, label_t=label_t or t_in + 0.15, pin=False, aspect=0.8, label_rgb=BROWN_CARD))
        return add(Card(x, y, w, w / 0.8, t_in, title=name, lines=[], rgb=(46, 44, 42), text_rgb=CREAM, accent=GOLD,
                        title_size=w * 0.062))

    def ph(key, x, y, w, t_in, **kw):
        return add(Print(key, x, y, w, t_in=t_in, pin=False, **kw))

    # ------------------------------------------------------------ the map of India (beside the farm column)
    K = 20000
    pune_at = (9500, 30000)
    pu = doc.map("india")["places"]["Pune"]
    india = add(GeoMap(doc.map("india"), K, origin=(pune_at[0] - pu[0] * K, pune_at[1] - pu[1] * K), look=MAP_LOOK))
    pune, mumbai = india.place("Pune"), india.place("South Mumbai")

    # ============================================================ HOOK (1-8)
    inv = add(Card(X1, -1900, 3400, 2000, L(1) - 0.1, title="BY INVITATION ONLY", lines=["You are cordially invited", "to receive your milk."],
                   rgb=CREAM, text_rgb=INK, accent=GOLD, title_size=225, body_size=170))
    bottle = ph("A01", X1, 2300, 2100, W(1, "milk") - 0.15)
    add(PenMark("ellipse", X1, -1900, 3900, 2600, t_in=W(2, "Who") - 0.05, dur=0.6, width=30, seed=2, rgb=GOLD))
    add(Stamp("MEMBERS ONLY", X1 + 250, -1500, size=330, rot=-10, t_in=W(4, "in") - 0.1, rgb=RED))
    who = W(6, "Sachin"), W(6, "Amitabh"), W(6, "Ambanis")
    for (key, name), x, t in zip([("P_SACHIN", "SACHIN TENDULKAR"), ("P_AMITABH", "AMITABH BACHCHAN"), ("P_AMBANI", "THE AMBANIS")],
                                 (X1 - 2500, X1, X1 + 2500), who):
        portrait(key, x, 6600, 2250, t - 0.15, name)
    add(BigText("WHO GOT IN?", X1, 4700, 520, W(5, "who") - 0.1, rgb=CREAM, hit=None))
    add(Counter(X1, 10900, 1500, 170, W(7, "hundred") - 0.2, dur=1.0, prefix="₹", caption="PER LITRE", rgb=WHITE))
    add(BigText("3× AMUL", X1, 12500, 640, W(7, "three") - 0.1, rgb=INK, bar=GOLD, bar_h=0.92, shadow=False, hit=0.35))
    title_t = E(8) + 0.25
    add(BigText("THE ₹170 MILK", X1, -4300, 1000, title_t, rgb=CREAM, rules=True, hit=None))
    cue("boom", title_t, 0.55)

    shot(0.0, X1, -1700, 1.05, -0.8)
    shot(W(1, "milk") + 0.25, X1, 300, 0.62, -0.3)
    shot(L(2) + 0.1, X1, -1850, 1.0, 0.5)
    shot(L(3) + 0.3, X1, 2300, 0.95, -0.4)
    shot(L(4) + 0.2, X1, -1700, 0.98, 0.6)
    shot(E(4) + 0.1, X1, -1650, 1.02, 0.4)
    shot(L(5) + 0.3, X1, 5600, 0.55, 0.0)
    shot(who[0] + 0.2, X1 - 1800, 6600, 0.72, -0.4)
    shot(who[1] + 0.2, X1, 6600, 0.74, 0.0)
    shot(who[2] + 0.2, X1 + 1400, 6600, 0.66, 0.4)
    shot(L(7) + 0.3, X1, 10600, 0.85, 0.0)
    shot(W(7, "three") + 0.2, X1, 11600, 0.8, -0.3)
    shot(L(8) + 0.4, X1, 5000, 0.3, 0.0, strength=0.2)
    shot(title_t + 0.3, X1, 2500, 0.24, 0.0, strength=0.15)

    # ============================================================ MILK IS A RIGHT (9-13)
    add(BigText("PRODUCT", X2, -1900, 880, W(9, "product") - 0.15, rgb=CREAM, hit=None))
    add(PenMark("strike", X2, -2200, 3600, 120, t_in=W(9, "isn't") + 0.35, dur=0.35, width=46, seed=5, rgb=RED))
    add(BigText("A RIGHT", X2, -500, 1050, W(9, "right") - 0.1, rgb=INK, bar=GOLD, bar_h=0.92, shadow=False, hit=0.4))
    add(Counter(X2, 1900, 1100, 2, W(10, "two") - 0.15, dur=0.5, prefix="+₹", caption="AMUL PRICE HIKE", rgb=WHITE))
    add(Card(X2, 3800, 3300, 1100, W(10, "news") - 0.2, title="HEADLINE NEWS", lines=["Milk prices go up again"],
             rgb=CREAM, text_rgb=INK, accent=RED, title_size=230, body_size=160))
    ph("A07", X2, 6700, 3300, L(11) + 0.05)
    add(BigText("LUXURY MILK?", X2, 9600, 760, W(12, "luxury") - 0.15, rgb=CREAM, hit=None))
    add(Stamp("IMPOSSIBLE", X2, 10500, size=380, rot=-7, t_in=W(12, "impossible") - 0.1, rgb=RED))
    add(PenMark("underline", X2, 9800, 4200, 60, t_in=W(13, "change") - 0.2, dur=0.5, width=34, seed=6, rgb=GOLD))

    shot(L(9) + 0.25, X2, -1500, 0.78, 0.6)                      # whip right from the title
    shot(W(9, "right") + 0.2, X2, -800, 0.92, 0.2)
    shot(L(10) + 0.3, X2, 2300, 0.85, -0.3)
    shot(W(10, "news") + 0.2, X2, 3200, 0.82, 0.0)
    shot(L(11) + 0.3, X2, 6700, 0.95, 0.4)
    shot(L(12) + 0.3, X2, 9500, 0.9, -0.3)
    shot(W(12, "impossible") + 0.2, X2, 10100, 1.0, -0.6)
    shot(L(13) + 0.2, X2, 9900, 0.92, 0.0)
    shot(E(13) + 0.1, X2 - 1500, 11500, 0.7, 0.3)

    # ============================================================ MILK WITH AN ADDRESS (14-22)
    cue("riser", L(14) - 1.0, 0.45, dur=0.95)
    import math
    farmers = [(X1 + math.cos(a) * r, 15200 + math.sin(a) * r * 0.75)
               for k in range(110) for a, r in [(k * 2.399, 900 + 1500 * ((k * 0.618) % 1))]]
    add(DotField(farmers, L(14) + 0.1, W(14, "farmers") + 0.3, rgb=CREAM, r=46, t_out=W(14, "tanker") + 0.8))
    tank = ph("A04", X1, 18200, 3400, W(14, "tanker") - 0.2)
    add(BigText("SOURCE: ?", X1, 20600, 620, W(15, "cow") - 0.15, rgb=INK, bar=GOLD, bar_h=0.92, shadow=False, hit=0.3))
    add(Route((X1 + 1800, 19300), (XC + 1500, 22600), t_in=W(16, "opposite") - 0.4, dur=0.5, bend=-0.35, width=30, rgb=GOLD))
    parag = add(Card(XC, 23400, 3400, 1500, W(17, "Parag") - 0.15, title="PARAG MILK FOODS", lines=["The people behind Gowardhan ghee"],
                     rgb=CREAM, text_rgb=INK, accent=GOLD, title_size=270, body_size=150))
    add(MapPin(*pune, "PUNE", t_in=W(17, "Pune") - 0.1, label_side="right", size=2.6, label_size=170))
    add(StringLine((XC + 1700, 23400), pune, t_in=W(17, "farm") - 0.2, dur=0.7, sag=0.04, width=20, persist=True))
    ph("A02", XC, 26300, 3400, L(18) - 0.05)
    ph("A03", XC, 29600, 3400, W(19, "Machines") - 0.1)
    add(Counter(XC - 950, 32200, 1000, 50, W(19, "fifty") - 0.1, dur=0.6, caption="COWS"))
    add(Counter(XC + 1050, 32200, 1000, 7, W(19, "seven") - 0.1, dur=0.4, caption="MINUTES", rgb=GOLD))
    add(Card(XC, 34500, 3400, 1700, W(20, "hand") - 0.2, title="FARM TO DOOR", lines=["0 human hands", "0 mixing", "Hours, not days"],
             rgb=(40, 38, 36), text_rgb=CREAM, accent=GOLD, title_size=270, body_size=190))
    ph("A05", XC, 37600, 3200, W(21, "wine") - 0.2)
    add(BigText("SINGLE ORIGIN", XC, 39500, 520, W(21, "vineyard") - 0.1, rgb=INK, bar=GOLD, bar_h=0.92, shadow=False))
    t22 = W(22, "Pride") - 0.05
    add(BigText("PRIDE OF COWS", XC, 41700, 760, t22, rgb=CREAM, rules=True, hit=None, type_on=0.5))
    cue("boom", t22, 0.5)

    shot(L(14) + 0.3, X1, 15400, 0.62, 0.0)
    shot(W(14, "tanker") + 0.2, X1, 18000, 0.8, 0.3)
    shot(L(15) + 0.3, X1, 19300, 0.82, -0.2)
    shot(W(16, "opposite"), XC + 600, 22000, 0.6, 0.0)
    shot(W(17, "Parag") + 0.2, XC, 23400, 0.85, 0.4)
    shot(W(17, "Pune") + 0.15, (XC + pune[0]) / 2 + 600, 26000, 0.32, 0.0, strength=0.25)   # wide: the farm card and Pune
    shot(L(18) + 0.25, XC, 26300, 0.95, -0.4)
    shot(L(19) + 0.3, XC, 29600, 0.92, 0.3)
    shot(W(19, "fifty") + 0.1, XC, 31200, 0.85, 0.0)
    shot(E(19) + 0.1, XC, 31600, 0.88, -0.2)
    shot(L(20) + 0.3, XC, 34300, 0.95, 0.3)
    shot(E(20), XC, 34600, 1.0, 0.1)
    shot(L(21) + 0.3, XC, 37700, 0.92, -0.3)
    shot(W(21, "vineyard") + 0.2, XC, 38400, 0.88, 0.0)
    shot(t22 + 0.3, XC, 41300, 0.72, 0.0)
    shot(E(22) + 0.6, XC, 40800, 0.6, 0.0, strength=0.3)

    # ============================================================ THE GUEST LIST (23-28)
    cue("riser", L(23) - 1.0, 0.45, dur=0.95)
    add(Card(XC, 44400, 3200, 1300, L(23) + 0.6, title="ON SHOP SHELVES", lines=["Supermarkets, kiranas, dairies"],
             rgb=(40, 38, 36), text_rgb=CREAM, accent=RED, title_size=260, body_size=150))
    add(Stamp("NOT IN SHOPS", XC + 150, 44600, size=330, rot=-8, t_in=W(23, "shops") - 0.1, rgb=RED))
    add(PaperDoc(XC, 48000, 2700, 3300, rot=-1.2, t_in=W(24, "list") - 0.2, rows=14, pin=False,
                 header=(("THE DREAM LIST", 210, "cond"), ("100 NAMES  ·  ILLUSTRATION", 80, "mono"))))
    add(Counter(XC + 1500, 50300, 900, 100, W(24, "hundred") - 0.1, dur=0.6, caption="DREAM CUSTOMERS", rgb=GOLD))
    add(BigText("2011", XC, 52700, 1000, W(25, "twenty") - 0.1, rgb=INK, bar=GOLD, bar_h=0.92, shadow=False, hit=0.4))
    add(MapPin(*mumbai, "SOUTH MUMBAI", t_in=W(25, "Mumbai") - 0.15, label_side="left", size=2.4, label_size=140))
    homes = [(mumbai[0] + math.cos(k * 2.399) * 60 * math.sqrt(k), mumbai[1] + math.sin(k * 2.399) * 60 * math.sqrt(k)) for k in range(175)]
    add(DotField(homes, W(25, "hundred") - 0.2, E(25) + 0.2, rgb=GOLD, r=20))
    add(Counter(XC, 54700, 1000, 175, W(25, "hundred") - 0.1, dur=1.0, caption="HOMES"))
    add(Card(XC, 57200, 3000, 1500, L(26), title="MEMBERS", lines=["175 homes · South Mumbai"],
             rgb=CREAM, text_rgb=INK, accent=GOLD, title_size=280, body_size=160))
    add(Stamp("INVITE ONLY", XC + 150, 57400, size=360, rot=-9, t_in=W(26, "Invite") - 0.05, rgb=RED))
    four = [(XC - 1700, 60500), (XC + 1700, 60500), (XC + 1700, 64300), (XC - 1700, 64300)]
    names = [("P_SACHIN", "SACHIN", W(27, "Sachin")), ("P_AMITABH", "AMITABH", W(27, "Amitabh")),
             ("P_HRITHIK", "HRITHIK ROSHAN", W(27, "Hrithik")), ("P_AMBANI", "THE AMBANIS", W(27, "Ambanis"))]
    for (key, name, t), (x, y) in zip(names, four):
        portrait(key, x, y, 2700, t - 0.15, name)
    for k in range(3):
        a, b = four[k], four[k + 1]
        add(Route((a[0], a[1] + 300), (b[0], b[1] - 300) if k == 1 else (b[0], b[1] + 300), t_in=names[k + 1][2] - 0.3, dur=0.45,
                  bend=0.25, width=26, rgb=GOLD))
    add(Card(XC, 67600, 3000, 1300, W(28, "milk") - 0.1, title="AD BUDGET", lines=["Celebrity endorsements, TV, print"],
             rgb=CREAM, text_rgb=INK, accent=GOLD, title_size=280, body_size=140))
    add(PenMark("strike", XC, 67600, 3200, 200, t_in=W(28, "ad") - 0.1, dur=0.3, width=50, seed=9, rgb=RED))

    shot(L(23) + 0.3, XC, 44500, 0.9, 0.3)
    shot(W(23, "shops") + 0.2, XC, 44600, 0.98, -0.4)
    shot(L(24) + 0.4, XC, 48000, 0.75, 0.3)
    shot(W(24, "hundred") + 0.2, XC + 600, 49300, 0.72, 0.0)
    shot(W(25, "twenty") + 0.1, XC, 52300, 0.85, -0.3)
    shot(W(25, "Mumbai") + 0.25, mumbai[0] - 1100, mumbai[1], 0.9, 0.0, radius=2200, strength=0.45)   # whip up to the map
    shot(E(25) - 0.2, mumbai[0] - 500, mumbai[1] + 200, 0.85, 0.3, radius=2000, strength=0.45)
    shot(L(26) + 0.25, XC, 56900, 0.8, 0.0)
    shot(W(26, "Invite") + 0.2, XC, 57300, 0.92, -0.5)
    shot(L(27) + 0.4, XC, 62400, 0.5, 0.0, strength=0.25)
    shot(E(27) - 0.2, XC, 62400, 0.52, 0.2, strength=0.25)
    shot(L(28) + 0.4, XC, 65500, 0.6, 0.0)
    shot(W(28, "ad") + 0.15, XC, 67500, 0.9, -0.3)
    shot(E(28) + 0.3, XC, 67700, 0.95, -0.1)

    # ============================================================ EXPENSIVE BECOMES EXCLUSIVE (29-33)
    cue("riser", L(29) - 1.0, 0.4, dur=0.95)
    add(Counter(XC, 71200, 1500, 170, W(29, "hundred") - 0.2, dur=0.9, prefix="₹", caption="PER LITRE", rgb=GOLD))
    add(Counter(XC, 73700, 900, 62, W(30, "Sixty") - 0.1, dur=0.6, prefix="₹", caption="AMUL · PER LITRE"))
    add(PenMark("ellipse", XC, 70700, 3800, 2000, t_in=W(31, "happily") - 0.3, dur=0.6, width=32, seed=11, rgb=WHITE))
    add(Card(XC, 76000, 3000, 1000, W(32, "hard") - 0.15, title="SCARCITY", rgb=(40, 38, 36), text_rgb=CREAM, accent=GOLD, title_size=300))
    add(Card(XC, 77300, 3000, 1000, W(32, "right") - 0.15, title="SOCIAL PROOF", rgb=(40, 38, 36), text_rgb=CREAM, accent=GOLD, title_size=300))
    add(BigText("EXPENSIVE", XC, 79600, 1000, W(33, "expensive") - 0.25, rgb=CREAM, hit=None))
    add(PenMark("strike", XC, 79250, 4200, 150, t_in=W(33, "starts") - 0.05, dur=0.3, width=52, seed=12, rgb=RED))
    add(BigText("EXCLUSIVE", XC, 80800, 1100, W(33, "exclusive") - 0.15, rgb=INK, bar=GOLD, bar_h=0.92, shadow=False, hit=0.45))

    shot(L(29) + 0.3, XC, 71000, 0.85, 0.3)
    shot(L(30) + 0.2, XC, 72500, 0.72, -0.2)
    shot(L(31) + 0.2, XC, 71500, 0.7, 0.0)
    shot(L(32) + 0.3, XC, 76300, 0.85, 0.3)
    shot(E(32), XC, 76700, 0.85, 0.0)
    shot(W(33, "expensive"), XC, 79200, 0.85, -0.3)
    shot(W(33, "exclusive") + 0.2, XC, 80300, 0.92, 0.0)
    shot(E(33) + 0.5, XC, 79000, 0.55, 0.0, strength=0.3)

    # ============================================================ THE LUXURY PLAYBOOK (34-40)
    cue("riser", L(34) - 1.0, 0.4, dur=0.95)
    add(BigText("THE LUXURY PLAYBOOK", XC, 84200, 560, L(34) + 0.1, rgb=CREAM, rules=True, hit=None))
    ph("A06", XC, 86900, 3400, W(35, "Ghee") - 0.15)
    add(Counter(XC, 89900, 1000, 2500, W(35, "two") - 0.15, dur=0.9, prefix="₹", caption="GHEE · PER LITRE", rgb=GOLD))
    for k, (nm, w) in enumerate(zip(["PANEER", "CURD", "GREEK YOGURT"], ["Paneer", "curd", "Greek"])):
        add(Card(XC - 1300 + k * 1300, 91900, 1220, 700, W(36, w) - 0.15, title=nm, rgb=CREAM, text_rgb=INK, accent=GOLD,
                 title_size=160 if k < 2 else 112))
    add(Counter(XC, 94600, 1100, 5000, W(37, "five") - 0.15, dur=0.9, suffix="+", caption="COWS"))
    for (key, name, w), x in zip([("P_KAREENA", "KAREENA KAPOOR", "Kareena"), ("P_ATHIYA", "ATHIYA SHETTY", "Athiya")], (XC - 1600, XC + 1600)):
        portrait(key, x, 97900, 2800, W(38, w) - 0.15, name)
    add(Card(XC, 100500, 3200, 1000, L(39) + 0.2, title="PRIDE OF COWS + AVVATAR", rgb=(40, 38, 36), text_rgb=CREAM, accent=GOLD, title_size=190))
    add(Counter(XC, 102300, 1100, 154, W(39, "hundred") - 0.15, dur=0.9, prefix="₹", suffix=" CR", caption="EVERY QUARTER · WITH AVVATAR"))
    add(Counter(XC, 104300, 1000, 71, W(40, "seventy") - 0.15, dur=0.6, prefix="+", suffix="%", rgb=GOLD))
    add(PenMark("arrow", XC + 1900, 104000, 900, 500, t_in=W(40, "percent") - 0.1, dur=0.4, width=34, seed=14, rgb=GOLD))

    shot(L(34) + 0.3, XC, 84800, 0.8, 0.0)
    shot(L(35) + 0.3, XC, 87400, 0.85, 0.3)
    shot(W(35, "two") + 0.2, XC, 88800, 0.8, 0.0)
    shot(L(36) + 0.2, XC, 91600, 0.85, -0.3)
    shot(L(37) + 0.2, XC, 94300, 0.9, 0.2)
    shot(L(38) + 0.3, XC, 97900, 0.66, 0.0)
    shot(E(38), XC, 98000, 0.68, -0.2)
    shot(L(39) + 0.4, XC, 100800, 0.85, 0.2)
    shot(E(39), XC, 102000, 0.82, 0.0)
    shot(L(40) + 0.1, XC, 103600, 0.85, -0.3)
    shot(E(40) + 0.6, XC, 103000, 0.7, 0.0)

    # ============================================================ ENDING (41-46)
    cue("riser", L(41) - 1.0, 0.4, dur=0.95)
    add(Card(XC, 107600, 3200, 1500, W(41, "invite") - 0.1, title="BLINKIT", lines=["10-minute delivery"],
             rgb=(248, 206, 72), text_rgb=INK, accent=(40, 120, 60), title_size=380, body_size=170))
    add(Counter(XC, 110000, 1000, 10, W(42, "minutes") - 0.25, dur=0.5, suffix=" MIN", caption="ANYONE CAN ORDER"))
    fin = add(Card(XC, 113500, 3400, 2000, L(43) + 0.05, title="BY INVITATION ONLY", lines=["You are cordially invited", "to receive your milk."],
                   rgb=CREAM, text_rgb=INK, accent=GOLD, title_size=225, body_size=170))
    ph("A01", XC, 117500, 2100, L(45) - 0.05)
    add(Stamp("YOU'RE IN", XC + 200, 113700, size=420, rot=-8, t_in=W(46, "in") - 0.1, rgb=RED))
    cue("boom", W(46, "in"), 0.45)

    shot(L(41) + 0.3, XC, 107600, 0.9, 0.3)
    shot(L(42) + 0.2, XC, 109600, 0.85, 0.0)
    shot(L(43) + 0.3, XC, 113500, 0.95, -0.4)
    shot(L(44) + 0.2, XC, 115000, 0.55, 0.0, strength=0.3)
    shot(L(45) + 0.3, XC, 117300, 0.9, 0.2)
    shot(L(46) + 0.3, XC, 114500, 0.7, -0.2)
    shot(W(46, "in") + 0.2, XC, 113800, 0.95, -0.4)
    film.cam(film.duration, XC, 114800, 0.5, 0.0)

    restyle(film)
    film.room_tone = [[0, film.duration]]
    film.fade_in, film.fade_out = 0.5, 1.5
    return film
