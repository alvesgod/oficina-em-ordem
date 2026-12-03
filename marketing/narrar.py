# Uso: python3 narrar.py roteiro.json saida_dir voz.onnx|dora   (dora = voz feminina Kokoro)
# roteiro.json: [{"id": "hook", "text": "..."}, ...] -> gera wav por fala + timeline.json com início/fim
import json, sys, subprocess, wave, os
roteiro, out, voz = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
lines = json.load(open(roteiro)); t = 0.35; timeline = []
for i, l in enumerate(lines):
    f = f"{out}/{i:02d}.wav"
    if voz == "dora":
        global K
        if "K" not in globals():
            from kokoro_onnx import Kokoro; import soundfile as sf; d0 = os.path.dirname(os.path.abspath(__file__)) + "/kokoro/"
            K = Kokoro(d0 + "model.onnx", d0 + "voices.bin")
        import soundfile as sf
        a, sr = K.create(l["text"], voice="pf_dora", speed=round(1 / l.get("speed", 0.92), 2), lang="pt-br"); sf.write(f, a, sr, subtype="PCM_16")
    else:
        subprocess.run(["python3", "-m", "piper", "-m", voz, "-f", f, "--length-scale", str(l.get("speed", 0.92))], input=l["text"].encode(), check=True, stderr=subprocess.DEVNULL)
    with wave.open(f) as w: d = w.getnframes() / w.getframerate()
    timeline.append({**l, "file": f, "start": round(t, 3), "end": round(t + d, 3)})
    t += d + l.get("pause", 0.18)
json.dump({"lines": timeline, "duration": round(t + 2.6, 2)}, open(f"{out}/timeline.json", "w"), ensure_ascii=False, indent=1)
print(round(t + 2.6, 2))
