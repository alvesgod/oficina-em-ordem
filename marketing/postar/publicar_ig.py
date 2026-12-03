#!/usr/bin/env python3
"""Publica um reel no Instagram @oficinaem_ordem.
Uso: python3 publicar_ig.py <caminho-no-repo-do-mp4> <arquivo-legenda.txt>
O vídeo precisa estar no GitHub (branch marketing); o token é injetado pelo proxy (graph.facebook.com)."""
import json, sys, time, urllib.parse, urllib.request
IG = "17841434433343278"; API = "https://graph.facebook.com/v21.0"
RAW = "https://raw.githubusercontent.com/alvesgod/oficina-em-ordem/marketing/"
def call(method, path, **params):
    data = urllib.parse.urlencode(params).encode() if method == "POST" else None
    url = f"{API}/{path}" + ("" if method == "POST" else "?" + urllib.parse.urlencode(params))
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, method=method), timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e: sys.exit(f"erro {e.code}: {e.read().decode()}")
video, legenda = sys.argv[1], open(sys.argv[2]).read().strip()
c = call("POST", f"{IG}/media", media_type="REELS", video_url=RAW + video, caption=legenda, share_to_feed="true")["id"]
for _ in range(60):
    st = call("GET", c, fields="status_code,status")
    if st["status_code"] == "FINISHED": break
    if st["status_code"] == "ERROR": sys.exit(f"erro no processamento: {st}")
    time.sleep(10)
m = call("POST", f"{IG}/media_publish", creation_id=c)["id"]
print(json.dumps(call("GET", m, fields="id,permalink,timestamp")))
