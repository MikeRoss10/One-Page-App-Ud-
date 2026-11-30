"""Original South-Indian x electronic BGM for the FinTech intro.

Everything here is synthesized from scratch (no samples, no existing melodies):
- Thavil-style hits (deep skin drum with pitch drop + stick slap)
- Mridangam-style tuned strokes (resonant 'tha/dhi/nam' tones)
- Nadaswaram-style double-reed lead in Mayamalavagowla raga, with gamaka slides
- Electronic sub-bass, synth pulse, tanpura-like drone, riser + boom impact

Timeline is locked to the voiceover (VO starts at VO_OFF seconds in the video).
"""
import numpy as np, wave, sys

SR = 48000
DUR = 27.0
BPM = 120.0
BEAT = 60.0 / BPM
VO_OFF = 0.5
FINTECH_T = VO_OFF + 13.0          # the "FINTECH!" word -> the drop
N = int(SR * DUR)
rng = np.random.default_rng(7)

def t_arr(d):
    return np.arange(int(SR * d)) / SR

def add(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain

def lp(x, a):  # one-pole lowpass, a in (0,1): smaller = darker
    y = np.empty_like(x); acc = 0.0
    for k in range(len(x)):
        acc += a * (x[k] - acc); y[k] = acc
    return y

def hp(x, a):
    return x - lp(x, a)

# ---------- instruments ----------
def thavil(strength=1.0):
    t = t_arr(0.9)
    f = 55 + 90 * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.5)
    slap = hp(rng.standard_normal(len(t)), 0.3) * np.exp(-t * 60) * 0.6
    ring = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 14) * 0.25
    return np.tanh((body + slap + ring) * 1.6 * strength)

def thavil_stick():
    t = t_arr(0.12)
    return hp(rng.standard_normal(len(t)), 0.5) * np.exp(-t * 70) * 0.7 + \
        np.sin(2 * np.pi * 900 * t) * np.exp(-t * 80) * 0.3

def mridangam(pitch=220.0, kind="tha"):
    t = t_arr(0.5)
    if kind == "dhi":     # ringing open stroke with harmonics (the 'syahi' overtones)
        s = sum(np.sin(2 * np.pi * pitch * h * t) * np.exp(-t * (6 + 3 * h)) / h for h in (1, 2, 3, 4))
    elif kind == "nam":   # bright harmonic ring
        s = np.sin(2 * np.pi * pitch * 2 * t) * np.exp(-t * 9) + 0.4 * np.sin(2 * np.pi * pitch * 3 * t) * np.exp(-t * 12)
    else:                 # 'tha' muted stroke
        s = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 30)
    attack = hp(rng.standard_normal(len(t)), 0.4) * np.exp(-t * 120) * 0.4
    return (s + attack) * 0.6

def kick():
    t = t_arr(0.45)
    f = 45 + 110 * np.exp(-t * 30)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 2.2)

def hat(open_=False):
    t = t_arr(0.25 if open_ else 0.06)
    return hp(rng.standard_normal(len(t)), 0.85) * np.exp(-t * (18 if open_ else 90)) * 0.35

def clap():
    t = t_arr(0.3)
    n = hp(rng.standard_normal(len(t)), 0.35)
    env = np.exp(-t * 25) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 25) * (t > 0.012)
    return n * env * 0.5

# Mayamalavagowla on D: D Eb F# G A Bb C# D
SA = 293.66
SWARAS = {"S": 0, "r": 1, "G": 4, "M": 5, "P": 7, "d": 8, "N": 11, "S'": 12, "r'": 13, "G'": 16}

def hz(sw, oct_=0):
    return SA * 2 ** ((SWARAS[sw] + 12 * oct_) / 12)

def nadaswaram(notes, base_t, buf, gain=0.22):
    """notes: list of (swara, beats, slide_from or None). Reedy, nasal double-reed tone."""
    t0 = base_t
    for sw, beats, slide in notes:
        d = beats * BEAT
        t = t_arr(d)
        f_target = hz(sw)
        if slide:  # gamaka: slide up from neighbour note
            f_start = hz(slide)
            glide = np.clip(t / min(0.12, d * 0.4), 0, 1)
            f = f_start + (f_target - f_start) * (1 - (1 - glide) ** 3)
        else:
            f = np.full_like(t, f_target)
        vib = 1 + 0.012 * np.sin(2 * np.pi * 5.8 * t) * np.clip(t / 0.25, 0, 1)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        # reed: odd+even harmonics with formant-ish weighting -> nasal, bright
        s = sum(np.sin(ph * h) * w for h, w in ((1, 1.0), (2, 0.8), (3, 0.65), (4, 0.45), (5, 0.35), (6, 0.2), (7, 0.12)))
        breath = lp(rng.standard_normal(len(t)), 0.2) * 0.05
        env = np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.06, 0, 1)
        add(buf, np.tanh((s + breath) * 0.7) * env, t0, gain)
        t0 += d

def sub_bass(freq, d):
    t = t_arr(d)
    s = np.sin(2 * np.pi * freq * t) + 0.25 * np.tanh(3 * np.sin(2 * np.pi * freq * 2 * t))
    env = np.clip(t / 0.01, 0, 1) * np.exp(-t * 2.2)
    return s * env

def pulse(freq, d):
    t = t_arr(d)
    saw = 2 * ((freq * t) % 1) - 1
    saw2 = 2 * ((freq * 1.007 * t) % 1) - 1
    return lp((saw + saw2) * 0.5, 0.08) * np.exp(-t * 9)

def drone(d):
    t = t_arr(d)
    s = np.zeros_like(t)
    for f, w in ((SA / 2, 1), (SA * 0.75, 0.6), (SA, 0.5), (SA / 4, 0.7)):  # Sa-Pa-Sa tanpura
        s += w * sum(np.sin(2 * np.pi * f * h * t + h) / h ** 1.3 for h in range(1, 7))
    s *= 1 + 0.3 * np.sin(2 * np.pi * 0.5 * t)
    return lp(s, 0.05)

def riser(d):
    t = t_arr(d)
    n = rng.standard_normal(len(t))
    out = np.zeros_like(t)
    # sweep brightness by blending progressively less-filtered noise
    seg = len(t) // 8
    for k in range(8):
        a = 0.02 + 0.11 * k
        sl = slice(k * seg, len(t) if k == 7 else (k + 1) * seg)
        out[sl] = lp(n[sl], a)
    f = 200 * 2 ** (t / d * 3)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    return (out * 2 + tone) * (t / d) ** 2

def boom():
    t = t_arr(3.5)
    f = 32 + 70 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.3)
    crack = hp(rng.standard_normal(len(t)), 0.25) * np.exp(-t * 9) * 0.6
    shimmer = sum(np.sin(2 * np.pi * f0 * t) for f0 in (1760, 2217, 2637)) * np.exp(-t * 2) * 0.05
    return np.tanh((s * 1.8 + crack + shimmer))


def build(variant="cinematic"):
    L = np.zeros(N); R = np.zeros(N)
    mono = np.zeros(N)

    def both(sig, at, g=1.0, pan=0.0):
        add(L, sig, at, g * (1 - max(pan, 0)))
        add(R, sig, at, g * (1 + min(pan, 0)))

    heavy = variant == "mass"

    # 0.0  -> opening thavil triple hit (hook)
    for k, at in enumerate((0.0, 0.16, 0.32)):
        both(thavil(1.2 if k == 2 else 0.9), at, 0.9)
    both(boom(), 0.32, 0.35)

    # tanpura drone bed throughout until the drop
    both(drone(FINTECH_T + 0.3), 0.3, 0.10)

    # Section A (0.5 - 6.3): light mridangam groove, sparse, under the hook lines
    t = 1.0
    patt = [("tha", 1), ("dhi", 0.5), ("tha", 0.5), ("nam", 1), ("tha", 0.5), ("tha", 0.5)]
    while t < 6.3:
        for kind, b in patt:
            if t >= 6.3: break
            both(mridangam(220 if kind != "dhi" else 147, kind), t, 0.5, pan=-0.2 if kind == "tha" else 0.2)
            t += b * BEAT
    # thavil accents on the 1 of each bar
    for at in np.arange(1.0, 6.3, 4 * BEAT):
        both(thavil(0.7), at, 0.55)

    # Section B (6.3 - FINTECH): build. Kick + hats + sub + pulse; nadaswaram phrase
    t = 6.3
    while t < FINTECH_T - 2.0:
        both(kick(), t, 0.55)
        for h in range(4):
            both(hat(), t + h * BEAT / 2 + BEAT / 4, 0.4, pan=0.3)
        both(sub_bass(73.4, BEAT * 0.95), t, 0.35)
        for s16 in range(4):
            both(pulse(146.8 * (1.5 if s16 == 2 else 1), BEAT / 4), t + s16 * BEAT / 4, 0.10, pan=-0.3)
        if int((t - 6.3) / BEAT) % 2 == 1:
            both(clap(), t, 0.4)
        t += BEAT

    # nadaswaram motif (original) answering the voice, sits in the gaps
    lead = nadaswaram
    lead([("P", 0.5, "M"), ("d", 0.5, None), ("N", 1, "d"), ("S'", 2, "N")], 6.0, mono, 0.16)
    lead([("S'", 0.5, None), ("N", 0.5, None), ("d", 0.5, None), ("P", 0.5, None), ("M", 1, "G"), ("G", 1, "r")], 8.4, mono, 0.14)
    lead([("r", 0.5, "S"), ("G", 0.5, None), ("M", 0.5, None), ("P", 0.5, None), ("d", 0.5, None), ("N", 0.5, None), ("S'", 1, "N")], 10.5, mono, 0.15)

    # Riser into the drop + mridangam roll (korvai-style accelerating)
    both(riser(2.2), FINTECH_T - 2.2, 0.20)
    roll_t = FINTECH_T - 1.5
    gap = BEAT / 2
    while roll_t < FINTECH_T - 0.05:
        both(mridangam(220, "tha"), roll_t, 0.55)
        roll_t += gap
        gap = max(gap * 0.8, 0.045)

    # DROP on FINTECH
    both(boom(), FINTECH_T, 0.85)
    both(thavil(1.4), FINTECH_T, 0.9)
    both(clap(), FINTECH_T, 0.6)

    # Section C (drop+0.6 -> 22.3): full groove under creator intros
    t = FINTECH_T + 0.5
    end_groove = 22.4
    bar = 0
    while t < end_groove:
        for b in range(4):
            tb = t + b * BEAT
            if tb >= end_groove: break
            both(kick(), tb, 0.6 if heavy else 0.5)
            both(sub_bass(73.4 if bar % 2 == 0 else 65.4, BEAT * 0.95), tb, 0.34)
            if b in (1, 3):
                both(clap(), tb, 0.38)
                both(thavil(0.8 if heavy else 0.55), tb + BEAT / 2, 0.45)
            for h in range(2):
                both(hat(h == 1 and b == 3), tb + h * BEAT / 2 + BEAT / 4, 0.35, pan=0.35)
            for s16 in range(4):
                both(pulse(146.8 * (1.5 if (s16 + b) % 3 == 0 else 1), BEAT / 4), tb + s16 * BEAT / 4, 0.09, pan=-0.3)
            if heavy:
                both(mridangam(220, "tha"), tb + BEAT * 0.75, 0.4)
        t += 4 * BEAT
        bar += 1

    # lead hook over the groove (between voice phrases, low gain)
    lead([("S'", 1, "N"), ("N", 0.5, None), ("d", 0.5, None), ("P", 1, "d"), ("M", 0.5, None), ("P", 1.5, "M")], 14.4, mono, 0.10)
    lead([("G", 0.5, "r"), ("M", 0.5, None), ("P", 0.5, None), ("d", 0.5, None), ("N", 1, "d"), ("S'", 2, "N")], 18.3, mono, 0.10)

    # Outro (22.4 -> end): end card. Big final thavil hit, then lead resolves on Sa over drone
    both(thavil(1.3), 22.4, 0.85)
    both(boom(), 22.4, 0.45)
    both(drone(4.6), 22.4, 0.10)
    lead([("P", 1, "M"), ("d", 0.5, None), ("N", 0.5, None), ("S'", 3, "N")], 22.6, mono, 0.17)
    for at in (24.4, 24.55, 24.7):
        both(mridangam(147, "dhi"), at, 0.45)
    both(thavil(1.1), 25.0, 0.6)

    L += mono; R += mono
    # simple stereo widening echo on lead/percussion
    d = int(0.011 * SR)
    R[d:] += 0.15 * L[:-d]
    st = np.stack([L, R], 1)
    # fade out tail
    fade = int(1.2 * SR)
    st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    st /= np.max(np.abs(st)) + 1e-9
    st = np.tanh(st * 1.15) * 0.89
    return st


def write(path, st):
    data = (st * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(data.tobytes())


if __name__ == "__main__":
    variant = sys.argv[1] if len(sys.argv) > 1 else "cinematic"
    write(f"bgm_{variant}.wav", build(variant))
    # separate riser+boom SFX (ElevenLabs hit its rate limit for this one)
    sfx = np.zeros(int(SR * 5)); add(sfx, riser(2.2), 0); add(sfx, boom(), 2.2, 0.9)
    sfx /= np.max(np.abs(sfx)); write("sfx_riser_boom.wav", np.stack([sfx, sfx], 1) * 0.9)
    print("done", variant)
