# Uso: python3 mixar.py timeline.json sfx.json saida.wav  — batida sintetizada + efeitos + narração (com ducking)
import json, sys, wave, numpy as np
tl, sfx_cues, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3]
SR = 44100; N = int(tl["duration"] * SR); t = np.arange(N) / SR; rng = np.random.default_rng(3)
music = np.zeros(N); beat = 60 / 118
def env(n, a, d): x = np.arange(n) / SR; return np.minimum(x / a, 1) * np.exp(-x / d)
def put(buf, start, sig, g=1.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if 0 <= i < N: buf[i:j] += sig[: j - i] * g
k_n = int(.35 * SR); kx = np.arange(k_n) / SR
kick = np.sin(2 * np.pi * (45 + 110 * np.exp(-kx * 28)) * kx) * env(k_n, .002, .14)
hat = rng.standard_normal(int(.05 * SR)); hat = np.diff(hat, prepend=0) * env(len(hat), .001, .012)
snare = rng.standard_normal(int(.2 * SR)) * env(int(.2 * SR), .001, .05) * .6
roots = [55.0, 55.0, 43.65, 49.0]  # A, A, F, G
b = 0; s = 0.0
while s < tl["duration"] - 1.2:
    bar = int(b // 4); put(music, s, kick, .9 if b % 4 in (0, 2) else .55)
    if b % 4 in (1, 3): put(music, s, snare, .35)
    put(music, s + beat / 2, hat, .22)
    f = roots[bar % 4]; bn = int(beat * .9 * SR); bx = np.arange(bn) / SR
    put(music, s + beat / 2, np.tanh(2.2 * np.sin(2 * np.pi * f * bx)) * env(bn, .005, .18), .22)
    b += 1; s = b * beat
def noise_sweep(d, up=True):
    n = int(d * SR); x = rng.standard_normal(n); y = np.zeros(n); a = 0.0
    k = np.linspace(.02, .45, n) if up else np.linspace(.45, .02, n)
    for i in range(n): a += k[i] * (x[i] - a); y[i] = a
    return y * np.sin(np.linspace(0, np.pi, n)) ** 2
def mixa(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[: len(x)] += x
    return o
def tone(f, d, dec): n = int(d * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * f * x) * env(n, .002, dec)
SFX = {
  "whoosh": noise_sweep(.55) * 1.4,
  "stamp": kick[: int(.25 * SR)] * 1.3 + rng.standard_normal(int(.25 * SR)) * env(int(.25 * SR), .001, .03) * .5,
  "pop": mixa(tone(880, .12, .04) * .5, tone(1320, .12, .03) * .3),
  "ping": tone(1046, .5, .18) * .5 + tone(1568, .5, .12) * .35,
  "riser": noise_sweep(1.4) * 1.2,
  "impact": mixa(kick * 1.6, noise_sweep(.4, False) * .8),
}
fx = np.zeros(N)
for c in sfx_cues: put(fx, c["t"], SFX[c["fx"]], c.get("g", 1))
voice = np.zeros(N)
for l in tl["lines"]:
    with wave.open(l["file"]) as w: sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    v = np.interp(np.arange(int(len(v) * SR / sr)) * sr / SR, np.arange(len(v)), v); put(voice, l["start"], v, 1.25)
duck = np.ones(N) * .55
for l in tl["lines"]: duck[int(l["start"] * SR): int(l["end"] * SR)] = .2
duck = np.convolve(duck, np.ones(2205) / 2205, mode="same")
fade = np.minimum(1, (tl["duration"] - t) / 1.0)
mix = (music * duck * fade + fx * .6 + voice); mix = np.tanh(mix * 1.1) * .92
with wave.open(out, "w") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", round(len(mix) / SR, 2))
