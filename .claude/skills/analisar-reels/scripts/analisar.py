# Uso: python3 analisar.py video.mp4 [pasta_saida]
# Gera: metricas.json (duração, formato, cortes, ritmo, volume, silêncio inicial, fala) + gancho.png (0–3 s) + linha.png (vídeo todo)
import json, os, re, subprocess, sys
import numpy as np
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
vid = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(vid)[0] + "-analise"
os.makedirs(out, exist_ok=True)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
p = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", vid).stdout)
v = next(s for s in p["streams"] if s["codec_type"] == "video"); has_audio = any(s["codec_type"] == "audio" for s in p["streams"])
dur = float(p["format"]["duration"]); w, h = int(v["width"]), int(v["height"])
# cortes de cena
cuts = [float(x) for x in re.findall(r"pts_time:([\d.]+)", run("ffmpeg", "-i", vid, "-vf", "select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-").stderr)]
m = {"arquivo": os.path.basename(vid), "duracao_s": round(dur, 2), "resolucao": f"{w}x{h}", "vertical_9x16": abs(w / h - 9 / 16) < .02,
     "cortes": len(cuts), "primeiro_corte_s": round(cuts[0], 2) if cuts else None, "cortes_por_10s": round(len(cuts) / dur * 10, 1),
     "maior_trecho_sem_corte_s": round(max(np.diff([0, *cuts, dur])), 2), "tem_audio": has_audio}
# mudanças visuais (também pega transições animadas que não são corte seco): amostra 4 qps, 90x160 em cinza
raw = subprocess.run(["ffmpeg", "-i", vid, "-vf", "fps=4,scale=90:160,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90).astype(np.float32)
ev, last = [], -9
for i in range(1, len(fr)):
    if np.abs(fr[i] - fr[i - 1]).mean() > 14 and i / 4 - last >= .75: ev.append(i / 4); last = i / 4
m["mudancas_visuais"] = len(ev); m["mudancas_por_10s"] = round(len(ev) / dur * 10, 1)
m["maior_trecho_parado_s"] = round(max(np.diff([0, *ev, dur])), 2)
if has_audio:
    e = run("ffmpeg", "-i", vid, "-af", "ebur128", "-f", "null", "-").stderr
    li = re.findall(r"I:\s+(-?[\d.]+) LUFS", e); m["volume_LUFS"] = float(li[-1]) if li else None
    sil = re.search(r"silence_end: ([\d.]+)", run("ffmpeg", "-i", vid, "-t", "5", "-af", "silencedetect=n=-40dB:d=0.3", "-f", "null", "-").stderr)
    s0 = re.search(r"silence_start: ([\d.]+)", run("ffmpeg", "-i", vid, "-t", "5", "-af", "silencedetect=n=-40dB:d=0.3", "-f", "null", "-").stderr)
    m["silencio_inicial_s"] = round(float(sil.group(1)), 2) if sil and s0 and float(s0.group(1)) < .05 else 0
    try:
        from faster_whisper import WhisperModel
        pcm = subprocess.run(["ffmpeg", "-i", vid, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout
        audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
        lim = float(os.environ.get('ANALISE_MAX_S', 0) or 0)
        if lim: audio = audio[: int(16000 * lim)]  # lote grande: transcreve só o começo
        segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(audio, language="pt", word_timestamps=True)
        segs = list(segs); words = [x for s in segs for x in (s.words or [])]
        m["fala"] = [{"t": round(s.start, 1), "texto": s.text.strip()} for s in segs]
        m["primeira_palavra_s"] = round(words[0].start, 2) if words else None
        m["palavras_por_min"] = round(len(words) / max(1e-6, words[-1].end - words[0].start) * 60) if len(words) > 1 else 0
    except Exception as ex: m["fala_erro"] = str(ex)[:200]
# quadros: gancho (0–3 s a cada 0,5 s) e linha do tempo (12 quadros)
def grid(times, name, cols):  # xstack precisa de alturas fixas
    from PIL import Image
    ims = []
    for t in times:
        r = subprocess.run(["ffmpeg", "-ss", f"{t:.2f}", "-i", vid, "-frames:v", "1", "-vf", "scale=300:-2", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        if r:
            import io; im = Image.open(io.BytesIO(r)).convert("RGB"); ims.append((t, im))
    if not ims: return
    from PIL import ImageDraw
    cw, ch = ims[0][1].size; rows = (len(ims) + cols - 1) // cols; g = Image.new("RGB", (cw * cols, ch * rows), "black")
    for i, (t, im) in enumerate(ims):
        im = im.resize((cw, ch)); ImageDraw.Draw(im).rectangle((0, 0, 70, 26), fill="black"); ImageDraw.Draw(im).text((6, 6), f"{t:.1f}s", fill="yellow")
        g.paste(im, ((i % cols) * cw, (i // cols) * ch))
    g.save(f"{out}/{name}.png")
grid([x * .5 for x in range(7) if x * .5 < dur], "gancho", 7)
grid([dur * (i + .5) / 12 for i in range(12)], "linha", 6)
json.dump(m, open(f"{out}/metricas.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(m, ensure_ascii=False, indent=1))
